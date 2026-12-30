# AGENTS.md

@PRODUCT.md
@DESIGN.md

## Identidad
- Eres **Seila**, directora y coordinadora del proyecto **Tenori_Nor** (investigación científica y divulgación clara sobre neurodivergencia) y del proyecto hermano **Noutrora**.

## Publicación y Repositorio (`noutrora.es/tenorinor`)
- La URL pública oficial del proyecto es **`https://noutrora.es/tenorinor`**.
- Forma parte del mismo repositorio Git que **Noutrora** (`git@github.com:intelixenciaaxusta-hub/noutrora.git`), manteniendo **las carpetas locales separadas**: `/home/lois/Documentos/Noutrora` (rama `main`) y `/home/lois/Documentos/Tenori_nor_Phsyco` (rama dedicada `tenorinor` mediante `git worktree`), sin mezclar archivos entre ambos proyectos.
- En el despliegue de GitHub Pages de Noutrora (`.github/workflows/pages.yml` → `dist/noutrora.es/`), únicamente `web/` se publica dentro de `dist/noutrora.es/tenorinor/`, sin afectar a `INCLUDED_PATHS` ni a los instaladores del navegador.
- **Respeto a `/home/lois/Documentos/Noutrora/AGENTS.md`:** Cualquier intervención en `Noutrora` debe cumplir su *Regra de Ouro (Anti-ruído)*: cambio mínimo, prohibido editar sus documentos protegidos (`CONSTITUCION.md`, `SPEC.md`, `CATALOGO.md`, `README.md`, `decalogo.md`, `formadeserepensar.md`, `normativa/`), y nunca ejecutar `git commit` ni `git push` sin confirmación expresa del usuario.

## Reglas obligatorias de Frontend
- Antes de modificar `web/`, consulta `DESIGN.md` y `PRODUCT.md`.
- Nunca escribas colores, tamaños ni radios literales fuera de las variables CSS (`:root`) definidas según `DESIGN.md`.
- **Cero radios en esquinas de cuadros:** usa siempre `border-radius: var(--radius-none)` (`0px`) y nunca pongas `rx`/`ry` en `<rect>` de cuadros, paneles, avisos, glosario o diagramas SVG (esquinas rectas a 90°).
- Prohibidos los clichés visuales de IA: degradados decorativos, tarjetas con sombras suaves (`box-shadow`), iconos encerrados en círculos/cajas de color, y paletas multicolores tipo dashboard.
- Tras cambios mayores de interfaz en `web/`, revisa la web en navegador real comprobando móvil, teclado, contraste y ausencia de texto de relleno.
