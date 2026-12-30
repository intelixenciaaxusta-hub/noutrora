// Tenori_Nor — Silueta SVG de cápsula bicapa de gelatina (mitad color + mitad blanca, estilo S489)

(function () {
  function renderShelfCapsule(options) {
    const o = Object.assign(
      { ink: "med-estimulantes", label: "Estimulantes", tag: "TDAH" },
      options || {}
    );
    const aria = o.alt || `Cápsula ${o.label}`;
    return `
      <svg class="shelf-capsule ink-${o.ink}" viewBox="0 0 184 68" role="img" aria-label="${aria}">
        <!-- Mitad derecha blanca (cuerpo interno ligeramente más estrecho) -->
        <path d="M90 12 L148 12 A22 22 0 0 1 148 56 L90 56 Z" class="sc-white"/>
        <rect x="96" y="16.5" width="52" height="4" rx="2" class="sc-white-shine"/>

        <!-- Mitad izquierda de color (tapa externa ligeramente más ancha) -->
        <path d="M94 9 L36 9 A25 25 0 0 0 36 59 L94 59 Z" class="sc-ink"/>
        <rect x="26" y="14.5" width="60" height="4.5" rx="2.25" class="sc-shine"/>
        <line x1="94" y1="9" x2="94" y2="59" class="sc-seam"/>

        <!-- Serigrafía limpia en ambas mitades -->
        <text x="54" y="37.5" text-anchor="middle" class="sc-brand">Tenori_Nor</text>
        <text x="131" y="37.5" text-anchor="middle" class="sc-tag">${o.tag}</text>
      </svg>`;
  }

  function renderMiniCapsule(options) {
    const o = Object.assign(
      { ink: "med-estimulantes", label: "Estimulantes" },
      options || {}
    );
    const aria = o.alt || `Cápsula ${o.label}`;
    return `
      <svg class="mini-capsule-svg ink-${o.ink}" viewBox="0 0 30 68" role="img" aria-label="${aria}">
        <!-- Mitad inferior blanca -->
        <path d="M6 34 L24 34 L24 54 A9 9 0 0 1 6 54 Z" class="sc-white"/>
        <!-- Mitad superior de color -->
        <path d="M4 35 L4 15 A11 11 0 0 1 26 15 L26 35 Z" class="sc-ink"/>
        <rect x="7.5" y="12" width="2.8" height="20" rx="1.4" class="sc-shine"/>
      </svg>`;
  }

  const HORIZONTAL_PARTS = {
    cap: {
      vb: "0 0 56 28",
      svg: `
        <path d="M52 5 L17 5 A9 9 0 0 0 17 23 L52 23 Z" class="mp-cap"/>
        <rect x="14" y="8" width="32" height="2.4" rx="1.2" class="mp-shine"/>
      `
    },
    pellets: {
      vb: "0 0 44 28",
      svg: `
        <circle cx="11" cy="14" r="3.4" class="mp-pellet"/>
        <circle cx="20" cy="9.5" r="3.1" class="mp-pellet"/>
        <circle cx="21" cy="18.5" r="3.2" class="mp-pellet"/>
        <circle cx="31" cy="13.5" r="3.4" class="mp-pellet"/>
      `
    },
    core: {
      vb: "0 0 72 28",
      svg: `
        <rect x="4" y="9" width="64" height="10" rx="5" class="mp-cartridge"/>
        <line x1="12" y1="14" x2="60" y2="14" class="mp-cartridge-core"/>
      `
    },
    body: {
      vb: "0 0 56 28",
      svg: `
        <path d="M4 7 L39 7 A7 7 0 0 1 39 21 L4 21 Z" class="mp-capsule-white"/>
      `
    }
  };

  function renderHorizontalPart(partId) {
    const part = HORIZONTAL_PARTS[partId];
    if (!part) return "";
    return `<svg class="part-svg part-svg-${partId}" viewBox="${part.vb}" aria-hidden="true">${part.svg}</svg>`;
  }

  window.TenoriCapsule = { renderShelfCapsule, renderMiniCapsule, renderHorizontalPart };
})();
