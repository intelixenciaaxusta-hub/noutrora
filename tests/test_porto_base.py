#!/usr/bin/env python3
"""Test de conformidade do Catálogo Cultural e Marinero Vivo e Porto Base (3x2)."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_DIR = ROOT / "config"


class TestPortoBaseAndCatalog(unittest.TestCase):
    def setUp(self):
        self.catalog_path = CONFIG_DIR / "exploracion.json"
        self.assertTrue(self.catalog_path.exists(), "Falta config/exploracion.json")
        self.data = json.loads(self.catalog_path.read_text(encoding="utf-8"))
        self.home_text = (CONFIG_DIR / "home.html").read_text(encoding="utf-8")

    def test_catalog_structure_and_keys(self):
        """O catálogo exploracion.json debe conter as seccións esenciais."""
        for section in ("perder_el_rumbo", "mundo_nuevo", "zambullirse", "libros", "puertos"):
            self.assertIn(section, self.data, f"Falta a sección '{section}' en exploracion.json")
            self.assertIsInstance(self.data[section], list, f"A sección '{section}' debe ser unha lista")
            self.assertGreater(len(self.data[section]), 0, f"A sección '{section}' non pode estar baleira")

    def test_items_have_title_and_url(self):
        """Todos os elementos culturais deben ter polo menos título e URL válidos."""
        for section in ("perder_el_rumbo", "mundo_nuevo", "zambullirse", "libros", "puertos"):
            for item in self.data[section]:
                title = item.get("titulo") or item.get("title") or item.get("name")
                url = item.get("url") or item.get("article_url") or item.get("more_url")
                self.assertTrue(title, f"Elemento sen título en {section}: {item}")
                self.assertTrue(url, f"Elemento sen URL en {section}: {item}")

    def test_home_html_integrity(self):
        """home.html non debe conter restos rotos nin variables sen interpolar do build."""
        self.assertIn("Porto Base", self.home_text, "home.html debe facer referencia ao Porto Base")
        self.assertIn("Os teus atallos", self.home_text, "Falta a sección central Os teus atallos")
        self.assertIn("Navega sen rumbo", self.home_text, "Falta a sección inferior Navega sen rumbo")
        self.assertNotIn("stormModeToggleBtn", self.home_text, "Non debe haber conmutador Calma/Tormenta en home.html")
        self.assertIn('id="translatorLangSelect"', self.home_text, "Falta o despregable de idioma do tradutor en home.html")
        for opt_val, opt_label in (("gl", "Galego"), ("eu", "Euskera"), ("ca", "Catalán"), ("es", "Castelán")):
            self.assertIn(f'value="{opt_val}"', self.home_text, f"Falta a opción {opt_val} no despregable de idioma")
            self.assertIn(opt_label, self.home_text, f"Falta a etiqueta {opt_label} no despregable de idioma")
        self.assertIn("noutrora-set-translator-lang", self.home_text, "Falta o evento noutrora-set-translator-lang en home.html")
        for yellow_hex in ("#D9822B", "#F4B860", "#9A5B13"):
            self.assertNotIn(yellow_hex, self.home_text, f"Non debe haber cores amarelas/alaranxadas en home.html ({yellow_hex})")
        self.assertIn("STORM_SLOT_COUNT = 6", self.home_text, "A cuadrícula central debe ter 6 espazos")
        self.assertIn('STORM_SLOTS_KEY = "noutrora_fondeadoiro_slots_v2"', self.home_text, "As 6 tarxetas centrais deben comezar baleiras por defecto")
        self.assertIn('name="privacyLevel"', self.home_text, "Falta o selector de nivel de privacidade por tarxeta")
        for opt_id in ("modeCalmRadio", "modeStormRadio"):
            self.assertIn(opt_id, self.home_text, f"Falta o selector de modo {opt_id} no modal da tarxeta")
        self.assertIn("noutrora-open-storm", self.home_text, "Falta o evento noutrora-open-storm cara a NoutroraHomeBridge")
        self.assertIn('data-noutrora-mode="storm"', self.home_text, "Falta o tema escuro para Modo Tormenta en home.html")
        self.assertTrue((CONFIG_DIR / "actors" / "NoutroraHomeBridgeChild.sys.mjs").exists(), "Falta NoutroraHomeBridgeChild.sys.mjs")
        self.assertTrue((CONFIG_DIR / "actors" / "NoutroraHomeBridgeParent.sys.mjs").exists(), "Falta NoutroraHomeBridgeParent.sys.mjs")
        for label in ("Perder o norte", "Terra á vista", "Mergullar", "O Libro do día", "Atracar", "Índice"):
            self.assertIn(label, self.home_text, f"Falta o marcador inferior {label}")
        for cat in ("perder_o_norte", "terra_a_vista", "mergullar", "libros", "portos"):
            self.assertIn(f'category: "{cat}"', self.home_text, f"Falta ligazón aleatoria directa para {cat}")
        self.assertIn("calmIndexItem", self.home_text, "Falta o sexto marcador Índice")
        self.assertIn("openIndexModal", self.home_text, "Falta a función openIndexModal() para o Índice")
        self.assertIn("getItemUrl", self.home_text, "Falta getItemUrl() para enlazar directamente calquera categoría")
        self.assertIn("launchRandomDestination(spec.category)", self.home_text, "Os cinco marcadores deben abrir destino aleatorio directo")
        self.assertIn("Fondear", self.home_text, "Falta o texto Fondear nas tarxetas baleiras")


    def test_search_form_native_navigation(self):
        """O formulario de busca debe permitir navegación nativa en contornas chrome:// e file://."""
        self.assertIn(
            'action="https://duckduckgo.com/"',
            self.home_text,
            "O formulario de busca debe ter action predeterminado cara ao buscador",
        )
        self.assertIn(
            'method="GET"',
            self.home_text,
            "O formulario de busca debe usar method=GET para navegación web estándar",
        )
        self.assertIn(
            'name="q"',
            self.home_text,
            "O input de busca debe ter name=q para envío estándar do termo de busca",
        )
        self.assertIn(
            "navigateSafely",
            self.home_text,
            "home.html debe dispor de navigateSafely para evitar bloqueos de seguridade dende chrome://",
        )

    def test_security_csp_and_referrer(self):
        """O Porto Base debe incluír CSP restritivo e política de non referente."""
        self.assertIn("Content-Security-Policy", self.home_text, "Falta a metaetiqueta Content-Security-Policy")
        self.assertIn("default-src 'none'", self.home_text, "CSP debe restrinxir default-src a 'none'")
        self.assertIn('name="referrer" content="no-referrer"', self.home_text, "Falta a política no-referrer")

    def test_zero_automatic_remote_image_leak(self):
        """O Porto Base non debe asignar imaxes externas automáticas que filtren a IP do usuario."""
        self.assertNotIn(
            'card05.querySelector(".port-bg-layer").style.backgroundImage = `url("${todayPort.image}")`',
            self.home_text,
            "A carta 05 non debe cargar imaxes remotas de fondo automaticamente",
        )
        self.assertIn("isValidHttpUrl", self.home_text, "Falta a función de validación estrita de URLs seguras")


if __name__ == "__main__":
    unittest.main()
