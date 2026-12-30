// Tenori_Nor — Estantería de rotuladores y cápsulas + Visor 3D 360° donde cada pieza abre su información

import { Marker3DViewer } from "./marker3d.js?v=14";
import { Capsule3DViewer } from "./capsule3d.js?v=5";

const STUDIES_SCRIPT_SRC = "js/studies_data.js?v=16";
let studiesLoadPromise = null;

function isStudiesLoaded() {
  return typeof STUDIES_LIBRARY !== "undefined";
}

function prefersReducedMotion() {
  return Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function ensureStudiesLoaded() {
  if (isStudiesLoaded()) return Promise.resolve(STUDIES_LIBRARY);
  if (studiesLoadPromise) return studiesLoadPromise;

  studiesLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = STUDIES_SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (isStudiesLoaded()) {
        resolve(STUDIES_LIBRARY);
      } else {
        studiesLoadPromise = null;
        script.remove();
        reject(new Error("STUDIES_LIBRARY unavailable"));
      }
    };
    script.onerror = () => {
      studiesLoadPromise = null;
      script.remove();
      reject(new Error("Failed to load studies_data.js"));
    };
    document.head.appendChild(script);
  });

  return studiesLoadPromise;
}

const PART_META = [
  { id: "cap", label: "Tapa", role: "Qué es y esquema" },
  { id: "nib", label: "Punta", role: "Mito y realidad" },
  { id: "nozzle", label: "Boquilla", role: "Cómo se manifiesta" },
  { id: "body", label: "Cuerpo", role: "Con qué convive" },
  { id: "cartridge", label: "Cartucho", role: "Cómo funciona" },
  { id: "endcap", label: "Tapa contraria", role: "Qué ayuda y estudios" }
];

const CAPSULE_PART_META = [
  { id: "cap", label: "Mitad de color", role: "Qué aborda y esquema" },
  { id: "pellets", label: "Microgránulos", role: "Mito y realidad" },
  { id: "core", label: "Núcleo", role: "Cómo actúa por dentro" },
  { id: "body", label: "Mitad blanca", role: "Seguimiento y estudios" }
];

const root = document.documentElement;

const state = {
  activeSectionId: null,
  activePartId: "cap",
  viewer3d: null,
  capsuleViewer3d: null,
  lastDrawerTrigger: null,
  lastShelfSectionId: null,
  renderedSceneKey: null
};

const els = {
  btnBrandHome: document.getElementById("btn-brand-home"),
  headerMiniRack: document.getElementById("header-mini-rack"),
  btnReturnShelf: document.getElementById("btn-return-shelf"),
  viewShelf: document.getElementById("view-shelf"),
  deskRack: document.getElementById("desk-rack"),
  capsuleRack: document.getElementById("capsule-rack"),
  viewSection: document.getElementById("view-section"),
  marker3dStage: document.getElementById("marker3d-stage"),
  capsule3dStage: document.getElementById("capsule3d-stage"),
  infoSectionName: document.getElementById("info-section-name"),
  partNav: document.getElementById("part-nav"),
  sectionSceneSlot: document.getElementById("section-scene-slot"),
  partInfoBody: document.getElementById("part-info-body"),
  termDrawer: document.getElementById("term-drawer"),
  btnCloseDrawer: document.getElementById("btn-close-drawer"),
  drawerTermTitle: document.getElementById("drawer-term-title"),
  drawerTermTagline: document.getElementById("drawer-term-tagline"),
  drawerTermBody: document.getElementById("drawer-term-body")
};

function isCapsuleSection(sec) {
  return Boolean(sec && sec.kind === "capsule");
}

function getPartMeta(sec) {
  return isCapsuleSection(sec) ? CAPSULE_PART_META : PART_META;
}

function getStudiesPartId(sec) {
  return isCapsuleSection(sec) ? "body" : "endcap";
}

function getActiveViewer() {
  const sec = findSection(state.activeSectionId);
  return isCapsuleSection(sec) ? state.capsuleViewer3d : state.viewer3d;
}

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
  if (!isStudiesLoaded()) return null;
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
        closeDrawer({ restoreFocus: false });
        openSection(targetId, { focusHeading: true });
      } else if (GLOSSARY[targetId]) {
        openDrawer(targetId, btn);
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

function cleanOriginalText(rawText) {
  return (rawText || "")
    .split(/\r?\n/)
    .filter((line) => !/^(TÍTULO|AUTORES|REVISTA|PMCID|PMID|LICENCIA):/i.test(line.trim()))
    .map((line) => (line.trim() === "RESUMEN:" ? "## Resumen" : line))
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
    safe = safe.replace(/(^|[\s(«¿¡])\*([^\s*](?:[^*]*?[^\s*])?)\*(?=[\s.,;:!?»)]|$)/g, "$1<em>$2</em>");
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

// ---- ESTADO 1: ESTANTERÍA DE TODOS LOS ROTULADORES Y CÁPSULAS ----
function renderShelf() {
  const markers = SECTIONS.filter((s) => !isCapsuleSection(s));
  const capsules = SECTIONS.filter((s) => isCapsuleSection(s));

  els.deskRack.innerHTML = markers
    .map((sec) => {
      const svg = window.TenoriMarker.renderShelfMarker({ ink: sec.id, label: sec.name });
      return `
        <button type="button" class="marker-slot" data-open-sec="${sec.id}" aria-label="${escapeHtml(sec.name)} — ${escapeHtml(sec.subtitle)}">
          ${svg}
          <span class="slot-label">${escapeHtml(sec.name)}</span>
          <span class="slot-sub">${escapeHtml(sec.subtitle)}</span>
        </button>
      `;
    })
    .join("");

  if (els.capsuleRack && window.TenoriCapsule) {
    els.capsuleRack.innerHTML = capsules
      .map((sec) => {
        const svg = window.TenoriCapsule.renderShelfCapsule({
          ink: sec.id,
          label: sec.name,
          tag: sec.pillTag || ""
        });
        return `
          <button type="button" class="capsule-slot" data-open-sec="${sec.id}" aria-label="${escapeHtml(sec.name)} — ${escapeHtml(sec.subtitle)}">
            ${svg}
            <span class="slot-label">${escapeHtml(sec.name)}</span>
            <span class="slot-sub">${escapeHtml(sec.subtitle)}</span>
          </button>
        `;
      })
      .join("");
  }

  els.viewShelf.querySelectorAll("[data-open-sec]").forEach((btn) => {
    btn.addEventListener("click", () => openSection(btn.dataset.openSec, { focusHeading: true }));
  });
}

function renderHeaderMiniRack() {
  if (!els.headerMiniRack) return;
  const markers = SECTIONS.filter((s) => !isCapsuleSection(s));
  const capsules = SECTIONS.filter((s) => isCapsuleSection(s));

  const renderMiniItem = (sec) => {
    const altText = `${sec.name} — ${sec.subtitle}`;
    const svg = isCapsuleSection(sec) && window.TenoriCapsule
      ? window.TenoriCapsule.renderMiniCapsule({ ink: sec.id, label: sec.name, alt: altText })
      : window.TenoriMarker.renderShelfMarker({ ink: sec.id, label: sec.name, alt: altText });
    return `
      <button type="button" class="mini-marker-btn" data-mini-sec="${sec.id}" aria-label="${escapeHtml(altText)}" title="${escapeHtml(altText)}">
        ${svg}
        <span class="mini-marker-tip" aria-hidden="true">${escapeHtml(sec.name)} · ${escapeHtml(sec.subtitle)}</span>
      </button>
    `;
  };

  els.headerMiniRack.innerHTML =
    markers.map(renderMiniItem).join("") +
    `<span class="mini-rack-sep" aria-hidden="true"></span>` +
    capsules.map(renderMiniItem).join("");

  els.headerMiniRack.querySelectorAll(".mini-marker-btn").forEach((btn) => {
    btn.addEventListener("click", () => openSection(btn.dataset.miniSec, { focusHeading: true }));
  });
}

function updateHeaderMiniRackActive() {
  if (!els.headerMiniRack) return;
  els.headerMiniRack.querySelectorAll(".mini-marker-btn").forEach((btn) => {
    const isActive = btn.dataset.miniSec === state.activeSectionId;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });
}

function openShelf({ updateUrl = true, restoreFocus = false } = {}) {
  const prevSectionId = state.lastShelfSectionId || state.activeSectionId;
  closeDrawer({ restoreFocus: false });
  state.activeSectionId = null;
  if (state.viewer3d) state.viewer3d.setActive(false);
  if (state.capsuleViewer3d) state.capsuleViewer3d.setActive(false);
  state.renderedSceneKey = null;
  renderSectionScene(null);
  root.setAttribute("data-section", "home");
  if (els.headerMiniRack) els.headerMiniRack.classList.add("hidden");
  updateHeaderMiniRackActive();
  els.btnReturnShelf.classList.add("hidden");
  els.viewSection.classList.add("hidden");
  els.viewShelf.classList.remove("hidden");
  document.title = "Tenori_Nor";
  if (updateUrl) syncUrl(null);
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  if (restoreFocus && prevSectionId) {
    const slotBtn = els.viewShelf.querySelector(`[data-open-sec="${prevSectionId}"]`);
    if (slotBtn) slotBtn.focus();
  }
}

// ---- ESTADO 2: ROTULADOR O CÁPSULA 3D 360° + INFORMACIÓN POR PIEZA ----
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

function ensureCapsuleViewer3D() {
  if (!state.capsuleViewer3d) {
    const partLabels = Object.fromEntries(CAPSULE_PART_META.map((p) => [p.id, p.role]));
    state.capsuleViewer3d = new Capsule3DViewer(els.capsule3dStage, {
      partLabels,
      onSelectPart: (partId) => {
        state.activePartId = partId;
        renderPartInfo();
        syncUrl(state.activeSectionId, partId, { replace: true });
      }
    });
  }
}

function selectPartById(partId, { updateUrl = true, animate = true } = {}) {
  const sec = findSection(state.activeSectionId);
  if (!sec) return;
  const meta = getPartMeta(sec);
  if (!meta.some((p) => p.id === partId)) return;
  state.activePartId = partId;
  const viewer = getActiveViewer();
  if (viewer) viewer.selectPart(partId, { animate });
  renderPartInfo();
  if (updateUrl) syncUrl(state.activeSectionId, partId, { replace: true });
}

function stepPart(delta) {
  const sec = findSection(state.activeSectionId);
  if (!sec) return;
  const meta = getPartMeta(sec);
  const idx = meta.findIndex((p) => p.id === state.activePartId);
  const nextIdx = (idx + delta + meta.length) % meta.length;
  selectPartById(meta[nextIdx].id);
}

function openSection(sectionId, { partId = "cap", updateUrl = true, focusHeading = false } = {}) {
  const sec = findSection(sectionId);
  if (!sec) return;

  const isCap = isCapsuleSection(sec);
  const meta = getPartMeta(sec);
  const validPart = meta.some((p) => p.id === partId) ? partId : "cap";
  if (!state.activeSectionId) {
    state.lastShelfSectionId = sec.id;
  }
  state.activeSectionId = sec.id;
  state.activePartId = validPart;
  root.setAttribute("data-section", sec.id);
  if (els.headerMiniRack) els.headerMiniRack.classList.remove("hidden");
  updateHeaderMiniRackActive();
  els.btnReturnShelf.classList.remove("hidden");
  els.viewShelf.classList.add("hidden");
  els.viewSection.classList.remove("hidden");

  if (isCap) {
    if (state.viewer3d) state.viewer3d.setActive(false);
    els.marker3dStage.classList.add("hidden");
    els.capsule3dStage.classList.remove("hidden");
    ensureCapsuleViewer3D();
    state.capsuleViewer3d.setActive(true);
    state.capsuleViewer3d.resize();
    state.capsuleViewer3d.updateSection(sec.id, sec.name, sec.pillTag || "");
    state.capsuleViewer3d.selectPart(validPart, { animate: false });
  } else {
    if (state.capsuleViewer3d) state.capsuleViewer3d.setActive(false);
    els.capsule3dStage.classList.add("hidden");
    els.marker3dStage.classList.remove("hidden");
    ensureViewer3D();
    state.viewer3d.setActive(true);
    state.viewer3d.resize();
    state.viewer3d.updateSection(sec.id, sec.name);
    state.viewer3d.selectPart(validPart, { animate: false });
  }

  els.infoSectionName.textContent = sec.name;
  document.title = `${sec.name} · Tenori_Nor`;
  state.renderedSceneKey = null;
  renderPartInfo();
  if (updateUrl) syncUrl(sec.id, validPart);
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  if (focusHeading && els.infoSectionName) {
    els.infoSectionName.focus({ preventScroll: true });
  }
}

function renderSectionScene(sec, partId = state.activePartId) {
  if (!els.sectionSceneSlot) return;
  if (!sec || !window.TenoriScenes) {
    els.sectionSceneSlot.classList.add("hidden");
    els.sectionSceneSlot.innerHTML = "";
    state.renderedSceneKey = null;
    return;
  }
  const hasPerPart =
    typeof window.TenoriScenes.hasPartScenes === "function" &&
    window.TenoriScenes.hasPartScenes(sec.id);
  const sceneKey = hasPerPart ? `${sec.id}:${partId}` : sec.id;
  if (state.renderedSceneKey === sceneKey) return;

  const scene = window.TenoriScenes.renderScene(sec.id, partId);
  if (!scene) {
    els.sectionSceneSlot.classList.add("hidden");
    els.sectionSceneSlot.innerHTML = "";
    state.renderedSceneKey = null;
    return;
  }
  state.renderedSceneKey = sceneKey;
  if (scene.poster) {
    const mainWords = scene.text.split(/\s+/).filter(Boolean);
    const wordsHtml = mainWords
      .map(
        (word, idx) =>
          `<span class="kt-word" style="animation-delay:${(idx * 0.16).toFixed(2)}s">${escapeHtml(word)}</span>`
      )
      .join(" ");
    const quoteDelayBase = mainWords.length * 0.16 + 0.28;
    const quoteHtml = scene.quote
      ? `<blockquote class="kt-poster-quote" aria-label="${escapeHtml(scene.quote)}">${scene.quote
          .split(/\s+/)
          .filter(Boolean)
          .map(
            (word, idx) =>
              `<span class="kt-word" style="animation-delay:${(quoteDelayBase + idx * 0.09).toFixed(2)}s">${escapeHtml(word)}</span>`
          )
          .join(" ")}</blockquote>`
      : "";
    els.sectionSceneSlot.innerHTML = `
      <figure class="scene-sheet scene-sheet-poster" id="scene-sheet">
        <p class="kt-poster-text" aria-label="${escapeHtml(scene.text)}">${wordsHtml}</p>
        ${quoteHtml}
      </figure>
    `;
  } else {
    els.sectionSceneSlot.innerHTML = `
      <figure class="scene-sheet" id="scene-sheet">
        <div class="scene-header">
          <span class="diagram-caption">${escapeHtml(scene.title)}</span>
        </div>
        ${scene.svg}
        <figcaption class="scene-caption">${escapeHtml(scene.caption)}</figcaption>
      </figure>
    `;
  }
  els.sectionSceneSlot.classList.remove("hidden");
}

function renderPartNav() {
  if (!els.partNav) return;
  const sec = findSection(state.activeSectionId);
  const isCap = isCapsuleSection(sec);
  const meta = getPartMeta(sec);
  const studiesPartId = getStudiesPartId(sec);

  els.partNav.innerHTML = meta
    .map((p) => {
      const isActive = p.id === state.activePartId;
      const svg = isCap && window.TenoriCapsule
        ? window.TenoriCapsule.renderHorizontalPart(p.id)
        : window.TenoriMarker.renderHorizontalPart(p.id);
      const label = `${p.label} · ${p.role}`;
      return `<button type="button" class="part-nav-btn${isActive ? " active" : ""}" data-part-nav="${p.id}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"${isActive ? ' aria-current="true"' : ""}>${svg}</button>`;
    })
    .join("");

  els.partNav.querySelectorAll("[data-part-nav]").forEach((btn) => {
    btn.addEventListener("click", () => selectPartById(btn.dataset.partNav));
    if (btn.dataset.partNav === studiesPartId) {
      const warmStudies = () => {
        if (!isStudiesLoaded()) ensureStudiesLoaded().catch(() => {});
      };
      btn.addEventListener("pointerenter", warmStudies, { once: true });
      btn.addEventListener("focus", warmStudies, { once: true });
    }
  });
}

function buildStudiesMarkup(sec) {
  return sec.studyIds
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
}

function bindStudyControls(container) {
  container.querySelectorAll("[data-st-mode]").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const stId = tabBtn.dataset.stRef;
      const mode = tabBtn.dataset.stMode;
      const st = findStudy(stId);
      if (!st) return;
      const box = container.querySelector(`[data-study-box="${stId}"]`);
      box.querySelectorAll(".study-tab").forEach((b) => b.classList.toggle("active", b === tabBtn));
      const proseEl = document.getElementById(`prose-${stId}`);
      if (mode === "es") {
        proseEl.innerHTML = formatCleanDocument(cleanSynthesisMarkdown(st.synthesisMd));
      } else {
        proseEl.innerHTML = formatCleanDocument(cleanOriginalText(st.originalText), {
          idPrefix: `st-${stId}`,
          includeToc: true
        });
        proseEl.querySelectorAll("[data-toc-target]").forEach((link) => {
          link.addEventListener("click", (ev) => {
            ev.preventDefault();
            const target = document.getElementById(link.dataset.tocTarget);
            if (target) {
              target.scrollIntoView({
                behavior: prefersReducedMotion() ? "auto" : "smooth",
                block: "start"
              });
            }
          });
        });
      }
    });
  });

  container.querySelectorAll("[data-copy-cite]").forEach((copyBtn) => {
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
}

function renderPartInfo() {
  const sec = findSection(state.activeSectionId);
  if (!sec) return;

  renderPartNav();
  renderSectionScene(sec, state.activePartId);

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

  // Pieza 2: PUNTA (rotulador) o MICROGRÁNULOS (cápsula) -> Esencia directa + Mito vs Realidad
  const mythPartId = isCapsuleSection(sec) ? "pellets" : "nib";
  if (state.activePartId === mythPartId) {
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

  // Mapeo de las otras piezas según rotulador (6 piezas) o cápsula (4 piezas)
  const studiesPartId = getStudiesPartId(sec);
  const chapterMap = isCapsuleSection(sec)
    ? { core: 0, body: 1 }
    : { cartridge: 0, nozzle: 1, body: 2, endcap: 3 };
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

  // Pieza final (Tapa contraria / Mitad blanca) -> Incluye las investigaciones científicas abiertas (CC BY) bajo demanda
  if (state.activePartId === studiesPartId) {
    if (isStudiesLoaded()) {
      html += `<div class="editorial-accordions" id="studies-mount">${buildStudiesMarkup(sec)}</div>`;
    } else {
      html += `<div class="editorial-accordions" id="studies-mount"><p class="inline-study-authors" role="status">Cargando investigaciones científicas…</p></div>`;
    }
  }

  els.partInfoBody.innerHTML = html;

  if (state.activePartId === studiesPartId) {
    const mount = document.getElementById("studies-mount");
    if (mount && isStudiesLoaded()) {
      bindStudyControls(mount);
    } else if (mount) {
      const reqSectionId = sec.id;
      ensureStudiesLoaded()
        .then(() => {
          if (state.activeSectionId !== reqSectionId || state.activePartId !== studiesPartId) return;
          const currentMount = document.getElementById("studies-mount");
          if (!currentMount) return;
          currentMount.innerHTML = buildStudiesMarkup(sec);
          bindStudyControls(currentMount);
        })
        .catch(() => {
          if (state.activeSectionId !== reqSectionId || state.activePartId !== studiesPartId) return;
          const currentMount = document.getElementById("studies-mount");
          if (!currentMount) return;
          currentMount.innerHTML = `
            <p class="inline-study-authors" role="status">
              No se pudieron cargar las investigaciones.
              <button type="button" class="inline-copy-btn" data-retry-studies>Reintentar</button>
            </p>
          `;
          const retryBtn = currentMount.querySelector("[data-retry-studies]");
          if (retryBtn) {
            retryBtn.addEventListener("click", () => renderPartInfo());
          }
        });
    }
  }

  bindHypertext(els.partInfoBody);
}

// ---- NOTA BREVE DE TÉRMINO SUBRAYADO ----
function openDrawer(termId, triggerEl = null) {
  const item = GLOSSARY[termId];
  if (!item) return;
  if (triggerEl) {
    state.lastDrawerTrigger = triggerEl;
  }
  els.drawerTermTitle.textContent = item.term;
  els.drawerTermTagline.textContent = item.tagline;
  els.drawerTermBody.innerHTML = parseHypertext(item.short);
  bindHypertext(els.drawerTermBody);
  els.termDrawer.classList.remove("hidden");
  if (els.btnCloseDrawer) {
    els.btnCloseDrawer.focus({ preventScroll: true });
  }
}

function closeDrawer({ restoreFocus = true } = {}) {
  if (els.termDrawer.classList.contains("hidden")) return;
  els.termDrawer.classList.add("hidden");
  if (restoreFocus && state.lastDrawerTrigger && state.lastDrawerTrigger.isConnected) {
    state.lastDrawerTrigger.focus({ preventScroll: true });
    state.lastDrawerTrigger = null;
  }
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

els.btnBrandHome.addEventListener("click", () => openShelf({ restoreFocus: true }));
els.btnReturnShelf.addEventListener("click", () => openShelf({ restoreFocus: true }));
els.btnCloseDrawer.addEventListener("click", () => closeDrawer({ restoreFocus: true }));

window.addEventListener("popstate", applyRouteFromHash);
window.addEventListener("hashchange", applyRouteFromHash);

document.addEventListener("keydown", (e) => {
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (e.key === "Escape") {
    if (!els.termDrawer.classList.contains("hidden")) {
      closeDrawer({ restoreFocus: true });
    } else if (state.activeSectionId) {
      openShelf({ restoreFocus: true });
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
    const viewer = getActiveViewer();
    if (viewer) viewer.toggleExploded();
  }
});

renderShelf();
renderHeaderMiniRack();
applyRouteFromHash();
