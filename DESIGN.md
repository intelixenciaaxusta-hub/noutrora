# DESIGN.md · Tenori_Nor

Dirección visual: **Minimalismo editorial con rotuladores clásicos 3D y cápsulas bicapa 3D** (cabecera únicamente con `Tenori_Nor` grande, portada blanca con la fila de los 12 rotuladores estilo Edding 1200 —cuerpo negro, tapa opaca biselada y tapón trasero de color— y debajo las 4 cápsulas bicapa de tratamientos —mitad de color y mitad blanca—, inundación monocroma de página completa al entrar en un tema, y visor 3D 360° con zoom donde cada pieza descompuesta muestra su capa de información).

## 1. Color e Inundación por Sección (Mismo color sólido que el rotulador + alto contraste)
- **Portada inicial:** Blanco puro `#FFFFFF` · tinta `#141615` · secundario `#565B58`.
- **Inundación de página completa = color sólido del rotulador (`--bg-flood: var(--ink-*)`):**
  - `Base común`: `#415A77` (azul pizarra sereno, texto `#FFFFFF`, contraste 7,1:1)
  - `TEA`: `#0E7C6B` (verde turquesa, texto `#FFFFFF`, contraste 5,2:1)
  - `TDAH`: `#B84214` (texto `#FFFFFF`, contraste 5,4:1)
  - `Altas Capacidades`: `#533E8E` (texto `#FFFFFF`, contraste 7,8:1)
  - `AuDHD`: `#16626E` (texto `#FFFFFF`, contraste 6,8:1)
  - `Dislexia y TDL`: `#6E4E1F` (ocre tierra cálido, texto `#FFFFFF`, contraste 7,6:1)
  - `Dispraxia`: `#26548A` (texto `#FFFFFF`, contraste 7,5:1)
  - `Tourette y Misofonía`: `#4C6B1E` (texto `#FFFFFF`, contraste 6,0:1)
  - `Alexitimia y TOC`: `#992E52` (texto `#FFFFFF`, contraste 6,9:1)
  - `Adicciones en ND`: `#3A3F47` (grafito pizarra, texto `#FFFFFF`, contraste 10,6:1)
  - `Familia y Amigos`: `#1E5B45` (verde pino profundo, texto `#FFFFFF`, contraste 8,0:1)
  - `Organización y Mente`: `#7C2D26` (carmín óxido clásico, texto `#FFFFFF`, contraste 9,3:1)
- **Cápsulas de tratamientos habituales (segunda fila en portada blanca):**
  - `Estimulantes TDAH`: `#A6265C` (rosa frambuesa, texto `#FFFFFF`, contraste 6,9:1)
  - `No estimulantes`: `#0B6E78` (turquesa clínico, texto `#FFFFFF`, contraste 6,0:1)
  - `TEA, calma y sueño`: `#1A4B9C` (azul cobalto, texto `#FFFFFF`, contraste 8,3:1)
  - `Tics, ansiedad y TOC`: `#63386F` (ciruela sereno, texto `#FFFFFF`, contraste 9,0:1)
- **Carteles tipográficos por pieza (88 carteles — 12 rotuladores × 6 piezas + 4 cápsulas × 4 piezas):**
  - Fondo plano complementario exacto a `180°` del color de cada página al `50 %` de opacidad (`--poster-comp-*`), esquinas rectas a `90°` (`--radius-none`), altura destacada (`320px` escritorio / `240px` móvil) con texto blanco `bold` alineado arriba, cita en primera persona entre comillas (`«...»`) en tamaño ligeramente menor debajo, revelado palabra por palabra respetando `prefers-reduced-motion: reduce`, y amplio espacio limpio inferior.

## 2. Cabecera y Navegación
- En portada blanca la cabecera contiene **únicamente `Tenori_Nor`** alineado a la izquierda a tamaño protagonista (`--fs-wordmark: 2.1rem`, peso `800`, tracking `-0.03em`), sin controles a la derecha, filtros ni subtítulos.
- Dentro de cada rotulador, la cabecera añade entre `Tenori_Nor` y `← Volver a estantería` la fila en miniatura de los 12 rotuladores en los tonos monocromos de la página activa; al pasar el ratón o enfocar con teclado recuperan su color real de portada, se agrandan y muestran su descripción (`Alt`).
- Pinchar `Tenori_Nor` devuelve siempre a la portada blanca.
- Toda navegación transversal se realiza pinchando **palabras subrayadas** dentro de las frases o mediante enlaces tipográficos simples (`← Volver`), nunca con nubes de botones.

## 3. Tipografía y Escala (`:root` tokens)
- **Marca y titulares:** `'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif` — texto ligero `300` con palabras clave y enlaces internos en negrita `700`; marca `Tenori_Nor` en `800`.
- **Cuerpo y lectura de estudios:** `'Atkinson Hyperlegible', 'Segoe UI', sans-serif` (`400` y `700`).
- **Cifras tabulares:** `font-variant-numeric: tabular-nums`.
- **Escala:** `--fs-wordmark: 2.1rem` · `--fs-display: 2.5rem` · `--fs-h1: 1.9rem` · `--fs-h2: 1.25rem` · `--fs-lead: 1.1rem` · `--fs-body: 1rem` · `--fs-small: 0.88rem` · `--fs-caption: 0.76rem`.

## 4. Geometría y Prohibiciones
- **Cero sombras (`box-shadow: none`), cero degradados, cero botones píldora y cero radios en las esquinas de los cuadros** (esquinas rectas a 90° en paneles, avisos, cajón de glosario, etiquetas y cuadros/marcos/bloques SVG; prohibido `rx`/`ry` en `<rect>` de cuadros).
- La profundización usa filas limpias separadas por líneas horizontales `1px solid var(--border)` con indicador `+` / `−`.
- **Radios (`--radius-*`):** `--radius-none: 0px` (único valor permitido en cuadros).
- **Espaciado (`--space-*`):** `4px`, `8px`, `12px`, `16px`, `24px`, `36px`, `56px`, `84px`.
