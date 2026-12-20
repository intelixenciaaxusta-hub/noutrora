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
