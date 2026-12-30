// Tenori_Nor — Rotulador clásico Edding 1200 en 3D real (Three.js)
// 360° orbit, zoom, despiece suave en 6 piezas y raycasting para pinchar cada pieza.
// Escala: 1 unidad Three.js = 10 mm.
// Piezas: cap (Tapa), nib (Punta), nozzle (Boquilla), body (Cuerpo), cartridge (Cartucho interior), endcap (Tapa contraria).

import * as THREE from "./vendor/three.module.min.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

function readCssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function createBarrelTexture(labelText, barrelHex, textHex) {
  // Relación UV exacta 1:1 con la superficie real del cuerpo (Ø 9,2 mm × 130 mm -> circunferencia 28,903 mm)
  const barrelRadius = 0.46;
  const barrelHeight = 13.0;
  const circumference = 2 * Math.PI * barrelRadius;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round(canvas.width * (barrelHeight / circumference));
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = barrelHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Impresión serigráfica blanca 1:1 sin deformación a lo largo del cuerpo negro (estilo Edding 1200)
  ctx.save();
  ctx.translate(canvas.width * 0.5, canvas.height * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = "middle";

  ctx.fillStyle = textHex;
  ctx.font = '800 66px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText("Tenori_Nor", -26, 0);

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = '600 44px "Atkinson Hyperlegible", "Segoe UI", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(labelText, 26, 2);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Geometría de tapa opaca con el bisel curvo clásico del Edding 1200 (lisa, sin arito inferior)
function createEddingCapGeometry(radius, height) {
  const geo = new THREE.CylinderGeometry(radius * 0.96, radius, height, 48, 32, false);
  const pos = geo.attributes.position;
  const halfH = height / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    if (y > 0.1) {
      const t = THREE.MathUtils.clamp((x + radius) / (2 * radius), 0, 1);
      const bevelProfile = Math.pow(t, 0.55);
      const topLimit = halfH - (1 - bevelProfile) * (height * 0.34);
      const ny = Math.min(y, topLimit);
      const nearTop = THREE.MathUtils.clamp((ny - (topLimit - 0.18)) / 0.18, 0, 1);
      const squeeze = 1 - nearTop * 0.05;
      pos.setXYZ(i, x * squeeze, ny, z * squeeze);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

const OVERVIEW_MARKER = {
  camPos: [0.6, 3.9, 46.5],
  target: [0.25, 3.9, 0],
  rotX: 0,
  rotY: -0.32,
  rotZ: -0.05
};

// Coreografía única y súper zoom macro por cada pieza del rotulador
const PART_CHOREO = {
  cap: {
    duration: 780,
    implodeTo: 0.0,
    implodeSplit: 0.30,
    overshootS: 1.55,
    turns: 1,
    rotX: 0.22,
    rotY: -0.22,
    rotZ: -0.09,
    zPop: 0.90,
    localCenter: [0, 1.75 * 1.14, 0],
    targetOffset: [0.55, 0.08, 0],
    camOffset: [2.6, 2.2, 8.6],
    calloutDir: 1
  },
  nib: {
    duration: 640,
    implodeTo: 0.12,
    implodeSplit: 0.24,
    overshootS: 1.15,
    turns: -1,
    rotX: -0.14,
    rotY: 0.65,
    rotZ: 0.14,
    zPop: 1.15,
    localCenter: [0, 0.86 * 1.14, 0],
    targetOffset: [0.35, 0.05, 0],
    camOffset: [-2.4, 0.9, 4.4],
    calloutDir: 1
  },
  nozzle: {
    duration: 940,
    implodeTo: 0.0,
    implodeSplit: 0.34,
    overshootS: 1.40,
    turns: 0,
    rotX: 0.36,
    rotY: -0.58,
    rotZ: -0.18,
    zPop: 1.05,
    localCenter: [0, 0.85 * 1.14, 0],
    targetOffset: [0.58, 0.12, 0],
    camOffset: [1.8, 3.9, 3.6],
    calloutDir: 1
  },
  body: {
    duration: 1080,
    implodeTo: 0.18,
    implodeSplit: 0.44,
    overshootS: 0.90,
    turns: 1,
    rotX: -0.06,
    rotY: -0.08,
    rotZ: -0.11,
    zPop: 0.85,
    localCenter: [0, 0, 0],
    targetOffset: [0.95, 0.0, 0],
    camOffset: [1.65, -0.25, 6.4],
    calloutDir: 1
  },
  cartridge: {
    duration: 860,
    implodeTo: 0.0,
    implodeSplit: 0.28,
    overshootS: 1.95,
    turns: -2,
    rotX: 0.14,
    rotY: 0.52,
    rotZ: 0.08,
    zPop: 1.25,
    localCenter: [0, 0, 0],
    targetOffset: [0.45, 0.0, 0],
    camOffset: [2.8, 0.8, 6.8],
    calloutDir: 1
  },
  endcap: {
    duration: 900,
    implodeTo: 0.08,
    implodeSplit: 0.38,
    overshootS: 1.65,
    turns: -1,
    rotX: -0.38,
    rotY: -0.36,
    rotZ: 0.16,
    zPop: 1.05,
    localCenter: [0, 0.40 * 1.14, 0],
    targetOffset: [0.45, -0.05, 0],
    camOffset: [-1.8, -2.5, 4.6],
    calloutDir: 1
  }
};

function easeOutBack(u, s) {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
}

function easeInOutQuad(u) {
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function shortestAngleDelta(from, to) {
  const twoPi = Math.PI * 2;
  let d = (to - from) % twoPi;
  if (d > Math.PI) d -= twoPi;
  if (d < -Math.PI) d += twoPi;
  return d;
}

export class Marker3DViewer {
  constructor(container, { onSelectPart, onHoverPart, partLabels } = {}) {
    this.container = container;
    this.onSelectPart = onSelectPart || (() => {});
    this.onHoverPart = onHoverPart || (() => {});
    this.partLabels = partLabels || {};

    this.exploded = true;
    this._reducedMotion = Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    this._motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    this._onMotionChange = (e) => {
      this._reducedMotion = Boolean(e.matches);
      if (this._reducedMotion && !this.webglFailed) {
        this.explodeProgress = this.exploded ? 1 : 0;
        this._applyPartPositions(this.explodeProgress);
      }
    };
    if (this._motionQuery && this._motionQuery.addEventListener) {
      this._motionQuery.addEventListener("change", this._onMotionChange);
    }
    this.explodeProgress = this._reducedMotion ? 1 : 0;
    this._partAnim = null;
    this._cameraResetAnim = null;
    this.selectedPart = "cap";
    this.hoveredPart = null;
    this.partGroups = {};
    this.clickableMeshes = [];
    this.materials = null;
    this.active = true;
    this.pageVisible = !document.hidden;
    this._rafId = null;
    this.webglFailed = false;
    this.partAnchors = {
      cap: new THREE.Vector3(0, 1.75, 0),
      nib: new THREE.Vector3(0, 0.95, 0),
      nozzle: new THREE.Vector3(0, 0.85, 0),
      body: new THREE.Vector3(0, 0.0, 0),
      cartridge: new THREE.Vector3(0, 0.0, 0),
      endcap: new THREE.Vector3(0, 0.35, 0)
    };
    this.disposed = false;

    this._onVisibilityChange = () => {
      this.pageVisible = !document.hidden;
      this._syncLoopState();
    };
    document.addEventListener("visibilitychange", this._onVisibilityChange);

    try {
      this._initScene();
      this._buildMarker("#0E7C6B", "TEA");
      this._bindEvents();
      this._syncLoopState();
    } catch (_) {
      this._mountFallback("tea", "TEA");
    }
  }

  _mountFallback(sectionId = "tea", labelText = "TEA") {
    this.webglFailed = true;
    this._stopLoop();
    this._disposeMarkerResources();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    const svg =
      window.TenoriMarker && window.TenoriMarker.renderShelfMarker
        ? window.TenoriMarker.renderShelfMarker({ ink: sectionId, label: labelText })
        : "";
    this.container.innerHTML = `
      <div class="marker3d-fallback" role="img" aria-label="Vista 2D del rotulador ${labelText}">
        ${svg}
        <p class="marker3d-fallback-note">Vista 2D alternativa (WebGL no disponible)</p>
      </div>
    `;
  }

  _disposeMarkerResources() {
    if (!this.rootGroup) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    this.rootGroup.traverse((child) => {
      if (child.geometry) geometries.add(child.geometry);
      if (child.material) {
        const list = Array.isArray(child.material) ? child.material : [child.material];
        list.forEach((mat) => {
          materials.add(mat);
          if (mat.map) textures.add(mat.map);
        });
      }
    });

    if (this.materials) {
      Object.values(this.materials).forEach((mat) => {
        if (!mat) return;
        materials.add(mat);
        if (mat.map) textures.add(mat.map);
      });
    }

    geometries.forEach((g) => g.dispose());
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());

    while (this.rootGroup.children.length > 0) {
      this.rootGroup.remove(this.rootGroup.children[0]);
    }
    this.materials = null;
    this.partGroups = {};
    this.clickableMeshes = [];
  }

  _initScene() {
    const w = this.container.clientWidth || 460;
    const h = this.container.clientHeight || 540;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 140);
    this.camera.position.set(0.6, 3.9, 46.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    // Anotación técnica estilo SketchUp (círculo en la pieza + línea quebrada + título)
    const svgNS = "http://www.w3.org/2000/svg";
    this.calloutSvg = document.createElementNS(svgNS, "svg");
    this.calloutSvg.setAttribute("class", "marker-callout");
    this.calloutSvg.setAttribute("aria-hidden", "true");

    this.calloutLine = document.createElementNS(svgNS, "polyline");
    this.calloutLine.setAttribute("class", "callout-line");

    this.calloutDot = document.createElementNS(svgNS, "circle");
    this.calloutDot.setAttribute("class", "callout-dot");
    this.calloutDot.setAttribute("r", "3.5");

    this.calloutText = document.createElementNS(svgNS, "text");
    this.calloutText.setAttribute("class", "callout-text");
    this.calloutText.setAttribute("dominant-baseline", "middle");

    this.calloutSvg.append(this.calloutLine, this.calloutDot, this.calloutText);
    this.container.appendChild(this.calloutSvg);
    this._anchorVec = new THREE.Vector3();

    // Iluminación de estudio limpia
    const hemi = new THREE.HemisphereLight(0xffffff, 0xc8cdc9, 1.15);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(7, 13, 12);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xf6f8fa, 0.72);
    fill.position.set(-9, 4, 7);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 1.45);
    rim.position.set(-4, 6, -12);
    this.scene.add(rim);

    // Controles 360° + Zoom
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 64.0;
    this.controls.target.set(...OVERVIEW_MARKER.target);
    this.controls.update();
    this._onControlsStart = () => {
      this._partAnim = null;
      this._cameraResetAnim = null;
    };
    this.controls.addEventListener("start", this._onControlsStart);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._onContextLost = (e) => {
      e.preventDefault();
      this._mountFallback(this._lastSectionId || "tea", this._lastLabelText || "TEA");
    };
    this.renderer.domElement.addEventListener("webglcontextlost", this._onContextLost);

    this.rootGroup = new THREE.Group();
    this.rootGroup.rotation.z = -0.05;
    this.rootGroup.rotation.y = -0.32;
    this.scene.add(this.rootGroup);
  }

  _buildMarker(inkHex, labelText) {
    this._disposeMarkerResources();

    const barrelHex = readCssVar("--marker-barrel", "#171918");
    const inkColor = new THREE.Color(inkHex);
    const nibColor = inkColor.clone().multiplyScalar(0.68);

    this.materials = {
      inkPlastic: new THREE.MeshStandardMaterial({
        color: inkColor,
        roughness: 0.24,
        metalness: 0.08
      }),
      nibFelt: new THREE.MeshStandardMaterial({
        color: nibColor,
        roughness: 0.88,
        metalness: 0.0
      }),
      barrel: new THREE.MeshStandardMaterial({
        map: createBarrelTexture(labelText, barrelHex, "#FFFFFF"),
        roughness: 0.36,
        metalness: 0.08
      }),
      barrelInner: new THREE.MeshStandardMaterial({
        color: 0x0b0c0c,
        roughness: 0.8
      }),
      // Cartucho interior: color sólido igual al de la tapa (acabado mate de fibra)
      cartridgeSolid: new THREE.MeshStandardMaterial({
        color: inkColor,
        roughness: 0.68,
        metalness: 0.0
      })
    };

    const registerPart = (partId, group) => {
      group.userData.partId = partId;
      group.traverse((child) => {
        if (child.isMesh) {
          child.userData.partId = partId;
          this.clickableMeshes.push(child);
        }
      });
      this.partGroups[partId] = group;
      this.rootGroup.add(group);
    };

    // 1. CUERPO NEGRO (130 mm -> 13.0 unidades, y = -6.50 a +6.50; escala 1 mm = 0.1 u)
    const bodyGroup = new THREE.Group();
    const barrelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 13.0, 48, 1, true),
      this.materials.barrel
    );
    barrelMesh.rotation.y = Math.PI;
    const barrelInside = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, 12.98, 32, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x0d0e0e, side: THREE.BackSide, roughness: 0.9 })
    );
    const topRim = new THREE.Mesh(
      new THREE.RingGeometry(0.41, 0.46, 48),
      this.materials.barrelInner
    );
    topRim.rotation.x = -Math.PI / 2;
    topRim.position.y = 6.5;
    const botRim = new THREE.Mesh(
      new THREE.RingGeometry(0.41, 0.46, 48),
      this.materials.barrelInner
    );
    botRim.rotation.x = Math.PI / 2;
    botRim.position.y = -6.5;
    bodyGroup.add(barrelMesh, barrelInside, topRim, botRim);
    registerPart("body", bodyGroup);

    // 2. BOQUILLA (17 mm -> 1.70 unidades, parte plástica cónica escalonada)
    const nozzleGroup = new THREE.Group();
    const nozzlePts = [
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.45, 0.14),
      new THREE.Vector2(0.45, 0.36),
      new THREE.Vector2(0.32, 1.00),
      new THREE.Vector2(0.24, 1.04),
      new THREE.Vector2(0.20, 1.48),
      new THREE.Vector2(0.15, 1.54),
      new THREE.Vector2(0.15, 1.70),
      new THREE.Vector2(0.11, 1.70)
    ];
    const nozzleMesh = new THREE.Mesh(
      new THREE.LatheGeometry(nozzlePts, 40),
      this.materials.inkPlastic.clone()
    );
    nozzleGroup.add(nozzleMesh);
    registerPart("nozzle", nozzleGroup);

    // 3. PUNTA EN SÍ (17,2 mm -> 1.72 unidades, fibra extraíble con vástago interno)
    const nibGroup = new THREE.Group();
    const nibPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.095, 0.0),
      new THREE.Vector2(0.105, 1.05),
      new THREE.Vector2(0.095, 1.42),
      new THREE.Vector2(0.052, 1.66),
      new THREE.Vector2(0.0, 1.72)
    ];
    const nibMesh = new THREE.Mesh(
      new THREE.LatheGeometry(nibPts, 32),
      this.materials.nibFelt.clone()
    );
    nibGroup.add(nibMesh);
    registerPart("nib", nibGroup);

    // 4. TAPA OPACA BISELADA (35 mm -> 3.50 unidades, completamente lisa sin arito)
    const capGroup = new THREE.Group();
    const capMat = this.materials.inkPlastic.clone();
    const capShell = new THREE.Mesh(createEddingCapGeometry(0.54, 3.5), capMat);
    capShell.position.y = 1.75;
    const capHole = new THREE.Mesh(
      new THREE.CircleGeometry(0.47, 40),
      this.materials.barrelInner
    );
    capHole.rotation.x = Math.PI / 2;
    capHole.position.y = 0.01;
    capGroup.add(capShell, capHole);
    registerPart("cap", capGroup);

    // 5. CARTUCHO INTERIOR (110 mm -> 11.00 unidades, cilindro sólido del color de la tapa)
    const cartGroup = new THREE.Group();
    const cartCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 11.0, 40),
      this.materials.cartridgeSolid.clone()
    );
    cartGroup.add(cartCore);
    registerPart("cartridge", cartGroup);

    // 6. TAPA CONTRARIA (4 mm exterior + 4 mm interior = 8 mm -> 0.80 unidades)
    const endGroup = new THREE.Group();
    const endMat = this.materials.inkPlastic.clone();
    const endPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.43, 0.0),
      new THREE.Vector2(0.46, 0.04),
      new THREE.Vector2(0.46, 0.40),
      new THREE.Vector2(0.405, 0.40),
      new THREE.Vector2(0.405, 0.80),
      new THREE.Vector2(0.0, 0.80)
    ];
    const endMesh = new THREE.Mesh(new THREE.LatheGeometry(endPts, 40), endMat);
    endGroup.add(endMesh);
    registerPart("endcap", endGroup);

    this._applyPartPositions(this.explodeProgress);
    this._updateHighlights();
  }

  updateSection(sectionId, labelText) {
    this._lastSectionId = sectionId;
    this._lastLabelText = labelText;
    if (this.webglFailed) {
      this._mountFallback(sectionId, labelText);
      return;
    }
    const inkVar = `--ink-${sectionId}`;
    const inkHex = readCssVar(inkVar, "#0E7C6B");
    this.exploded = true;
    this._partAnim = null;
    this._cameraResetAnim = null;
    this.explodeProgress = this._reducedMotion ? 1 : 0;
    this.selectedPart = "cap";
    if (this.rootGroup) {
      this.rootGroup.rotation.set(OVERVIEW_MARKER.rotX, OVERVIEW_MARKER.rotY, OVERVIEW_MARKER.rotZ);
    }
    this._buildMarker(inkHex, labelText);
    this.resetCamera();
  }

  setActive(isActive) {
    this.active = Boolean(isActive);
    this._syncLoopState();
  }

  setExploded(isExploded) {
    this._partAnim = null;
    this._cameraResetAnim = null;
    this.exploded = Boolean(isExploded);
    if (this._reducedMotion && !this.webglFailed) {
      this.explodeProgress = this.exploded ? 1 : 0;
      this._applyPartPositions(this.explodeProgress);
    }
  }

  toggleExploded() {
    this.setExploded(!this.exploded);
    if (!this.webglFailed && this.rootGroup && this.controls) {
      if (this._reducedMotion) {
        this.resetCamera();
        this.rootGroup.rotation.set(OVERVIEW_MARKER.rotX, OVERVIEW_MARKER.rotY, OVERVIEW_MARKER.rotZ);
      } else {
        this._cameraResetAnim = {
          startTime: performance.now(),
          duration: 680,
          startCam: this.camera.position.clone(),
          endCam: new THREE.Vector3(...OVERVIEW_MARKER.camPos),
          startTarget: this.controls.target.clone(),
          endTarget: new THREE.Vector3(...OVERVIEW_MARKER.target),
          startRotX: this.rootGroup.rotation.x,
          endRotX: this.rootGroup.rotation.x + shortestAngleDelta(this.rootGroup.rotation.x, OVERVIEW_MARKER.rotX),
          startRotY: this.rootGroup.rotation.y,
          endRotY: this.rootGroup.rotation.y + shortestAngleDelta(this.rootGroup.rotation.y, OVERVIEW_MARKER.rotY),
          startRotZ: this.rootGroup.rotation.z,
          endRotZ: this.rootGroup.rotation.z + shortestAngleDelta(this.rootGroup.rotation.z, OVERVIEW_MARKER.rotZ)
        };
      }
    }
    return this.exploded;
  }

  _computePieceFocus(partId) {
    const choreo = PART_CHOREO[partId] || PART_CHOREO.cap;
    const basePos = {
      body: [-0.55, 0, choreo.zPop],
      nozzle: [-0.55, 7.50, choreo.zPop],
      nib: [-0.55, 10.10, choreo.zPop],
      cap: [-0.55, 12.70, choreo.zPop],
      cartridge: [1.55, 0, 0.12 + choreo.zPop],
      endcap: [-0.55, -8.40, choreo.zPop]
    }[partId] || [-0.55, 0, choreo.zPop];

    const worldCenter = new THREE.Vector3(
      basePos[0] + choreo.localCenter[0],
      basePos[1] + choreo.localCenter[1],
      basePos[2] + choreo.localCenter[2]
    );
    const euler = new THREE.Euler(choreo.rotX, choreo.rotY, choreo.rotZ, "XYZ");
    worldCenter.applyEuler(euler);

    const endTarget = worldCenter.clone().add(new THREE.Vector3(...choreo.targetOffset));
    const endCam = endTarget.clone().add(new THREE.Vector3(...choreo.camOffset));
    return { choreo, endTarget, endCam };
  }

  selectPart(partId, { animate = false } = {}) {
    if (!this.partGroups[partId]) return;
    this.selectedPart = partId;
    this.exploded = true;
    this._cameraResetAnim = null;
    const { choreo, endTarget, endCam } = this._computePieceFocus(partId);

    if (animate && !this._reducedMotion && !this.webglFailed && this.rootGroup) {
      const twoPi = Math.PI * 2;
      const curX = this.rootGroup.rotation.x;
      const curY = this.rootGroup.rotation.y;
      const curZ = this.rootGroup.rotation.z;
      this._partAnim = {
        startTime: performance.now(),
        duration: choreo.duration,
        implodeTo: choreo.implodeTo,
        implodeSplit: choreo.implodeSplit,
        overshootS: choreo.overshootS,
        startProgress: this.explodeProgress,
        startRotX: curX,
        targetRotX: curX + shortestAngleDelta(curX, choreo.rotX),
        startRotY: curY,
        targetRotY: curY + choreo.turns * twoPi + shortestAngleDelta(curY, choreo.rotY),
        startRotZ: curZ,
        targetRotZ: curZ + shortestAngleDelta(curZ, choreo.rotZ),
        startCam: this.camera.position.clone(),
        endCam,
        startTarget: this.controls.target.clone(),
        endTarget
      };
    } else if (!this.webglFailed) {
      this._partAnim = null;
      if (this._reducedMotion) {
        this.explodeProgress = 1;
        this._applyPartPositions(1);
        if (animate) {
          if (this.rootGroup) {
            this.rootGroup.rotation.set(choreo.rotX, choreo.rotY, choreo.rotZ);
          }
          if (this.controls) {
            this.camera.position.copy(endCam);
            this.controls.target.copy(endTarget);
            this.controls.update();
          }
        }
      }
    }

    this._updateHighlights();
  }

  zoomBy(factor) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const nextLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    offset.setLength(nextLen);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  resetCamera() {
    this.camera.position.set(...OVERVIEW_MARKER.camPos);
    this.controls.target.set(...OVERVIEW_MARKER.target);
    if (this.rootGroup) {
      this.rootGroup.rotation.set(OVERVIEW_MARKER.rotX, OVERVIEW_MARKER.rotY, OVERVIEW_MARKER.rotZ);
    }
    this.controls.update();
  }

  _applyPartPositions(p) {
    const ease = Math.max(0, p);
    const zFor = (id) => {
      if (id !== this.selectedPart) return 0;
      const choreo = PART_CHOREO[id];
      return choreo ? choreo.zPop * ease : 0;
    };

    // Cuerpo negro central (130 mm: -6.50 a +6.50)
    if (this.partGroups.body) {
      this.partGroups.body.position.set(-0.55 * ease, 0, zFor("body"));
    }
    // Boquilla (17 mm: montada +6.50 a +8.20; despiece +7.50 a +9.20)
    if (this.partGroups.nozzle) {
      this.partGroups.nozzle.position.set(-0.55 * ease, 6.50 + 1.00 * ease, zFor("nozzle"));
    }
    // Punta en sí (17,2 mm: montada +6.95 a +8.67; despiece +10.10 a +11.82)
    if (this.partGroups.nib) {
      this.partGroups.nib.position.set(-0.55 * ease, 6.95 + 3.15 * ease, zFor("nib"));
    }
    // Tapa opaca (35 mm: montada +5.45 a +8.95; despiece +12.70 a +16.20)
    if (this.partGroups.cap) {
      this.partGroups.cap.position.set(-0.55 * ease, 5.45 + 7.25 * ease, zFor("cap"));
    }
    // Cartucho interior (90 mm: -4.50 a +4.50, sale lateralmente)
    if (this.partGroups.cartridge) {
      this.partGroups.cartridge.position.set(1.55 * ease, 0, 0.12 * ease + zFor("cartridge"));
      this.partGroups.cartridge.visible = p > 0.03;
    }
    // Tapa contraria (4 mm ext + 4 mm int = 8 mm: montada -6.90 a -6.10; despiece -8.40 a -7.60)
    if (this.partGroups.endcap) {
      this.partGroups.endcap.position.set(-0.55 * ease, -6.90 - 1.50 * ease, zFor("endcap"));
    }
  }

  _updateHighlights() {
    Object.entries(this.partGroups).forEach(([partId, group]) => {
      const isSel = partId === this.selectedPart;
      const isHov = partId === this.hoveredPart;
      const targetScale = isSel ? 1.14 : isHov ? 1.04 : 0.97;
      group.scale.setScalar(targetScale);

      group.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (isSel) {
            child.material.emissive.setHex(0x2d3230);
            child.material.emissiveIntensity = 0.42;
          } else if (isHov) {
            child.material.emissive.setHex(0x1f2322);
            child.material.emissiveIntensity = 0.24;
          } else {
            child.material.emissive.setHex(0x000000);
            child.material.emissiveIntensity = 0;
          }
        }
      });
    });
  }

  _getHitPart(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
    const visibleHit = hits.find((h) => h.object.parent && h.object.parent.visible);
    return visibleHit ? visibleHit.object.userData.partId : null;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this._lastTapTime = 0;
    this._lastTapPos = { x: 0, y: 0 };

    this._onPointerDown = (e) => {
      if (e.isPrimary === false) return;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this._onPointerUp = (e) => {
      if (e.isPrimary === false) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) < 6) {
        const hit = this._getHitPart(e.clientX, e.clientY);
        if (hit) {
          const now = performance.now();
          const isDoubleTap =
            now - this._lastTapTime < 340 &&
            Math.hypot(e.clientX - this._lastTapPos.x, e.clientY - this._lastTapPos.y) < 28;

          if (isDoubleTap) {
            this._lastTapTime = 0;
            this.toggleExploded();
          } else {
            this._lastTapTime = now;
            this._lastTapPos = { x: e.clientX, y: e.clientY };
            this.selectPart(hit, { animate: true });
            this.onSelectPart(hit);
          }
        }
      }
    };

    this._onPointerMove = (e) => {
      const hit = this._getHitPart(e.clientX, e.clientY);
      if (hit !== this.hoveredPart) {
        this.hoveredPart = hit;
        dom.style.cursor = hit ? "pointer" : "grab";
        this._updateHighlights();
        this.onHoverPart(hit);
      }
    };

    this._onPointerLeave = () => {
      if (this.hoveredPart !== null) {
        this.hoveredPart = null;
        dom.style.cursor = "grab";
        this._updateHighlights();
        this.onHoverPart(null);
      }
    };

    dom.addEventListener("pointerdown", this._onPointerDown);
    dom.addEventListener("pointerup", this._onPointerUp);
    dom.addEventListener("pointermove", this._onPointerMove);
    dom.addEventListener("pointerleave", this._onPointerLeave);

    this._resizeObserver = new ResizeObserver(() => this.resize());
    this._resizeObserver.observe(this.container);
  }

  resize() {
    if (this.disposed || this.webglFailed || !this.renderer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w > 0 && h > 0) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }
  }

  _updateCallout() {
    if (!this.calloutSvg) return;
    const partId = this.hoveredPart || this.selectedPart;
    const group = partId ? this.partGroups[partId] : null;
    const label = partId ? this.partLabels[partId] : null;

    if (!group || !group.visible || !label) {
      this.calloutSvg.classList.remove("visible");
      return;
    }

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;

    const localAnchor = this.partAnchors[partId] || new THREE.Vector3();
    this._anchorVec.copy(localAnchor);
    group.localToWorld(this._anchorVec);
    this._anchorVec.project(this.camera);

    if (this._anchorVec.z < -1 || this._anchorVec.z > 1) {
      this.calloutSvg.classList.remove("visible");
      return;
    }

    const ax = (this._anchorVec.x * 0.5 + 0.5) * w;
    const ay = (-this._anchorVec.y * 0.5 + 0.5) * h;

    this.calloutText.textContent = label;
    const isNarrow = w < 380;
    const margin = 10;
    const arm1 = isNarrow ? 16 : 28;
    const arm2 = isNarrow ? 14 : 22;
    const pad = isNarrow ? 6 : 8;
    const rawTextW = this.calloutText.getComputedTextLength
      ? this.calloutText.getComputedTextLength()
      : 0;
    const textW = rawTextW > 0 ? rawTextW : label.length * (isNarrow ? 6.6 : 7.4);
    const needed = arm1 + arm2 + pad + textW;

    const choreo = PART_CHOREO[partId];
    let dir = choreo && choreo.calloutDir ? choreo.calloutDir : 1;
    const spaceRight = w - margin - ax;
    const spaceLeft = ax - margin;
    if (dir === 1 && spaceRight < needed && spaceLeft > spaceRight) dir = -1;
    if (dir === -1 && spaceLeft < needed && spaceRight > spaceLeft) dir = 1;

    const dy = ay < 58 ? 26 : -30;
    const elbowY = Math.max(20, Math.min(h - 20, ay + dy));

    let elbowX;
    let endX;
    let textX;
    let anchor;
    if (dir === 1) {
      anchor = "start";
      const maxEndX = w - margin - pad - textW;
      endX = Math.max(margin, Math.min(ax + arm1 + arm2, maxEndX));
      elbowX = Math.max(margin, Math.min(ax + arm1, endX));
      textX = Math.max(margin, Math.min(w - margin - textW, endX + pad));
    } else {
      anchor = "end";
      const minEndX = margin + pad + textW;
      endX = Math.min(w - margin, Math.max(ax - arm1 - arm2, minEndX));
      elbowX = Math.min(w - margin, Math.max(ax - arm1, endX));
      textX = Math.min(w - margin, Math.max(margin + textW, endX - pad));
    }

    this.calloutDot.setAttribute("cx", ax.toFixed(1));
    this.calloutDot.setAttribute("cy", ay.toFixed(1));
    this.calloutLine.setAttribute(
      "points",
      `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`
    );
    this.calloutText.setAttribute("x", textX.toFixed(1));
    this.calloutText.setAttribute("y", elbowY.toFixed(1));
    this.calloutText.setAttribute("text-anchor", anchor);
    this.calloutSvg.classList.add("visible");
  }

  _stopLoop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _syncLoopState() {
    if (this.disposed || this.webglFailed || !this.active || !this.pageVisible) {
      this._stopLoop();
      return;
    }
    if (this._rafId === null) {
      this._animate();
    }
  }

  _animate() {
    if (this.disposed || this.webglFailed || !this.active || !this.pageVisible) {
      this._rafId = null;
      return;
    }
    this._rafId = requestAnimationFrame(() => this._animate());

    if (this._partAnim) {
      const a = this._partAnim;
      const t = Math.min(1, (performance.now() - a.startTime) / a.duration);
      // Fase 1: recoger piezas según implodeSplit -> Fase 2: despiece elástico propio
      if (t < a.implodeSplit) {
        const u = t / a.implodeSplit;
        this.explodeProgress = a.startProgress + (a.implodeTo - a.startProgress) * easeInOutQuad(u);
      } else {
        const u = (t - a.implodeSplit) / (1 - a.implodeSplit);
        this.explodeProgress = a.implodeTo + (1 - a.implodeTo) * easeOutBack(u, a.overshootS);
      }
      const rotEase = easeInOutCubic(t);
      if (this.rootGroup) {
        this.rootGroup.rotation.x = a.startRotX + (a.targetRotX - a.startRotX) * rotEase;
        this.rootGroup.rotation.y = a.startRotY + (a.targetRotY - a.startRotY) * rotEase;
        this.rootGroup.rotation.z = a.startRotZ + (a.targetRotZ - a.startRotZ) * rotEase;
      }
      const camEase = easeOutCubic(t);
      this.camera.position.lerpVectors(a.startCam, a.endCam, camEase);
      this.controls.target.lerpVectors(a.startTarget, a.endTarget, camEase);
      this._applyPartPositions(this.explodeProgress);
      if (t >= 1) {
        this.explodeProgress = 1;
        this._applyPartPositions(1);
        this._partAnim = null;
      }
    } else if (this._cameraResetAnim) {
      const r = this._cameraResetAnim;
      const t = Math.min(1, (performance.now() - r.startTime) / r.duration);
      const e = easeOutCubic(t);
      this.camera.position.lerpVectors(r.startCam, r.endCam, e);
      this.controls.target.lerpVectors(r.startTarget, r.endTarget, e);
      if (this.rootGroup) {
        this.rootGroup.rotation.x = r.startRotX + (r.endRotX - r.startRotX) * e;
        this.rootGroup.rotation.y = r.startRotY + (r.endRotY - r.startRotY) * e;
        this.rootGroup.rotation.z = r.startRotZ + (r.endRotZ - r.startRotZ) * e;
      }
      const target = this.exploded ? 1 : 0;
      if (Math.abs(this.explodeProgress - target) > 0.001) {
        this.explodeProgress += (target - this.explodeProgress) * 0.1;
        this._applyPartPositions(this.explodeProgress);
      }
      if (t >= 1) {
        this._cameraResetAnim = null;
      }
    } else {
      const target = this.exploded ? 1 : 0;
      if (this._reducedMotion) {
        if (this.explodeProgress !== target) {
          this.explodeProgress = target;
          this._applyPartPositions(this.explodeProgress);
        }
      } else if (Math.abs(this.explodeProgress - target) > 0.001) {
        this.explodeProgress += (target - this.explodeProgress) * 0.09;
        this._applyPartPositions(this.explodeProgress);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this._updateCallout();
  }

  dispose() {
    this.disposed = true;
    this._stopLoop();
    document.removeEventListener("visibilitychange", this._onVisibilityChange);
    if (this._motionQuery && this._motionQuery.removeEventListener) {
      this._motionQuery.removeEventListener("change", this._onMotionChange);
    }
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this.renderer && this.renderer.domElement) {
      const dom = this.renderer.domElement;
      if (this._onPointerDown) dom.removeEventListener("pointerdown", this._onPointerDown);
      if (this._onPointerUp) dom.removeEventListener("pointerup", this._onPointerUp);
      if (this._onPointerMove) dom.removeEventListener("pointermove", this._onPointerMove);
      if (this._onPointerLeave) dom.removeEventListener("pointerleave", this._onPointerLeave);
      if (this._onContextLost) dom.removeEventListener("webglcontextlost", this._onContextLost);
    }
    this._disposeMarkerResources();
    if (this.controls) {
      if (this._onControlsStart) {
        this.controls.removeEventListener("start", this._onControlsStart);
      }
      this.controls.dispose();
    }
    if (this.renderer) this.renderer.dispose();
  }
}
