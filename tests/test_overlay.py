#!/usr/bin/env python3
"""Test de integridade da superposición de marca 100% externa (omni.ja intacto)."""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_DIR = ROOT / "config"
BRAND_DIR = CONFIG_DIR / "branding"


class TestOverlayIntegrity(unittest.TestCase):
    def test_chrome_manifest_integrity(self):
        """O ficheiro chrome.manifest debe existir en base/firefox/noutrora-overlay/."""
        manifest = ROOT / "base" / "firefox" / "noutrora-overlay" / "chrome.manifest"
        if not manifest.exists():
            self.skipTest("base/firefox non provisionado (contorna de integración continua CI)")
        self.assertTrue(manifest.exists(), "Falta base/firefox/noutrora-overlay/chrome.manifest")
        text = manifest.read_text(encoding="utf-8")
        self.assertIn(
            "content noutrora-branding content/ contentaccessible=yes",
            text,
            "chrome.manifest debe declarar noutrora-branding con contentaccessible=yes",
        )
        self.assertIn("override chrome://branding/content/about-logo.svg", text)
        self.assertIn("override chrome://browser/skin/preferences/mozilla-logo.svg", text)

    def test_essential_brand_assets_exist(self):
        """Deben existir os ficheiros esenciais de identidade: SVG, ICO e ICNS."""
        self.assertTrue((BRAND_DIR / "noutrora.svg").exists(), "Falta noutrora.svg")
        self.assertTrue((BRAND_DIR / "noutrora.ico").exists(), "Falta noutrora.ico")
        self.assertTrue((BRAND_DIR / "firefox.icns").exists(), "Falta firefox.icns para macOS")

    def test_ui_icons_set(self):
        """Os iconos vectoriais da interface de usuario deben estar presentes."""
        icons_dir = BRAND_DIR / "icons"
        self.assertTrue(icons_dir.exists(), "Falta o directorio config/branding/icons")
        expected_icons = [
            "noutrora-anchor.svg",
            "noutrora-bookmark.svg",
            "noutrora-containers.svg",
            "noutrora-home.svg",
            "noutrora-mosaic94.svg",
            "noutrora-reload.svg",
            "noutrora-shield.svg",
            "noutrora-zen.svg",
        ]
        for icon in expected_icons:
            icon_file = icons_dir / icon
            self.assertTrue(icon_file.exists(), f"Falta o icono UI: {icon}")

        reload_svg = (icons_dir / "noutrora-reload.svg").read_text(encoding="utf-8")
        self.assertIn("A 8 8", reload_svg, "noutrora-reload.svg debe usar a frecha circular para distinguirse de Calma")

    def test_chrome_css_and_compiled_cfg_integrity(self):
        """config/chrome.css, config/noutrora.cfg e o build compilado deben manter integridade e sen placeholders."""
        chrome_css = CONFIG_DIR / "chrome.css"
        self.assertTrue(chrome_css.exists(), "Falta config/chrome.css")
        css_text = chrome_css.read_text(encoding="utf-8")
        self.assertIn(
            '@-moz-document url("chrome://browser/content/browser.xhtml")',
            css_text,
            "config/chrome.css debe conter as regras de browser.xhtml",
        )
        self.assertIn("#star-button-box", css_text, "config/chrome.css debe ocultar a estrela de marcadores na barra URL")
        self.assertEqual(
            css_text.count("{"),
            css_text.count("}"),
            "config/chrome.css ten chaves { } desbalanceadas",
        )

        src_cfg = (CONFIG_DIR / "noutrora.cfg").read_text(encoding="utf-8")
        self.assertIn("__noutroraBootOk", src_cfg, "config/noutrora.cfg debe expor __noutroraBootOk")
        self.assertIn("__NOUTRORA_CHROME_CSS__", src_cfg, "config/noutrora.cfg debe usar o marcador __NOUTRORA_CHROME_CSS__")
        self.assertIn("noutrora-storm-button", src_cfg, "config/noutrora.cfg debe inxectar #noutrora-storm-button")
        self.assertIn("noutrora-urlbar-switch", src_cfg, "config/noutrora.cfg debe integrar o conmutador na barra URL")
        self.assertIn("isPrimaryPasswordSet", src_cfg, "config/noutrora.cfg debe comprobar o Contrasinal Principal antes de engadir ou revelar contrasinais")
        self.assertIn("vanillaObjectToLogin", src_cfg, "config/noutrora.cfg debe bloquear LoginHelper.vanillaObjectToLogin sen Contrasinal Principal")
        self.assertIn("chrome://mozapps/content/preferences/changemp.xhtml", src_cfg, "config/noutrora.cfg debe abrir o diálogo nativo changemp.xhtml para crear o Contrasinal Principal")
        self.assertIn(':root[noutrora-mode="storm"]', css_text, "config/chrome.css debe definir o tema escuro para Modo Tormenta")
        parent_actor = (CONFIG_DIR / "actors" / "NoutroraHomeBridgeParent.sys.mjs").read_text(encoding="utf-8")
        self.assertIn("Noutrora:OpenStorm", parent_actor, "NoutroraHomeBridgeParent debe xestionar Noutrora:OpenStorm")

        compiled_cfg = ROOT / "base" / "firefox" / "noutrora.cfg"
        if compiled_cfg.exists():
            compiled_text = compiled_cfg.read_text(encoding="utf-8")
            self.assertNotIn("__NOUTRORA_", compiled_text, "Quedan marcadores __NOUTRORA_ sen substituír en base/firefox/noutrora.cfg")
            self.assertNotIn("__ICON_", compiled_text, "Quedan marcadores __ICON_ sen substituír en base/firefox/noutrora.cfg")


if __name__ == "__main__":
    unittest.main()
