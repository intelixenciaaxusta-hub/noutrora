# Hoja de Ruta (Roadmap)

## Fase 1: Cimientos y Estructura (Completada)
- [x] Definir estructura de carpetas de investigación y web.
- [x] Crear documentación base y plantilla de síntesis.
- [x] Definir lista inicial de temas prioritarios (`investigacion/MAPA_TEMATICO.md`).

## Fase 2: Investigación y Síntesis Base (Completada)
- [x] Descargar primera tanda de estudios base (Fundamentos, TEA, TDAH, AACC/2e) en `investigacion/estudios_descargados/`.
- [x] Completar segunda tanda del mapa temático (AuDHD, Dislexia/Lenguaje, Dispraxia, Tourette, Misofonía, Alexitimia y TOC+TEA).
- [x] Redactar las 22 fichas de síntesis científicas en `investigacion/sintesis/`.
- [x] Elaborar las 10 guías de conceptos simples en los 8 bloques (`00` a `07`) de `investigacion/conceptos/`.

## Fase 3: Web en Local (Completada — Diseño Editorial de Rotuladores 3D + Investigaciones CC BY)
- [x] Definir `PRODUCT.md`, `DESIGN.md` y `AGENTS.md` con reglas medibles y cero clichés de IA (método Solucionex).
- [x] Diseñar estantería blanca inicial con los 9 rotuladores clásicos estilo Edding 1200 e inundación monocroma de alto contraste a pantalla completa por sección.
- [x] Implementar visor 3D 360° descomponible en 6 piezas (Three.js local) vinculado al contenido por capas: esencia y diagrama SVG, mito vs. realidad, dosier de profundización con hipertexto clicable y lector integrado con las 22 investigaciones abiertas (`CC BY 4.0` / `CC BY-NC 4.0`).
- [x] Auditoría y pulido visual en navegador real (escritorio, móvil, modo oscuro, teclado y contraste).

## Fase 4: Despliegue en `noutrora.es/tenorinor` (Completada)
- [x] Vincular `/home/lois/Documentos/Tenori_nor_Phsyco` al repositorio de Noutrora (`intelixenciaaxusta-hub/noutrora.git`) mediante `git worktree` en una rama huérfana dedicada `tenorinor`, manteniendo separadas las carpetas `/home/lois/Documentos/Noutrora` y `/home/lois/Documentos/Tenori_nor_Phsyco`.
- [x] Añadir en `.github/workflows/pages.yml` de Noutrora la exportación de `web/` (rama `tenorinor`) hacia `dist/noutrora.es/tenorinor/` para publicar automáticamente en **`https://noutrora.es/tenorinor`**.
- [x] Confirmar commit y push de las ramas `tenorinor` y `main` para publicar en **`https://noutrora.es/tenorinor`**.
- [x] (Opcional, alineado con la política cero rastreo de Noutrora) Autoalojar las tipografías `Plus Jakarta Sans` y `Atkinson Hyperlegible` (`SIL OFL 1.1`) en `web/fonts/` para eliminar llamadas externas a Google Fonts bajo `noutrora.es`.

## Fase 5: Ampliación a Vida Adulta, Entorno y Herramientas (Completada)
- [x] Recopilar y traducir 9 nuevos estudios Open Access (`CC BY 4.0` / `CC BY-NC 4.0`) sobre adicciones en adultos ND (`weir-2021`, `kronenberg-2014`, `romo-2018`), relaciones con familia/amigos y herida de no ser escuchado (`crompton-2020`, `holden-2025`, `sasson-2017`), y organización/mentalización/autocompasión (`jensen-2021`, `beaton-2022`, `nijhof-2018`).
- [x] Redactar las 3 guías de conceptos en los bloques `08`, `09` y `10` de `investigacion/conceptos/`.
- [x] Incorporar los 3 nuevos rotuladores 3D en `web/` (12 rotuladores + 31 estudios integrados) respetando `DESIGN.md` y `AGENTS.md`.
- [x] Revisar la web en navegador real (escritorio, móvil, teclado y contraste), suavizar la paleta de `Base común` (`#415A77`) y `Dislexia y TDL` (`#6E4E1F`), corregir el desbordamiento de tooltips móviles y limpiar metadatos/notas en estudios.

## Fase 6: Cápsulas 3D de Tratamientos y Farmacoterapia Divulgativa (Completada)
- [x] Abrir investigación `11_medicamentos_y_farmacoterapia/` con 7 nuevas revisiones abiertas (`CC BY 4.0` / `CC BY-NC 4.0`) de Europe PMC (`hennissen-2017`, `jaeschke-2021`, `quintero-2022`, `deb-2021`, `lalanne-2021`, `roessner-2022`, `hellings-2023`), sus síntesis y guía divulgativa.
- [x] Crear las 4 cápsulas interactivas bicapa en JavaScript (`web/js/capsule.js` SVG + `web/js/capsule3d.js` Three.js 3D 360° descomponible en 4 piezas: mitad de color, microgránulos, núcleo y mitad blanca) para portada y vistas dedicadas (`#med-estimulantes`, `#med-no-estimulantes`, `#med-tea-sueno`, `#med-tics-animo`).
- [x] Optimizar carga bajo demanda (`studies_data.js`, 38 estudios), gestión de memoria GPU y pausa de renderizado 3D, accesibilidad (`prefers-reduced-motion` y foco), pista discreta del 3D y pie de página divulgativo no médico.
- [x] Verificar portada, las 4 cápsulas, cambio cápsula↔rotulador, teclado, estudios y móvil (`390×844` sin desbordamiento) en navegador real.

## Fase 7: Escenas Animadas Minimalistas en SVG (Completada)
- [x] Crear `web/js/scenes.js` con 12 escenas cotidianas animadas en SVG puro monocromo (una fija bajo la barra de piezas y su línea separadora en los 6 apartados de cada rotulador), heredando únicamente las variables `:root` de cada tema.
- [x] Añadir botón discreto `Pausar escena` / `Reanudar escena` (`aria-pressed`) y respeto automático a `prefers-reduced-motion`.
- [x] Validar las 12 escenas como XML limpio y verificar visualmente en navegador real (escritorio `1440×900` y móvil `390×844`, cero errores y cero desbordamiento).

## Fase 8: Coreografías 3D Macro, Esquinas Rectas a 90° y 88 Carteles Tipográficos (Completada)
- [x] Implementar coreografías únicas de despiece, giro y súper zoom macro para cada pieza del rotulador 3D (`web/js/marker3d.js`) y de la cápsula 3D (`web/js/capsule3d.js`), con etiqueta técnica persistente y regreso suave a vista general con doble clic o `Space`.
- [x] Eliminar todos los radios de esquina en cuadros, paneles, diagramas y cajón de glosario (`--radius-none: 0px`, 90° en toda la interfaz) y fijar la regla en `DESIGN.md` y `AGENTS.md`.
- [x] Evolucionar `web/js/scenes.js` a 88 carteles tipográficos (12 rotuladores × 6 piezas + 4 cápsulas × 4 piezas) sobre el color complementario exacto a `180°` de cada página al `50 %` de opacidad, texto blanco bold alineado arriba, cita en primera persona entre comillas debajo y revelado palabra por palabra.
- [x] Publicar en la rama `tenorinor` para despliegue automático en `https://noutrora.es/tenorinor`.
