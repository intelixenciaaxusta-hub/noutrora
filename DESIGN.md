# DESIGN.md · Tenori_Nor

Dirección visual: **Minimalismo editorial con rotuladores clásicos 3D** (cabecera únicamente con `Tenori_Nor` grande, portada blanca con la fila de los 9 rotuladores estilo Edding 1200 —cuerpo negro, tapa opaca biselada y tapón trasero de color—, inundación monocroma de página completa al entrar en un tema, y visor 3D 360° con zoom donde cada pieza descompuesta muestra su capa de información).

## 1. Color e Inundación por Sección (Mismo color sólido que el rotulador + alto contraste)
- **Portada inicial:** Blanco puro `#FFFFFF` · tinta `#141615` · secundario `#565B58`.
- **Inundación de página completa = color sólido del rotulador (`--bg-flood: var(--ink-*)`):**
  - `Base común`: `#5C4E3C` (texto `#FFFFFF`, contraste 7,9:1)
  - `TEA`: `#0E7C6B` (verde turquesa, texto `#FFFFFF`, contraste 5,2:1)
  - `TDAH`: `#B84214` (texto `#FFFFFF`, contraste 5,4:1)
  - `Altas Capacidades`: `#533E8E` (texto `#FFFFFF`, contraste 7,8:1)
  - `AuDHD`: `#16626E` (texto `#FFFFFF`, contraste 6,8:1)
  - `Dislexia y TDL`: `#E0A822` (texto `#111312`, contraste 9,1:1)
  - `Dispraxia`: `#26548A` (texto `#FFFFFF`, contraste 7,5:1)
  - `Tourette y Misofonía`: `#4C6B1E` (texto `#FFFFFF`, contraste 6,0:1)
  - `Alexitimia y TOC`: `#992E52` (texto `#FFFFFF`, contraste 6,9:1)

## 2. Cabecera y Navegación
- La cabecera contiene **únicamente `Tenori_Nor`** alineado a la izquierda a tamaño protagonista (`--fs-wordmark: 2.1rem`, peso `800`, tracking `-0.03em`). Sin controles a la derecha, sin barras de filtros y sin subtítulos.
- Pinchar `Tenori_Nor` devuelve siempre a la portada blanca.
- Toda navegación transversal se realiza pinchando **palabras subrayadas** dentro de las frases o mediante enlaces tipográficos simples (`← Volver`), nunca con nubes de botones.

## 3. Tipografía y Escala (`:root` tokens)
- **Marca y titulares:** `'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif` — texto ligero `300` con palabras clave y enlaces internos en negrita `700`; marca `Tenori_Nor` en `800`.
- **Cuerpo y lectura de estudios:** `'Atkinson Hyperlegible', 'Segoe UI', sans-serif` (`400` y `700`).
- **Cifras tabulares:** `font-variant-numeric: tabular-nums`.
- **Escala:** `--fs-wordmark: 2.1rem` · `--fs-display: 2.5rem` · `--fs-h1: 1.9rem` · `--fs-h2: 1.25rem` · `--fs-lead: 1.1rem` · `--fs-body: 1rem` · `--fs-small: 0.88rem` · `--fs-caption: 0.76rem`.

## 4. Geometría y Prohibiciones
- **Cero sombras (`box-shadow: none`), cero degradados y cero botones píldora.**
-La profundización usa filas limpias separadas por líneas horizontales `1px solid var(--border)` con indicador `+` / `−`.
- **Radios (`--radius-*`):** `--radius-none: 0px` · `--radius-label: 6px` · `--radius-panel: 12px`.
- **Espaciado (`--space-*`):** `4px`, `8px`, `12px`, `16px`, `24px`, `36px`, `56px`, `84px`.
