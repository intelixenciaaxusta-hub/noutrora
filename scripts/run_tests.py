#!/usr/bin/env python3
"""
Executor unificado de probas técnicas de Noutrora.
Garante que ningún cambio se suba nin se publique sen pasar a suite de probas.
"""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS_DIR = ROOT / "tests"


def run_all_tests() -> bool:
    print("🧭 ================================================================")
    print("   NOUTRORA — Batería de Probas de Integridade e Calma Atlántica")
    print("==================================================================")
    print("🔍 Descubrindo e executando probas en tests/...\n")

    loader = unittest.TestLoader()
    suite = loader.discover(start_dir=str(TESTS_DIR), pattern="test_*.py")

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)

    print("\n------------------------------------------------------------------")
    if result.wasSuccessful():
        print(f"✅ TODAS AS PROBAS PASARON ({result.testsRun} probas executadas con éxito).")
        print("🌊 Rumbo despexado e augas tranquilas para proceder.")
        print("------------------------------------------------------------------")
        return True
    else:
        print(f"❌ FALLARON {len(result.failures)} PROBAS e houbo {len(result.errors)} ERROS.")
        print("⚠️ ALERTA: Non se permite publicar nin realizar commits ata resolver os fallos.")
        print("------------------------------------------------------------------")
        return False


if __name__ == "__main__":
    real_mode = any(flag in sys.argv[1:] for flag in ("--real", "--browser"))
    sys.argv = [sys.argv[0]] + [a for a in sys.argv[1:] if a not in ("--real", "--browser")]

    success = run_all_tests()
    if success and real_mode:
        firefox_bin = ROOT / "base" / "firefox" / "firefox"
        if firefox_bin.exists():
            print("\n🦊 Executando verificación real de Noutrora en Firefox headless...")
            res = subprocess.run(
                [sys.executable, str(ROOT / "scripts" / "inspect_browser.py"), "--check"]
            )
            sys.exit(res.returncode)
        else:
            print("⚠️ Motor base/firefox/firefox non atopado; omítese --real.")
    sys.exit(0 if success else 1)

