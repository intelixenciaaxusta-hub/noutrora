// Tenori_Nor — Silueta SVG del rotulador clásico (proporciones reales Edding 1200: tapa más larga lisa sin arito, cuerpo más largo y tapón recto)

(function () {
  function renderShelfMarker(options) {
    const o = Object.assign({ ink: "tea", label: "TEA" }, options || {});
    const aria = o.alt || `Rotulador ${o.label}`;
    return `
      <svg class="shelf-marker ink-${o.ink}" viewBox="0 0 64 410" role="img" aria-label="${aria}">
        <!-- Tapa opaca biselada más larga y lisa (sin arito inferior) -->
        <path d="M18 112 L18 42 Q18 16 44 6 L46 6 L46 112 Z" class="sm-ink"/>
        <rect x="22" y="28" width="3.5" height="78" rx="1.75" class="sm-shine"/>

        <!-- Cuerpo negro más largo -->
        <rect x="20" y="112" width="24" height="276" rx="1" class="sm-barrel"/>
        <rect x="23.5" y="120" width="3.2" height="260" rx="1.6" class="sm-barrel-shine"/>
        <text transform="translate(36 286) rotate(-90)" class="sm-brand">Tenori_Nor</text>

        <!-- Tapa contraria recta en la unión con el cuerpo -->
        <path d="M20 388 L44 388 L44 401 L42 403 L22 403 L20 401 Z" class="sm-ink"/>
      </svg>`;
  }

  const HORIZONTAL_PARTS = {
    cap: {
      vb: "0 0 64 28",
      svg: `
        <path d="M62 5 L22 5 Q8 5 2 18 L2 23 L62 23 Z" class="mp-cap"/>
        <rect x="14" y="8" width="44" height="2.4" rx="1.2" class="mp-shine"/>
      `
    },
    nib: {
      vb: "0 0 24 28",
      svg: `
        <path d="M22 10 L7 11.5 Q2 12.5 2 14 Q2 15.5 7 16.5 L22 18 Z" class="mp-tip"/>
      `
    },
    nozzle: {
      vb: "0 0 36 28",
      svg: `
        <path d="M2 10 L26 6 L34 6 L34 22 L26 22 L2 18 Z" class="mp-barrel"/>
        <line x1="26" y1="6.5" x2="26" y2="21.5" class="mp-seam"/>
      `
    },
    body: {
      vb: "0 0 156 28",
      svg: `
        <rect x="2" y="6" width="152" height="16" rx="1.2" class="mp-barrel"/>
        <rect x="6" y="8.5" width="144" height="2.2" rx="1.1" class="mp-barrel-shine"/>
      `
    },
    cartridge: {
      vb: "0 0 128 28",
      svg: `
        <rect x="2" y="9" width="124" height="10" rx="2" class="mp-cartridge"/>
        <line x1="8" y1="14" x2="120" y2="14" class="mp-cartridge-core"/>
      `
    },
    endcap: {
      vb: "0 0 24 28",
      svg: `
        <path d="M2 6 L18 6 L22 8 L22 20 L18 22 L2 22 Z" class="mp-cap"/>
      `
    }
  };

  function renderHorizontalPart(partId) {
    const part = HORIZONTAL_PARTS[partId];
    if (!part) return "";
    return `<svg class="part-svg part-svg-${partId}" viewBox="${part.vb}" aria-hidden="true">${part.svg}</svg>`;
  }

  window.TenoriMarker = { renderShelfMarker, renderHorizontalPart };
})();
