const { AddonManager } = ChromeUtils.importESModule(
  "resource://gre/modules/AddonManager.sys.mjs"
);
const { ExtensionStorage } = ChromeUtils.importESModule(
  "resource://gre/modules/ExtensionStorage.sys.mjs"
);

function unwrapValue(val) {
  if (
    val &&
    typeof val === "object" &&
    typeof Cu !== "undefined" &&
    Cu.getClassName(val, true) === "StructuredCloneHolder"
  ) {
    return val.deserialize(globalThis);
  }
  return val;
}

async function getExtKey(extId, key, defaultVal) {
  try {
    const res = await ExtensionStorage.get(extId, [key]);
    if (res && Object.prototype.hasOwnProperty.call(res, key) && res[key] !== undefined) {
      return unwrapValue(res[key]);
    }
  } catch (_) {}
  return defaultVal;
}

async function setExtKeys(extId, dataObj) {
  try {
    await ExtensionStorage.set(extId, dataObj);
    const jsonFile = await ExtensionStorage.getFile(extId);
    if (jsonFile && typeof jsonFile._save === "function") {
      await jsonFile._save();
    } else if (jsonFile && typeof jsonFile.saveSoon === "function") {
      jsonFile.saveSoon();
    }
    return true;
  } catch (_) {
    return false;
  }
}

async function setExtKey(extId, key, value) {
  return setExtKeys(extId, { [key]: value });
}

async function updateUblockWhitelist(host, allowAds) {
  const extId = "uBlock0@raymondhill.net";
  const currentRaw = await getExtKey(extId, "netWhitelist", "");
  const rawStr = typeof currentRaw === "string" ? currentRaw : "";
  const lines = rawStr
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasHost = lines.includes(host);

  if (allowAds && !hasHost) {
    lines.push(host);
  } else if (!allowAds && hasHost) {
    const filtered = lines.filter((l) => l !== host);
    lines.length = 0;
    lines.push(...filtered);
  } else {
    return false;
  }

  return setExtKey(extId, "netWhitelist", lines.join("\n"));
}

async function updateIdcacWhitelist(host, allowCookiesBanner) {
  const extId = "idcac-pub@guus.ninja";
  const currentRaw = await getExtKey(extId, "whitelistedDomains", []);
  const current = Array.isArray(currentRaw) ? currentRaw.slice() : [];
  const hasHost = current.includes(host);

  if (allowCookiesBanner && !hasHost) {
    current.push(host);
  } else if (!allowCookiesBanner && hasHost) {
    const filtered = current.filter((d) => d !== host);
    current.length = 0;
    current.push(...filtered);
  } else {
    return false;
  }

  return setExtKey(extId, "whitelistedDomains", current);
}

const TWP_EXT_ID = "{036a55b4-5e72-4d05-a06c-cba2dfcc134a}";
const VALID_TRANSLATOR_LANGS = ["gl", "eu", "ca", "es"];
const TRANSLATOR_SOURCE_LANGS = [
  "gl", "es", "en", "pt", "fr", "de", "it", "ca", "eu", "ja", "zh", "ru",
];

function getSavedTranslatorLang() {
  try {
    const raw = Services.prefs.getStringPref("extensions.noutrora.translatorLang", "gl");
    if (VALID_TRANSLATOR_LANGS.includes(raw)) return raw;
  } catch (_) {}
  return "gl";
}

async function updateTwpTargetLanguage(lang) {
  const normalized = VALID_TRANSLATOR_LANGS.includes(lang) ? lang : "gl";
  try {
    Services.prefs.setStringPref("extensions.noutrora.translatorLang", normalized);
  } catch (_) {}

  const targetLanguages = [
    normalized,
    ...["gl", "es", "en"].filter((l) => l !== normalized),
  ].slice(0, 3);
  const alwaysTranslateLangs = TRANSLATOR_SOURCE_LANGS.filter((l) => l !== normalized);

  const ok = await setExtKeys(TWP_EXT_ID, {
    targetLanguage: normalized,
    targetLanguageTextTranslation: normalized,
    targetLanguages,
    alwaysTranslateLangs,
  });
  if (ok) {
    await reloadExtensionIfActive(TWP_EXT_ID);
  }
  return { ok, lang: normalized };
}

async function updateTwpNeverTranslate(host, allowNoTranslate) {
  const extId = TWP_EXT_ID;
  const currentRaw = await getExtKey(extId, "neverTranslateSites", []);
  const current = Array.isArray(currentRaw) ? currentRaw.slice() : [];
  const hasHost = current.includes(host);

  if (allowNoTranslate && !hasHost) {
    current.push(host);
  } else if (!allowNoTranslate && hasHost) {
    const filtered = current.filter((d) => d !== host);
    current.length = 0;
    current.push(...filtered);
  } else {
    return false;
  }

  return setExtKey(extId, "neverTranslateSites", current);
}

async function reloadExtensionIfActive(extId) {
  try {
    const addon = await AddonManager.getAddonByID(extId);
    if (addon && addon.isActive) {
      await addon.reload();
    }
  } catch (_) {}
}

function isTrustedHomeContext(actor) {
  try {
    const docUri = actor?.browsingContext?.currentWindowGlobal?.documentURI;
    if (!docUri) return false;
    const actualSpec = docUri.specIgnoringRef.split("?")[0];
    if (actualSpec === "chrome://noutrora-branding/content/home.html") {
      return true;
    }
    const resProto = Services.io
      .getProtocolHandler("resource")
      .QueryInterface(Ci.nsIResProtocolHandler);
    const resolved = resProto.resolveURI(
      Services.io.newURI("resource://noutrora-overlay/home.html")
    );
    return actualSpec === resolved.split("#")[0].split("?")[0];
  } catch (_) {
    return false;
  }
}

export class NoutroraHomeBridgeParent extends JSWindowActorParent {
  async receiveMessage(message) {
    if (!isTrustedHomeContext(this)) {
      return { ok: false, error: "untrusted_origin" };
    }
    const payload = message.data || {};

    if (message.name === "Noutrora:GetTabMode") {
      const translatorLang = getSavedTranslatorLang();
      try {
        const browser = this.browsingContext?.top?.embedderElement;
        const win = this.browsingContext?.topChromeWindow || browser?.ownerDocument?.defaultView;
        const tab = win?.gBrowser?.getTabForBrowser(browser);
        const isStorm = Boolean(tab && tab.getAttribute("noutrora-storm") === "true");
        return { mode: isStorm ? "storm" : "calm", translatorLang };
      } catch (_) {
        return { mode: "calm", translatorLang };
      }
    }

    if (message.name === "Noutrora:OpenStorm") {
      try {
        const browser = this.browsingContext?.top?.embedderElement;
        const win = this.browsingContext?.topChromeWindow || browser?.ownerDocument?.defaultView;
        const tab = win?.gBrowser?.getTabForBrowser(browser);
        if (!win) return { ok: false, error: "no_window" };

        if (payload.inCurrentTab && tab) {
          if (typeof win.__noutroraSetTabStormMode === "function") {
            await win.__noutroraSetTabStormMode(tab, true);
          }
          if (payload.url) {
            try {
              const targetUri = Services.io.newURI(payload.url);
              if (targetUri.scheme === "http" || targetUri.scheme === "https") {
                const principal = Services.scriptSecurityManager.createContentPrincipal(targetUri, {});
                Services.perms.addFromPrincipal(principal, "trackingprotection", Services.perms.ALLOW_ACTION);
                Services.perms.addFromPrincipal(principal, "cookie", Services.perms.ALLOW_ACTION);
                Services.perms.addFromPrincipal(principal, "popup", Services.perms.ALLOW_ACTION);
                browser.loadURI(targetUri, {
                  triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
                });
              }
            } catch (_) {}
          }
        } else if (typeof win.__noutroraOpenStormTab === "function") {
          await win.__noutroraOpenStormTab(payload.url || "", false);
        }
        return { ok: true, mode: "storm" };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    }

    if (message.name === "Noutrora:ToggleMode") {
      try {
        const browser = this.browsingContext?.top?.embedderElement;
        const win = this.browsingContext?.topChromeWindow || browser?.ownerDocument?.defaultView;
        const tab = win?.gBrowser?.getTabForBrowser(browser);
        if (win && tab && typeof win.__noutroraSetTabStormMode === "function") {
          const isStorm = payload.mode === "storm";
          await win.__noutroraSetTabStormMode(tab, isStorm);
          return { ok: true, mode: isStorm ? "storm" : "calm" };
        }
        return { ok: false, error: "no_tab" };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    }

    if (message.name === "Noutrora:SetTranslatorLang") {
      return updateTwpTargetLanguage(payload.lang);
    }

    if (message.name !== "Noutrora:ApplySitePolicy") return null;
    let uri;
    try {
      uri = Services.io.newURI(payload.url);
    } catch (_) {
      return { ok: false, error: "invalid_url" };
    }
    if (uri.scheme !== "http" && uri.scheme !== "https") {
      return { ok: false, error: "unsupported_scheme" };
    }

    const host = uri.host;
    const principal = Services.scriptSecurityManager.createContentPrincipal(uri, {});

    // 1. Escudo de Firefox (Tracking Protection) + Cookies + Popups en modo aberto
    if (payload.allowTracking) {
      Services.perms.addFromPrincipal(
        principal,
        "trackingprotection",
        Services.perms.ALLOW_ACTION
      );
      Services.perms.addFromPrincipal(
        principal,
        "cookie",
        Services.perms.ALLOW_ACTION
      );
      Services.perms.addFromPrincipal(
        principal,
        "popup",
        Services.perms.ALLOW_ACTION
      );
    } else {
      Services.perms.removeFromPrincipal(principal, "trackingprotection");
      Services.perms.removeFromPrincipal(principal, "popup");
    }

    if (payload.allowCookiesBanner) {
      Services.perms.addFromPrincipal(
        principal,
        "cookie",
        Services.perms.ALLOW_ACTION
      );
    } else if (!payload.allowTracking) {
      Services.perms.removeFromPrincipal(principal, "cookie");
    }

    // 2. Notificacións do sitio
    if (payload.allowNotifications) {
      Services.perms.addFromPrincipal(
        principal,
        "desktop-notification",
        Services.perms.ALLOW_ACTION
      );
    } else {
      Services.perms.removeFromPrincipal(principal, "desktop-notification");
    }

    // 3. uBlock Origin (vía ExtensionStorage en memoria + disco)
    const ublockChanged = await updateUblockWhitelist(host, payload.allowAds);
    if (ublockChanged) {
      await reloadExtensionIfActive("uBlock0@raymondhill.net");
    }

    // 4. I Still Don't Care About Cookies
    const idcacChanged = await updateIdcacWhitelist(host, payload.allowCookiesBanner);
    if (idcacChanged) {
      await reloadExtensionIfActive("idcac-pub@guus.ninja");
    }

    // 5. Translate Web Pages (TWP)
    const twpChanged = await updateTwpNeverTranslate(host, payload.allowNoTranslate);
    if (twpChanged) {
      await reloadExtensionIfActive("{036a55b4-5e72-4d05-a06c-cba2dfcc134a}");
    }

    return { ok: true, host };
  }
}
