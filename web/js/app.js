// Tenori_Nor — Estantería de rotuladores clásicos + Visor 3D 360° donde cada pieza abre su información

import { Marker3DViewer } from "./marker3d.js?v=9";

const PART_META = [
  { id: "cap", label: "Tapa", role: "Qué es y esquema" },
  { id: "nib", label: "Punta", role: "Mito y realidad" },
  { id: "nozzle", label: "Boquilla", role: "Cómo se manifiesta" },
  { id: "body", label: "Cuerpo", role: "Cómo funciona" },
  { id: "cartridge", label: "Cartucho", role: "Con qué convive" },
  { id: "endcap", label: "Tapa contraria", role: "Qué ayuda y estudios" }
];

const root = document.documentElement;

const state = {
  activeSectionId: null,
  activePartId: "cap",
  viewer3d: null
};

const els = {
  btnBrandHome: document.getElementById("btn-brand-home"),
  btnReturnShelf: document.getElementById("btn-return-shelf"),
  viewShelf: document.getElementById("view-shelf"),
  deskRack: document.getElementById("desk-rack"),
  viewSection: document.getElementById("view-section"),
  marker3dStage: document.getElementById("marker3d-stage"),
  infoSectionName: document.getElementById("info-section-name"),
  partNav: document.getElementById("part-nav"),
  partInfoBody: document.getElementById("part-info-body"),
  termDrawer: document.getElementById("term-drawer"),
  btnCloseDrawer: document.getElementById("btn-close-drawer"),
  drawerTermTitle: document.getElementById("drawer-term-title"),
  drawerTermTagline: document.getElementById("drawer-term-tagline"),
  drawerTermBody: document.getElementById("drawer-term-body")
};

function escapeHtml(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function findSection(id) {
  return SECTIONS.find((s) => s.id === id);
}

function findStudy(id) {
  return STUDIES_LIBRARY.find((st) => st.id === id);
}

function parseHypertext(text) {
  return (text || "").replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, targetId, label) => {
    return `<button type="button" class="inline-link" data-link="${targetId}">${label}</button>`;
  });
}

function bindHypertext(container) {
  container.querySelectorAll(".inline-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.link;
      if (findSection(targetId)) {
        closeDrawer();
        openSection(targetId);
      } else if (GLOSSARY[targetId]) {
        openDrawer(targetId);
      }
    });
  });
}

function cleanSynthesisMarkdown(md) {
  return (md || "")
    .split(/\r?\n/)
    .filter((line) => {
      const t = line.trim();
      if (t.startsWith("## Datos del Estudio")) return false;
      if (t.startsWith("- **Título original:**")) return false;
      if (t.startsWith("- **Autores y año:**")) return false;
      if (t.startsWith("- **Fuente / DOI")) return false;
      if (t.startsWith("- **Archivo local:**")) return false;
      if (t.startsWith("- **Categoría:**")) return false;
      return true;
    })
    .join("\n");
}

function formatCleanDocument(rawText, { idPrefix = "", includeToc = false } = {}) {
  const lines = (rawText || "").split(/\r?\n/);
  const htmlParts = [];
  const headings = [];
  let inList = false;

  function closeList() {
    if (inList) {
      htmlParts.push("</ul>");
      inList = false;
    }
  }

  function inlineFormat(line) {
    let safe = escapeHtml(line);
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*(.+?)\*/g, "<em>$1</em>");
    safe = safe.replace(/`([^`]+)`/g, "$1");
    return safe;
  }

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("# ")) {
      closeList();
      return;
    }
    if (line.startsWith("## ") || line.startsWith("### ")) {
      closeList();
      const heading = line.replace(/^#{2,3}\s+/, "").replace(/^\d+\.\s+/, "");
      if (idPrefix) {
        const hid = `${idPrefix}-h-${headings.length}`;
        headings.push({ id: hid, text: heading });
        htmlParts.push(`<h3 id="${hid}">${inlineFormat(heading)}</h3>`);
      } else {
        htmlParts.push(`<h3>${inlineFormat(heading)}</h3>`);
      }
      return;
    }
    if (line.startsWith("- ") || line.startsWith("• ")) {
      if (!inList) {
        htmlParts.push("<ul>");
        inList = true;
      }
      htmlParts.push(`<li>${inlineFormat(line.slice(2))}</li>`);
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (!inList) {
        htmlParts.push("<ul>");
        inList = true;
      }
      htmlParts.push(`<li>${inlineFormat(line.replace(/^\d+\.\s+/, ""))}</li>`);
      return;
    }
    closeList();
    htmlParts.push(`<p>${inlineFormat(line)}</p>`);
  });

  closeList();

  let tocHtml = "";
  if (includeToc && headings.length >= 3) {
    const items = headings
      .map((h) => `<li><a href="#${h.id}" data-toc-target="${h.id}">${inlineFormat(h.text)}</a></li>`)
      .join("");
    tocHtml = `
      <details class="study-toc">
        <summary>Índice del estudio (${headings.length} apartados)</summary>
        <ol>${items}</ol>
      </details>
    `;
  }

  return tocHtml + htmlParts.join("");
}

function buildCitation(st) {
  const doiUrl = st.doi ? `https://doi.org/${st.doi}` : st.url;
  return `${st.authors} (${st.year}). ${st.title}. ${st.journal}. ${doiUrl}`;
}

function syncUrl(sectionId, partId = "cap", { replace = false } = {}) {
  const sec = sectionId ? findSection(sectionId) : null;
  const targetHash = !sec ? "" : partId && partId !== "cap" ? `#${sec.id}/${partId}` : `#${sec.id}`;
  document.title = sec ? `${sec.name} · Tenori_Nor` : "Tenori_Nor";

  if (window.location.hash !== targetHash) {
    const nextUrl = targetHash || `${window.location.pathname}${window.location.search}`;
    if (replace) {
      window.history.replaceState(null, "", nextUrl);
    } else {
      window.history.pushState(null, "", nextUrl);
    }
  }
}

// ---- ESTADO 1: ESTANTERÍA DE TODOS LOS ROTULADORES ----
function renderShelf() {
  els.deskRack.innerHTML = SECTIONS.map((sec) => {
    const svg = window.TenoriMarker.renderShelfMarker({ ink: sec.id, label: sec.name });
    return `
      <button type="button" class="marker-slot" data-open-sec="${sec.id}" aria-label="${sec.name} — ${sec.subtitle}">
        ${svg}
        <span class="slot-label">${sec.name}</span>
        <span class="slot-sub">${sec.subtitle}</span>
      </button>
    `;
  }).join("");

  els.deskRack.querySelectorAll(".marker-slot").forEach((btn) => {
    btn.addEventListener("click", () => openSection(btn.dataset.openSec));
  });
}

function openShelf({ updateUrl = true } = {}) {
  closeDrawer();
  state.activeSectionId = null;
  root.setAttribute("data-section", "home");
  els.btnReturnShelf.classList.add("hidden");
  els.viewSection.classList.add("hidden");
  els.viewShelf.classList.remove("hidden");
  document.title = "Tenori_Nor";
  if (updateUrl) syncUrl(null);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---- ESTADO 2: ROTULADOR 3D 360° + INFORMACIÓN POR PIEZA ----
function ensureViewer3D() {
  if (!state.viewer3d) {
    const partLabels = Object.fromEntries(PART_META.map((p) => [p.id, p.role]));
    state.viewer3d = new Marker3DViewer(els.marker3dStage, {
      partLabels,
      onSelectPart: (partId) => {
        state.activePartId = partId;
        renderPartInfo();
        syncUrl(state.activeSectionId, partId, { replace: true });
      }
    });
  }
}

function selectPartById(partId, { updateUrl = true } = {}) {
  if (!state.activeSectionId) return;
  const valid = PART_META.some((p) => p.id === partId);
  if (!valid) return;
  state.activePartId = partId;
  if (state.viewer3d) state.viewer3d.selectPart(partId);
  renderPartInfo();
  if (updateUrl) syncUrl(state.activeSectionId, partId, { replace: true });
}

function stepPart(delta) {
  if (!state.activeSectionId) return;
  const idx = PART_META.findIndex((p) => p.id === state.activePartId);
  const nextIdx = (idx + delta + PART_META.length) % PART_META.length;
  selectPartById(PART_META[nextIdx].id);
}

function openSection(sectionId, { partId = "cap", updateUrl = true } = {}) {
  const sec = findSection(sectionId);
  if (!sec) return;

  const validPart = PART_META.some((p) => p.id === partId) ? partId : "cap";
  state.activeSectionId = sec.id;
  state.activePartId = validPart;
  root.setAttribute("data-section", sec.id);
  els.btnReturnShelf.classList.remove("hidden");
  els.viewShelf.classList.add("hidden");
  els.viewSection.classList.remove("hidden");

  ensureViewer3D();
  state.viewer3d.resize();
  state.viewer3d.updateSection(sec.id, sec.name);
  state.viewer3d.selectPart(validPart);

  els.infoSectionName.textContent = sec.name;
  document.title = `${sec.name} · Tenori_Nor`;
  renderPartInfo();
  if (updateUrl) syncUrl(sec.id, validPart);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPartNav() {
  if (!els.partNav) return;
  els.partNav.innerHTML = PART_META.map((p) => {
    const isActive = p.id === state.activePartId;
    const svg = window.TenoriMarker.renderHorizontalPart(p.id);
    const label = `${p.label} · ${p.role}`;
    return `<button type="button" class="part-nav-btn${isActive ? " active" : ""}" data-part-nav="${p.id}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"${isActive ? ' aria-current="true"' : ""}>${svg}</button>`;
  }).join("");

  els.partNav.querySelectorAll("[data-part-nav]").forEach((btn) => {
    btn.addEventListener("click", () => selectPartById(btn.dataset.partNav));
  });
}

function renderPartInfo() {
  const sec = findSection(state.activeSectionId);
  if (!sec) return;

  renderPartNav();

  // Pieza 1: TAPA -> Esencia, cifras clave y esquema visual SVG
  if (state.activePartId === "cap") {
    const specsHtml = sec.specs
      .map(
        (sp) => `
        <div class="spec-cell">
          <span class="spec-val">${sp.value}</span>
          <span class="spec-lbl">${sp.label}</span>
        </div>
      `
      )
      .join("");

    els.partInfoBody.innerHTML = `
      <h1 class="section-headline">${parseHypertext(sec.headline)}</h1>
      <div class="specs-strip">${specsHtml}</div>
      <figure class="diagram-sheet">
        <figcaption class="diagram-caption">${escapeHtml(sec.diagramTitle)}</figcaption>
        <div>${sec.diagramSvg}</div>
      </figure>
    `;
    bindHypertext(els.partInfoBody);
    return;
  }

  // Pieza 2: PUNTA (fibra) -> Esencia directa + Mito vs Realidad
  if (state.activePartId === "nib") {
    els.partInfoBody.innerHTML = `
      <h2 class="part-heading">${parseHypertext(sec.essence)}</h2>
      <div class="myth-reality-strip">
        <div class="mr-cell">
          <span class="mr-tag mr-tag-myth">Mito</span>
          <p>${escapeHtml(sec.myth)}</p>
        </div>
        <div class="mr-cell">
          <span class="mr-tag mr-tag-real">Realidad</span>
          <p>${parseHypertext(sec.reality)}</p>
        </div>
      </div>
    `;
    bindHypertext(els.partInfoBody);
    return;
  }

  // Mapeo de las otras 4 piezas (Boquilla, Cuerpo, Cartucho interior, Tapa contraria)
  const chapterMap = { body: 0, nozzle: 1, cartridge: 2, endcap: 3 };
  const chapter = sec.deepDive[chapterMap[state.activePartId]];

  let html = "";
  if (chapter) {
    html += `
      <h2 class="part-heading">${escapeHtml(chapter.title)}</h2>
      <ul class="part-points">
        ${chapter.points.map((pt) => `<li>${parseHypertext(pt)}</li>`).join("")}
      </ul>
    `;
  }

  // Pieza 5: TAPA CONTRARIA -> Incluye además las investigaciones científicas completas (CC BY)
  if (state.activePartId === "endcap") {
    const studiesHtml = sec.studyIds
      .map((stId) => {
        const st = findStudy(stId);
        if (!st) return "";
        const shortAuthor = st.authors.split(",")[0];
        const esHtml = formatCleanDocument(cleanSynthesisMarkdown(st.synthesisMd));
        const origLabel = st.isFullPaper ? "Estudio completo" : "Resumen clínico";
        return `
          <details class="editorial-row" data-study-box="${st.id}">
            <summary>Investigación · ${escapeHtml(shortAuthor)} (${st.year})</summary>
            <div class="editorial-row-body">
              <p class="inline-study-authors">${escapeHtml(st.title)} — ${escapeHtml(st.journal)}</p>
              <div class="study-tabs">
                <button type="button" class="study-tab active" data-st-mode="es" data-st-ref="${st.id}">Síntesis en español</button>
                <button type="button" class="study-tab" data-st-mode="orig" data-st-ref="${st.id}">${origLabel}</button>
              </div>
              <div class="inline-study-prose" id="prose-${st.id}">${esHtml}</div>
              <p class="inline-study-legal">
                Licencia abierta <a href="${st.licenseUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(st.license)}</a> ·
                <a href="${st.url}" target="_blank" rel="noopener noreferrer">Fuente original ↗</a> ·
                <button type="button" class="inline-copy-btn" data-copy-cite="${st.id}">Copiar cita</button>
              </p>
            </div>
          </details>
        `;
      })
      .join("");

    html += `<div class="editorial-accordions">${studiesHtml}</div>`;
  }

  els.partInfoBody.innerHTML = html;

  els.partInfoBody.querySelectorAll("[data-st-mode]").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const stId = tabBtn.dataset.stRef;
      const mode = tabBtn.dataset.stMode;
      const st = findStudy(stId);
      if (!st) return;
      const box = els.partInfoBody.querySelector(`[data-study-box="${stId}"]`);
      box.querySelectorAll(".study-tab").forEach((b) => b.classList.toggle("active", b === tabBtn));
      const proseEl = document.getElementById(`prose-${stId}`);
      if (mode === "es") {
        proseEl.innerHTML = formatCleanDocument(cleanSynthesisMarkdown(st.synthesisMd));
      } else {
        proseEl.innerHTML = formatCleanDocument(st.originalText, {
          idPrefix: `st-${stId}`,
          includeToc: true
        });
        proseEl.querySelectorAll("[data-toc-target]").forEach((link) => {
          link.addEventListener("click", (ev) => {
            ev.preventDefault();
            const target = document.getElementById(link.dataset.tocTarget);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        });
      }
    });
  });

  els.partInfoBody.querySelectorAll("[data-copy-cite]").forEach((copyBtn) => {
    copyBtn.addEventListener("click", async () => {
      const st = findStudy(copyBtn.dataset.copyCite);
      if (!st) return;
      const citation = buildCitation(st);
      try {
        await navigator.clipboard.writeText(citation);
        copyBtn.textContent = "Cita copiada";
        setTimeout(() => {
          copyBtn.textContent = "Copiar cita";
        }, 2000);
      } catch (_) {
        window.prompt("Copia la cita bibliográfica:", citation);
      }
    });
  });

  bindHypertext(els.partInfoBody);
}

// ---- NOTA BREVE DE TÉRMINO SUBRAYADO ----
function openDrawer(termId) {
  const item = GLOSSARY[termId];
  if (!item) return;
  els.drawerTermTitle.textContent = item.term;
  els.drawerTermTagline.textContent = item.tagline;
  els.drawerTermBody.innerHTML = parseHypertext(item.short);
  bindHypertext(els.drawerTermBody);
  els.termDrawer.classList.remove("hidden");
}

function closeDrawer() {
  els.termDrawer.classList.add("hidden");
}

// ---- EVENTOS Y ENRUTADO POR HASH ----
function applyRouteFromHash() {
  const rawHash = window.location.hash.replace(/^#/, "").trim();
  if (!rawHash) {
    if (state.activeSectionId !== null) openShelf({ updateUrl: false });
    return;
  }
  const [secId, partId] = rawHash.split("/");
  if (findSection(secId)) {
    if (state.activeSectionId === secId) {
      selectPartById(partId || "cap", { updateUrl: false });
    } else {
      openSection(secId, { partId: partId || "cap", updateUrl: false });
    }
  }
}

els.btnBrandHome.addEventListener("click", () => openShelf());
els.btnReturnShelf.addEventListener("click", () => openShelf());
els.btnCloseDrawer.addEventListener("click", closeDrawer);

window.addEventListener("popstate", applyRouteFromHash);
window.addEventListener("hashchange", applyRouteFromHash);

document.addEventListener("keydown", (e) => {
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (e.key === "Escape") {
    if (!els.termDrawer.classList.contains("hidden")) {
      closeDrawer();
    } else if (state.activeSectionId) {
      openShelf();
    }
    return;
  }

  if (!state.activeSectionId) return;

  if (e.key === "ArrowRight") {
    e.preventDefault();
    stepPart(1);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepPart(-1);
  } else if (e.key === " " && document.activeElement === document.body) {
    e.preventDefault();
    if (state.viewer3d) state.viewer3d.toggleExploded();
  }
});

renderShelf();
applyRouteFromHash();
