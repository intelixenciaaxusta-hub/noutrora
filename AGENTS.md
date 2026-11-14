# Regras do Axente — Proxecto Noutrora

## 1. Regra de Ouro (Anti-ruído)
* **Non fagas traballo que non se pediu.** Resolve **unha única tarefa concreta** cada vez (por exemplo, un punto de `Cambiospendentes/PENDIENTES.md`).
* **Prohibido editar** `CONSTITUCION.md`, `SPEC.md`, `CATALOGO.md`, `README.md`, `decalogo.txt`, `formadeserepensar.txt` ou `normativa/` salvo que o usuario o pida expresamente.
* **Prohibido** inventar roles nin lanzar subaxentes para tarefas sinxelas.

## 2. Fluxo Obrigatorio (5 pasos)
1. **Diagnóstico curto (antes de editar):** Le só os ficheiros implicados e explica en 3-4 liñas: *por que falla, que ficheiro vas tocar e como se vai comprobar*.
2. **Cambio mínimo:** Edita unicamente o código ou configuración necesaria (`config/`, `scripts/`, `tests/`).
3. **Probas e compilación:** Executa `python3 scripts/run_tests.py` e `python3 scripts/build.py`.
4. **Validación real en Firefox:** Un cambio de navegador **non está rematado** só porque pasen os tests de Python. Lanza `./run.sh` (ou indica ao usuario que o comprobe) para verificar que o fallo desapareceu de verdade na interface.
5. **Commit ou descarte:** Cando o usuario confirme que funciona, fai un commit pequeno (`fix:`, `feat:`, `chore:`) e marca `[x]` en `Cambiospendentes/PENDIENTES.md`. Se non funciona, reverte con `git checkout -- .`.

## 3. Control de Versións e Rutas Clave
* Non subas a Git `base/`, `dist/`, `upstream/`, `profile-test/` nin `profile-lab/`.
* Configuración do navegador: `config/noutrora.cfg`, `config/policies.template.json`, `config/home.html`, `config/bookmarks.json`, `config/actors/`.
* Construción e probas: `scripts/build.py`, `scripts/run_tests.py`, `./run.sh`.
