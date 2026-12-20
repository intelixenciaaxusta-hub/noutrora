# Regras do Axente — Proxecto Noutrora

## 1. Regra de Ouro (Anti-ruído)
* **Non fagas traballo que non se pediu.** Resolve **unha única tarefa concreta** cada vez (por exemplo, un punto de `Cambiospendentes/PENDIENTES.md`).
* **Prohibido editar** `CONSTITUCION.md`, `SPEC.md`, `CATALOGO.md`, `README.md`, `decalogo.txt`, `formadeserepensar.txt` ou `normativa/` salvo que o usuario o pida expresamente.
* **Prohibido** inventar roles nin lanzar subaxentes para tarefas sinxelas.

## 2. Prohibido Editar a Interface ás Cegas
Antes de modificar `config/noutrora.cfg` ou `config/chrome.css` para cambiar a interface de Firefox, **comproba sempre o DOM e Shadow DOM reais** en Firefox 159 con `scripts/inspect_browser.py` (nunca adiviñes selectores nin nomes de propiedades):
* `python3 scripts/inspect_browser.py --sidebar` — Inspecciona `sidebar-main` (Shadow DOM), `SidebarController` e títulos reais de `PlacesUtils`.
* `python3 scripts/inspect_browser.py --open <url>` — Abre unha páxina (`chrome://...`, `about:...`, `file://...`) ou vista da barra lateral e devolve o seu DOM + Shadow DOM real.
* `python3 scripts/inspect_browser.py --eval "<js>"` — Executa JavaScript no contexto privilexiado `chrome` da xanela principal.
* `python3 scripts/inspect_browser.py --screenshot <ruta.png>` — Garda unha captura PNG real en modo headless (combinable con `--open`).

## 3. Fluxo Obrigatorio (5 pasos)
1. **Diagnóstico curto (antes de editar):** Inspecciona os ficheiros implicados e o estado real con `inspect_browser.py`. Explica en 3-4 liñas: *por que falla no DOM real, que ficheiro vas tocar e como se vai comprobar*.
2. **Cambio mínimo:** Edita unicamente o código ou configuración necesaria (`config/`, `scripts/`, `tests/`).
3. **Compilación e probas reais:** Executa `python3 scripts/build.py` e `python3 scripts/run_tests.py --real` (que verifica os tests unitarios e o arranque headless sen erros en `win.__noutroraErrors`), ademais de comprobar o elemento concreto con `scripts/inspect_browser.py`.
4. **Validación real en Firefox:** Un cambio de navegador **non está rematado** só coas probas automatizadas. Lanza `./run.sh` (ou `./run.sh --clean` cando o cambio afecte a `places.sqlite`/marcadores, extensións ou estado gardado no perfil) e confirma co usuario na interface real.
5. **Commit ou descarte:** Cando o usuario confirme que funciona, fai un commit pequeno (`fix:`, `feat:`, `chore:`) e marca `[x]` en `Cambiospendentes/PENDIENTES.md`. Se non funciona, reverte con `git checkout -- .`.

## 4. Control de Versións e Mapa Técnico
* Non subas a Git `base/`, `dist/`, `upstream/`, `profile-test/` nin `profile-lab/`.

| Ruta | Responsabilidade |
| :--- | :--- |
| `config/noutrora.cfg` | Preferencias bloqueadas/por defecto, observadores JS e rexistro de erros (`__noutroraErrors`). |
| `config/chrome.css` | Estilos `@-moz-document` da interface e páxinas internas (inxectado por `build.py`). |
| `config/policies.template.json` | Políticas empresariais de Firefox, extensións e bloqueo de telemetría/contas. |
| `config/home.html` / `config/exploracion.json` | Porto Base (`3×2`) e catálogo cultural offline. |
| `config/bookmarks.json` | Marcadores iniciais da Bitácora inxectados nas políticas. |
| `config/actors/` | `JSWindowActor` da ponte `NoutroraHomeBridge` para permisos por tarxeta. |
| `scripts/build.py` | Compila a superposición externa en `base/firefox/` mantendo `omni.ja` intacto. |
| `scripts/run_tests.py` | Suite de probas unitarias (`--real` engade verificación headless en Firefox). |
| `scripts/inspect_browser.py` | Inspector Marionette headless para DOM/Shadow DOM, JS `chrome` e capturas. |
| `./run.sh` | Arranca o navegador real (`--clean` borra `profile-test/` antes de abrir). |

## 5. Subproxectos Publicados baixo `noutrora.es` (Cartafoles Separados)
* **`noutrora.es/tenorinor` (`Tenori_Nor`):** Proxecto irmán de investigación e divulgación sobre neurodiverxencia (coordinado por **Doutor Balche**). Mantense no seu propio cartafol independente `/home/lois/Documentos/Tenori_nor_Phsyco` formando parte deste mesmo repositorio (`intelixenciaaxusta-hub/noutrora.git`) mediante `git worktree` na rama dedicada `tenorinor`, sen mesturar ficheiros na raíz de `main` nin en `INCLUDED_PATHS` dos instaladores do navegador. No despregamento de GitHub Pages (`.github/workflows/pages.yml`), unicamente o seu directorio `web/` intégrase en `dist/noutrora.es/tenorinor/`.
