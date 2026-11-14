#!/usr/bin/env python3
"""
Inspector e verificador real de Noutrora sobre Firefox headless (vía Marionette).
Usa unicamente a librería estándar de Python sen dependencias externas.
"""
import argparse
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_FIREFOX = ROOT / "base" / "firefox"
FIREFOX_BIN = BASE_FIREFOX / "firefox"


def find_free_port() -> int:
    """Busca un porto TCP libre en localhost para a sesión de Marionette."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class MarionetteClient:
    """Cliente mínimo do protocolo Marionette v3 sobre socket TCP."""

    def __init__(self, port: int, timeout: float = 20.0):
        deadline = time.monotonic() + timeout
        self.sock = None
        while time.monotonic() < deadline:
            try:
                self.sock = socket.create_connection(("127.0.0.1", port), timeout=30.0)
                break
            except OSError:
                time.sleep(0.15)
        if self.sock is None:
            raise TimeoutError(f"Non se puido conectar con Marionette no porto {port}")
        self.buf = b""
        self.msg_id = 0
        self.hello = self._read_packet()

    def _read_packet(self):
        while b":" not in self.buf:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise ConnectionError("Pechouse a conexión con Marionette")
            self.buf += chunk
        length_str, rest = self.buf.split(b":", 1)
        length = int(length_str)
        while len(rest) < length:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise ConnectionError("Paquete Marionette incompleto")
            rest += chunk
        self.buf = rest[length:]
        return json.loads(rest[:length].decode("utf-8"))

    def command(self, name: str, params: dict | None = None):
        """Envía un comando Marionette e devolve o resultado ou lanza RuntimeError."""
        self.msg_id += 1
        payload = json.dumps([0, self.msg_id, name, params or {}]).encode("utf-8")
        self.sock.sendall(f"{len(payload)}:".encode("ascii") + payload)
        while True:
            msg = self._read_packet()
            if msg[0] == 1 and msg[1] == self.msg_id:
                if msg[2]:
                    raise RuntimeError(f"Erro Marionette en {name}: {msg[2]}")
                return msg[3]

    def eval_chrome(self, script: str, args: list | None = None):
        """Executa JavaScript no contexto privilexiado chrome."""
        res = self.command(
            "WebDriver:ExecuteScript",
            {"script": script, "args": args or []},
        )
        return res.get("value") if isinstance(res, dict) else res

    def close(self):
        if self.sock is not None:
            try:
                self.sock.close()
            except OSError:
                pass
            self.sock = None


class HeadlessBrowser:
    """Xestor do ciclo de vida dunha instancia temporal headless de Noutrora."""

    def __init__(self, build_first: bool = True):
        self.build_first = build_first
        self.proc = None
        self.profile_dir = None
        self.client = None

    def __enter__(self) -> "HeadlessBrowser":
        if not FIREFOX_BIN.exists():
            raise FileNotFoundError(
                f"Non se atopou o binario de Firefox en {FIREFOX_BIN}. Executa scripts/bootstrap.py."
            )
        if self.build_first:
            subprocess.run(
                [sys.executable, str(ROOT / "scripts" / "build.py")],
                check=True,
                stdout=subprocess.DEVNULL,
            )

        self.profile_dir = Path(tempfile.mkdtemp(prefix="noutrora-inspect-"))
        port = find_free_port()
        (self.profile_dir / "user.js").write_text(
            f'user_pref("marionette.port", {port});\n',
            encoding="utf-8",
        )
        env = dict(os.environ, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS="1")
        self.proc = subprocess.Popen(
            [
                str(FIREFOX_BIN),
                "--headless",
                "--marionette",
                "--no-remote",
                "--profile",
                str(self.profile_dir),
            ],
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        self.client = MarionetteClient(port)
        self.client.command("WebDriver:NewSession", {"capabilities": {}})
        self.client.command("Marionette:SetContext", {"value": "chrome"})
        self._wait_for_boot()
        return self

    def _wait_for_boot(self, timeout: float = 12.0) -> None:
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            ready = self.client.eval_chrome(
                """
                const w = Services.wm.getMostRecentWindow("navigator:browser");
                return Boolean(w && w.__noutroraBootOk === true);
                """
            )
            if ready:
                return
            time.sleep(0.15)
        raise TimeoutError("Noutrora non completou __noutroraBootOk dentro do tempo límite")

    def __exit__(self, exc_type, exc, tb):
        if self.client is not None:
            try:
                self.client.command("Marionette:Quit", {"flags": ["eForceQuit"]})
            except Exception:
                pass
            self.client.close()
        if self.proc is not None:
            try:
                self.proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=3)
        if self.profile_dir is not None:
            shutil.rmtree(self.profile_dir, ignore_errors=True)


def run_check(browser: HeadlessBrowser) -> int:
    """Executa a comprobación integral do arranque real de Noutrora."""
    # Agardar brevemente a que a primeira pestana termine de resolver home.html
    time.sleep(0.5)
    report = browser.client.eval_chrome(
        """
        const w = Services.wm.getMostRecentWindow("navigator:browser");
        const sss = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
        const resProto = Services.io.getProtocolHandler("resource").QueryInterface(Ci.nsIResProtocolHandler);

        let resourceResolved = null;
        let resourceReadable = false;
        if (resProto.hasSubstitution("noutrora-overlay")) {
          const cssUri = Services.io.newURI("resource://noutrora-overlay/chrome.css");
          resourceResolved = resProto.resolveURI(cssUri);
          try {
            const ch = Services.io.newChannelFromURI(
              cssUri,
              null,
              Services.scriptSecurityManager.getSystemPrincipal(),
              null,
              Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL,
              Ci.nsIContentPolicy.TYPE_OTHER
            );
            const stream = ch.open();
            resourceReadable = stream.available() > 0;
            stream.close();
          } catch (_) {}
        }

        let sheetRegistered = false;
        if (w.__noutroraSheetURI) {
          sheetRegistered = sss.sheetRegistered(Services.io.newURI(w.__noutroraSheetURI), sss.USER_SHEET);
        }

        const rootStyle = w.getComputedStyle(w.document.documentElement);
        const cssVarAbismo = rootStyle.getPropertyValue("--noutrora-abismo").trim();

        const tabUrls = Array.from(w.gBrowser.tabs).map(t => (
          (t.linkedBrowser && t.linkedBrowser.currentURI && t.linkedBrowser.currentURI.spec) || ""
        ));
        const activeUrl = (w.gBrowser.selectedBrowser && w.gBrowser.selectedBrowser.currentURI && w.gBrowser.selectedBrowser.currentURI.spec) || "";

        return {
          bootOk: w.__noutroraBootOk === true,
          errors: Array.isArray(w.__noutroraErrors) ? w.__noutroraErrors : ["__noutroraErrors ausente"],
          historyEnabled: Services.prefs.getBoolPref("places.history.enabled", true),
          homepagePref: Services.prefs.getStringPref("browser.startup.homepage", ""),
          activeUrl,
          tabUrls,
          hasOverlayResource: resProto.hasSubstitution("noutrora-overlay"),
          resourceResolved,
          resourceReadable,
          sheetRegistered,
          cssVarAbismo,
        };
        """
    )

    failures = []
    if not report.get("bootOk"):
        failures.append("win.__noutroraBootOk non é true")
    if report.get("errors"):
        failures.append(f"Erros en noutrora.cfg: {report['errors']}")
    if report.get("historyEnabled") is not False:
        failures.append(f"places.history.enabled debería ser false, é {report.get('historyEnabled')}")
    if not any("noutrora-overlay/content/home.html" in u for u in report.get("tabUrls", [])):
        failures.append(f"O Porto Base (home.html) non está cargado nas pestanas iniciais: {report.get('tabUrls')}")
    if not report.get("hasOverlayResource") or not report.get("resourceReadable"):
        failures.append("resource://noutrora-overlay/chrome.css non resolve ou non se pode ler")
    if not report.get("sheetRegistered"):
        failures.append("chrome.css non está rexistrado en nsIStyleSheetService")
    if report.get("cssVarAbismo", "").lower() != "#1b3644":
        failures.append(f"--noutrora-abismo non se aplicou en browser.xhtml (valor: {report.get('cssVarAbismo')!r})")

    print(json.dumps(report, indent=2, ensure_ascii=False))
    if failures:
        print("\n❌ FALLO na comprobación real de Firefox:", file=sys.stderr)
        for item in failures:
            print(f"   - {item}", file=sys.stderr)
        return 1

    print("\n✅ Comprobación real en Firefox headless superada sen erros.")
    return 0


def run_sidebar_inspect(browser: HeadlessBrowser) -> int:
    """Inspecciona o estado real de sidebar-main (Shadow DOM), SidebarController e Places."""
    data = browser.client.eval_chrome(
        """
        const w = Services.wm.getMostRecentWindow("navigator:browser");
        const doc = w.document;

        return (async () => {
          const sidebarMain = doc.querySelector("sidebar-main");
          if (sidebarMain && (!sidebarMain.shadowRoot || !sidebarMain.shadowRoot.children.length)) {
            if (w.SidebarController && w.SidebarController.handleToolbarButtonClick) {
              w.SidebarController.handleToolbarButtonClick();
              await new Promise(r => w.setTimeout(r, 300));
            }
          }
          if (sidebarMain && sidebarMain.updateComplete) {
            try { await sidebarMain.updateComplete; } catch (_) {}
          }

          const summarizeEl = (el) => {
            if (!el) return null;
            const st = w.getComputedStyle(el);
            return {
              tag: el.tagName.toLowerCase(),
              id: el.id || null,
              className: typeof el.className === "string" && el.className.trim() ? el.className.trim() : null,
              view: el.getAttribute("view") || null,
              l10nId: el.getAttribute("data-l10n-id") || null,
              label: el.getAttribute("label") || null,
              hidden: Boolean(el.hidden),
              display: st ? st.display : null,
              visibility: st ? st.visibility : null,
              text: (el.textContent || "").trim().slice(0, 80) || null,
            };
          };

          const shadowItems = [];
          if (sidebarMain && sidebarMain.shadowRoot) {
            for (const node of sidebarMain.shadowRoot.querySelectorAll("moz-button, button, [view], [data-l10n-id]")) {
              shadowItems.push(summarizeEl(node));
            }
          }

          let controllerTools = [];
          if (w.SidebarController && w.SidebarController._sidebars) {
            controllerTools = Array.from(w.SidebarController._sidebars.entries()).map(([k, v]) => ({
              id: k,
              title: v && (v.title || v.l10nId || null),
              url: v && (v.url || null),
              elementId: v && (v.elementId || null),
            }));
          }

          const legacyItems = [
            "sidebar-switcher-bookmarks",
            "sidebar-switcher-history",
            "sidebar-switcher-tabs",
            "sidebar-switcher-syncedtabs",
            "sidebar-button-syncedtabs",
            "sidebar-button-aichat",
          ].map(id => summarizeEl(doc.getElementById(id))).filter(Boolean);

          return {
            prefs: {
              sidebarRevamp: Services.prefs.getBoolPref("sidebar.revamp", false),
              sidebarTools: Services.prefs.getStringPref("sidebar.main.tools", ""),
            },
            sidebarMainPresent: Boolean(sidebarMain),
            sidebarMainShadowButtons: shadowItems,
            sidebarControllerTools: controllerTools,
            legacySidebarElements: legacyItems,
          };
        })();
        """
    )

    places_titles = browser.client.eval_chrome(
        """
        const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
        const guids = {
          toolbar: PlacesUtils.bookmarks.toolbarGuid,
          menu: PlacesUtils.bookmarks.menuGuid,
          unfiled: PlacesUtils.bookmarks.unfiledGuid,
          mobile: PlacesUtils.bookmarks.mobileGuid,
        };
        return (async () => {
          const out = {};
          for (const [k, guid] of Object.entries(guids)) {
            try {
              const bm = await PlacesUtils.bookmarks.fetch(guid);
              out[k] = bm ? bm.title : null;
            } catch (e) {
              out[k] = "ERR:" + e.message;
            }
          }
          return out;
        })();
        """
    )
    data["placesRootTitles"] = places_titles
    print(json.dumps(data, indent=2, ensure_ascii=False))
    return 0


def open_url_and_dump(browser: HeadlessBrowser, url: str) -> dict:
    """Abre unha URL (en barra lateral se pertence a SidebarController, ou en pestana) e devolve DOM + Shadow DOM."""
    opened = browser.client.eval_chrome(
        """
        const targetUrl = arguments[0];
        const w = Services.wm.getMostRecentWindow("navigator:browser");
        return (async () => {
          if (w.SidebarController && w.SidebarController._sidebars) {
            for (const [viewId, info] of w.SidebarController._sidebars.entries()) {
              if (info && info.url === targetUrl) {
                await w.SidebarController.show(viewId);
                return { mode: "sidebar", viewId };
              }
            }
          }
          const tab = w.gBrowser.addTab(targetUrl, {
            triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
          });
          w.gBrowser.selectedTab = tab;
          return { mode: "tab", viewId: null };
        })();
        """,
        [url],
    )
    if not opened:
        raise RuntimeError(f"Non se puido abrir {url}")
    is_sidebar_mode = opened.get("mode") == "sidebar"

    deadline = time.monotonic() + 10.0
    while time.monotonic() < deadline:
        ready = browser.client.eval_chrome(
            """
            const isSidebar = arguments[0];
            const w = Services.wm.getMostRecentWindow("navigator:browser");
            const b = isSidebar ? w.document.getElementById("sidebar") : w.gBrowser.selectedBrowser;
            const cw = b && b.contentWindow;
            const doc = cw && cw.document;
            if (!doc || doc.readyState !== "complete") return false;
            const spec = (b.currentURI && b.currentURI.spec) || (cw.location && cw.location.href) || "";
            return Boolean(spec) && spec !== "about:blank";
            """,
            [is_sidebar_mode],
        )
        if ready:
            break
        time.sleep(0.15)

    # Esperar l10n e renderizado inicial de custom elements
    time.sleep(0.6)

    return browser.client.eval_chrome(
        """
        const isSidebar = arguments[0];
        const w = Services.wm.getMostRecentWindow("navigator:browser");
        const b = isSidebar ? w.document.getElementById("sidebar") : w.gBrowser.selectedBrowser;
        const cw = b && b.contentWindow;
        const doc = cw && cw.document;
        if (!doc) return { error: "Documento non dispoñible en contentWindow" };

        return (async () => {
          if (doc.l10n && doc.l10n.ready) {
            try { await doc.l10n.ready; } catch (_) {}
          }
          const nodes = [];
          const MAX_NODES = 160;
          const SKIP_TAGS = new Set(["command", "commandset", "key", "keyset", "link", "style", "script"]);
          const collect = async (root, inShadow, depth) => {
            if (!root || nodes.length >= MAX_NODES || depth > 12) return;
            const children = root.children || [];
            for (const el of children) {
              if (nodes.length >= MAX_NODES) break;
              const tag = (el.tagName || "").toLowerCase();
              if (SKIP_TAGS.has(tag)) continue;
              if (el.updateComplete) {
                try { await el.updateComplete; } catch (_) {}
              }
              const isInteresting = Boolean(
                el.id ||
                el.getAttribute("data-l10n-id") ||
                el.getAttribute("part") ||
                tag.includes("-") ||
                tag === "button" ||
                tag === "a" ||
                tag === "h1" || tag === "h2" || tag === "h3" || tag === "p" ||
                (typeof el.className === "string" && el.className.trim())
              );
              if (isInteresting) {
                const st = cw.getComputedStyle(el);
                let directText = "";
                for (const cn of el.childNodes) {
                  if (cn.nodeType === 3) directText += cn.textContent;
                }
                directText = directText.trim().slice(0, 120);
                nodes.push({
                  depth,
                  inShadow,
                  tag,
                  id: el.id || null,
                  className: typeof el.className === "string" && el.className.trim() ? el.className.trim() : null,
                  l10nId: el.getAttribute("data-l10n-id") || null,
                  part: el.getAttribute("part") || null,
                  hidden: Boolean(el.hidden),
                  display: st ? st.display : null,
                  text: directText || null,
                });
              }
              if (el.shadowRoot) {
                await collect(el.shadowRoot, true, depth + 1);
              }
              await collect(el, inShadow, depth + 1);
            }
          };
          await collect(doc.documentElement, false, 0);
          return {
            url: (b.currentURI && b.currentURI.spec) || (cw.location && cw.location.href) || null,
            title: doc.title || null,
            nodeCount: nodes.length,
            truncated: nodes.length >= MAX_NODES,
            nodes,
          };
        })();
        """,
        [is_sidebar_mode],
    )


def take_screenshot(browser: HeadlessBrowser, out_path: Path) -> None:
    """Captura unha imaxe PNG da xanela actual do navegador."""
    shot = browser.client.command("WebDriver:TakeScreenshot", {"full": False})
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(base64.b64decode(shot["value"]))
    print(f"📸 Captura gardada en: {out_path}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Inspecciona e verifica Noutrora nun Firefox headless real (Marionette)."
    )
    parser.add_argument(
        "--no-build",
        action="store_true",
        help="Non executar scripts/build.py antes de abrir Firefox.",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verificar arranque limpo, cero erros en noutrora.cfg, Porto Base e CSS.",
    )
    parser.add_argument(
        "--sidebar",
        action="store_true",
        help="Inspeccionar DOM/Shadow DOM da barra lateral e cartafoles raíz de Places.",
    )
    parser.add_argument(
        "--open",
        metavar="URL",
        help="Abrir unha URL (chrome://, about:, file://) e inspeccionar o seu DOM e Shadow DOM.",
    )
    parser.add_argument(
        "--eval",
        metavar="JS",
        help="Executar código JS no contexto chrome da xanela principal e imprimir JSON.",
    )
    parser.add_argument(
        "--screenshot",
        metavar="RUTA_PNG",
        help="Gardar captura PNG da xanela actual (pódese combinar con --open).",
    )
    args = parser.parse_args()

    if not any([args.check, args.sidebar, args.open, args.eval, args.screenshot]):
        args.check = True

    exit_code = 0
    with HeadlessBrowser(build_first=not args.no_build) as browser:
        if args.check:
            exit_code = run_check(browser)
        if args.sidebar:
            rc = run_sidebar_inspect(browser)
            exit_code = exit_code or rc
        if args.open:
            dump = open_url_and_dump(browser, args.open)
            print(json.dumps(dump, indent=2, ensure_ascii=False))
        if args.eval:
            result = browser.client.eval_chrome(args.eval)
            print(json.dumps(result, indent=2, ensure_ascii=False))
        if args.screenshot:
            take_screenshot(browser, Path(args.screenshot))

    return exit_code


if __name__ == "__main__":
    sys.exit(main())
