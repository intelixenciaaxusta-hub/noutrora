// Tenori_Nor — Cápsula bicapa de gelatina en 3D real (Three.js)
// 360° orbit, zoom, despiece suave en 4 piezas y raycasting para pinchar cada pieza.
// Piezas: cap (Mitad de color), pellets (Microgránulos), core (Núcleo de liberación), body (Mitad blanca).

import * as THREE from "./vendor/three.module.min.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

function readCssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function createShellTexture(bgHex, textHex, textStr, fontSpec) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Impresión limpia en ambas caras opuestas para leerse al girar 360°
  ctx.fillStyle = textHex;
  ctx.font = fontSpec;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(textStr, canvas.width * 0.25, canvas.height * 0.52);
  ctx.fillText(textStr, canvas.width * 0.75, canvas.height * 0.52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const OVERVIEW_CAPSULE = {
  camPos: [0.5, 0.6, 26.5],
  target: [0.15, 0.2, 0],
  rotX: 0,
  rotY: -0.25,
  rotZ: -0.07
};

// Coreografía única y súper zoom macro por cada pieza de la cápsula
const CAPSULE_CHOREO = {
  cap: {
    duration: 800,
    implodeTo: 0.0,
    implodeSplit: 0.30,
    overshootS: 1.55,
    turns: 1,
    rotX: 0.20,
    rotY: -1.35,
    rotZ: -0.10,
    zPop: 0.85,
    localCenter: [0, 1.95 * 1.12, 0],
    targetOffset: [0.65, -0.05, 0],
    camOffset: [1.6, 1.5, 9.8],
    calloutDir: 1,
    pelletsSpin: 0
  },
  pellets: {
    duration: 720,
    implodeTo: 0.0,
    implodeSplit: 0.25,
    overshootS: 2.35,
    turns: -1,
    rotX: 0.16,
    rotY: 0.42,
    rotZ: 0.12,
    zPop: 1.05,
    localCenter: [0, 0, 0],
    targetOffset: [0.85, 0.0, 0],
    camOffset: [1.2, 0.9, 6.8],
    calloutDir: 1,
    calloutArm1: 36,
    calloutArm2: 34,
    pelletsSpin: Math.PI * 1.4
  },
  core: {
    duration: 980,
    implodeTo: 0.06,
    implodeSplit: 0.36,
    overshootS: 1.25,
    turns: 0,
    rotX: -0.14,
    rotY: 0.38,
    rotZ: -0.14,
    zPop: 1.25,
    localCenter: [0, 0, 0],
    targetOffset: [0.60, 0.0, 0],
    camOffset: [1.9, 0.7, 7.6],
    calloutDir: 1,
    pelletsSpin: 0
  },
  body: {
    duration: 900,
    implodeTo: 0.08,
    implodeSplit: 0.38,
    overshootS: 1.45,
    turns: -1,
    rotX: -0.22,
    rotY: -1.35,
    rotZ: 0.11,
    zPop: 0.85,
    localCenter: [0, -2.0 * 1.12, 0],
    targetOffset: [1.80, 0.05, 0],
    camOffset: [-0.8, -1.5, 12.6],
    calloutDir: 1,
    calloutArm1: 42,
    calloutArm2: 86,
    pelletsSpin: 0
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

export class Capsule3DViewer {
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
    this._lastSectionId = "med-estimulantes";
    this._lastLabelText = "Estimulantes";
    this._lastTagText = "TDAH";

    this.partAnchors = {
      cap: new THREE.Vector3(0, 1.4, 0),
      pellets: new THREE.Vector3(0, 0, 0),
      core: new THREE.Vector3(0, 0, 0),
      body: new THREE.Vector3(0, -1.4, 0)
    };
    this.disposed = false;

    this._onVisibilityChange = () => {
      this.pageVisible = !document.hidden;
      this._syncLoopState();
    };
    document.addEventListener("visibilitychange", this._onVisibilityChange);

    try {
      this._initScene();
      this._buildCapsule("#A6265C", "TDAH");
      this._bindEvents();
      this._syncLoopState();
    } catch (_) {
      this._mountFallback(this._lastSectionId, this._lastLabelText, this._lastTagText);
    }
  }

  _mountFallback(sectionId = "med-estimulantes", labelText = "Estimulantes", tagText = "TDAH") {
    this.webglFailed = true;
    this._stopLoop();
    this._disposeCapsuleResources();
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
      window.TenoriCapsule && window.TenoriCapsule.renderShelfCapsule
        ? window.TenoriCapsule.renderShelfCapsule({ ink: sectionId, label: labelText, tag: tagText })
        : "";
    this.container.innerHTML = `
      <div class="marker3d-fallback" role="img" aria-label="Vista 2D de la cápsula ${labelText}">
        ${svg}
        <p class="marker3d-fallback-note">Vista 2D alternativa (WebGL no disponible)</p>
      </div>
    `;
  }

  _disposeCapsuleResources() {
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
    this.camera.position.set(0.5, 0.6, 26.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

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

    // Iluminación de estudio limpia para resaltar el brillo sutil de la gelatina
    const hemi = new THREE.HemisphereLight(0xffffff, 0xc8cdc9, 1.2);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(6, 11, 13);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xf6f8fa, 0.78);
    fill.position.set(-8, 4, 8);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 1.35);
    rim.position.set(-5, -4, -12);
    this.scene.add(rim);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 44.0;
    this.controls.target.set(...OVERVIEW_CAPSULE.target);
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
      this._mountFallback(this._lastSectionId, this._lastLabelText, this._lastTagText);
    };
    this.renderer.domElement.addEventListener("webglcontextlost", this._onContextLost);

    this.rootGroup = new THREE.Group();
    this.rootGroup.rotation.z = -0.07;
    this.rootGroup.rotation.y = -0.25;
    this.scene.add(this.rootGroup);
  }

  _buildCapsule(inkHex, tagText) {
    this._disposeCapsuleResources();

    const whiteHex = readCssVar("--capsule-white", "#F6F5F0");
    const printDarkHex = readCssVar("--capsule-print-dark", "#141615");
    const inkColor = new THREE.Color(inkHex);
    const tintSoft = inkColor.clone().lerp(new THREE.Color(0xffffff), 0.38);

    const capTex = createShellTexture(
      inkHex,
      "#FFFFFF",
      "Tenori_Nor",
      '800 58px "Plus Jakarta Sans", "Segoe UI", sans-serif'
    );
    const bodyTex = createShellTexture(
      whiteHex,
      printDarkHex,
      tagText,
      '700 56px "Atkinson Hyperlegible", "Segoe UI", sans-serif'
    );

    this.materials = {
      capShell: new THREE.MeshStandardMaterial({
        map: capTex,
        roughness: 0.16,
        metalness: 0.06
      }),
      capDome: new THREE.MeshStandardMaterial({
        color: inkColor,
        roughness: 0.16,
        metalness: 0.06
      }),
      capInner: new THREE.MeshStandardMaterial({
        color: inkColor.clone().multiplyScalar(0.55),
        side: THREE.BackSide,
        roughness: 0.65
      }),
      bodyShell: new THREE.MeshStandardMaterial({
        map: bodyTex,
        roughness: 0.18,
        metalness: 0.04
      }),
      bodyDome: new THREE.MeshStandardMaterial({
        color: new THREE.Color(whiteHex),
        roughness: 0.18,
        metalness: 0.04
      }),
      bodyInner: new THREE.MeshStandardMaterial({
        color: 0xd8d6ce,
        side: THREE.BackSide,
        roughness: 0.72
      }),
      pellet: new THREE.MeshStandardMaterial({
        color: new THREE.Color(whiteHex),
        roughness: 0.42,
        metalness: 0.02
      }),
      pelletTint: new THREE.MeshStandardMaterial({
        color: tintSoft,
        roughness: 0.42,
        metalness: 0.02
      }),
      core: new THREE.MeshStandardMaterial({
        color: tintSoft,
        roughness: 0.55,
        metalness: 0.02,
        transparent: true,
        opacity: 0.88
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

    // 1. MITAD SUPERIOR DE COLOR (tapa externa bicapa)
    const capGroup = new THREE.Group();
    const capR = 1.62;
    const capCylH = 2.8;
    const capCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(capR, capR, capCylH, 56, 1, true),
      this.materials.capShell
    );
    capCyl.position.y = capCylH / 2;
    const capCylIn = new THREE.Mesh(
      new THREE.CylinderGeometry(capR - 0.1, capR - 0.1, capCylH, 40, 1, true),
      this.materials.capInner
    );
    capCylIn.position.y = capCylH / 2;
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(capR, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2),
      this.materials.capDome
    );
    capDome.position.y = capCylH;
    const capRim = new THREE.Mesh(
      new THREE.RingGeometry(capR - 0.1, capR, 56),
      this.materials.capDome
    );
    capRim.rotation.x = Math.PI / 2;
    capGroup.add(capCyl, capCylIn, capDome, capRim);
    registerPart("cap", capGroup);

    // 2. MICROGRÁNULOS (liberación controlada interior)
    const pelletsGroup = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(0.24, 18, 14);
    const coords = [
      [0.0, 0.95, 0.0],
      [-0.52, 0.65, 0.35],
      [0.52, 0.58, -0.32],
      [-0.36, 0.28, -0.52],
      [0.44, 0.24, 0.45],
      [0.04, -0.02, 0.08],
      [-0.58, -0.22, -0.14],
      [0.54, -0.3, 0.18],
      [-0.26, -0.58, 0.48],
      [0.32, -0.62, -0.44],
      [0.0, -0.95, -0.06],
      [-0.18, 0.72, -0.42],
      [0.24, -0.18, -0.58],
      [-0.14, 0.14, 0.6]
    ];
    coords.forEach(([x, y, z], idx) => {
      const mat = idx % 3 === 0 ? this.materials.pelletTint.clone() : this.materials.pellet.clone();
      const m = new THREE.Mesh(sphereGeo, mat);
      m.position.set(x, y, z);
      pelletsGroup.add(m);
    });
    registerPart("pellets", pelletsGroup);

    // 3. NÚCLEO DE LIBERACIÓN (cápsula interna lateral, análogo al cartucho)
    const coreGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.72, 2.2, 16, 32),
      this.materials.core.clone()
    );
    coreGroup.add(coreMesh);
    registerPart("core", coreGroup);

    // 4. MITAD INFERIOR BLANCA (cuerpo interno que encaja en la tapa)
    const bodyGroup = new THREE.Group();
    const bodyR = 1.5;
    const bodyCylH = 3.0;
    const bodyCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(bodyR, bodyR, bodyCylH, 56, 1, true),
      this.materials.bodyShell
    );
    bodyCyl.position.y = -bodyCylH / 2;
    const bodyCylIn = new THREE.Mesh(
      new THREE.CylinderGeometry(bodyR - 0.1, bodyR - 0.1, bodyCylH, 40, 1, true),
      this.materials.bodyInner
    );
    bodyCylIn.position.y = -bodyCylH / 2;
    const bodyDome = new THREE.Mesh(
      new THREE.SphereGeometry(bodyR, 56, 28, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      this.materials.bodyDome
    );
    bodyDome.position.y = -bodyCylH;
    const bodyRim = new THREE.Mesh(
      new THREE.RingGeometry(bodyR - 0.1, bodyR, 56),
      this.materials.bodyDome
    );
    bodyRim.rotation.x = -Math.PI / 2;
    bodyGroup.add(bodyCyl, bodyCylIn, bodyDome, bodyRim);
    registerPart("body", bodyGroup);

    this._applyPartPositions(this.explodeProgress);
    this._updateHighlights();
  }

  updateSection(sectionId, labelText, tagText = "TDAH") {
    this._lastSectionId = sectionId;
    this._lastLabelText = labelText;
    this._lastTagText = tagText;
    if (this.webglFailed) {
      this._mountFallback(sectionId, labelText, tagText);
      return;
    }
    const inkVar = `--ink-${sectionId}`;
    const inkHex = readCssVar(inkVar, "#A6265C");
    this.exploded = true;
    this._partAnim = null;
    this._cameraResetAnim = null;
    this.explodeProgress = this._reducedMotion ? 1 : 0;
    this.selectedPart = "cap";
    if (this.rootGroup) {
      this.rootGroup.rotation.set(OVERVIEW_CAPSULE.rotX, OVERVIEW_CAPSULE.rotY, OVERVIEW_CAPSULE.rotZ);
    }
    this._buildCapsule(inkHex, tagText);
    if (this.partGroups.pellets) {
      this.partGroups.pellets.rotation.y = 0;
    }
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
        this.rootGroup.rotation.set(OVERVIEW_CAPSULE.rotX, OVERVIEW_CAPSULE.rotY, OVERVIEW_CAPSULE.rotZ);
      } else {
        this._cameraResetAnim = {
          startTime: performance.now(),
          duration: 680,
          startCam: this.camera.position.clone(),
          endCam: new THREE.Vector3(...OVERVIEW_CAPSULE.camPos),
          startTarget: this.controls.target.clone(),
          endTarget: new THREE.Vector3(...OVERVIEW_CAPSULE.target),
          startRotX: this.rootGroup.rotation.x,
          endRotX: this.rootGroup.rotation.x + shortestAngleDelta(this.rootGroup.rotation.x, OVERVIEW_CAPSULE.rotX),
          startRotY: this.rootGroup.rotation.y,
          endRotY: this.rootGroup.rotation.y + shortestAngleDelta(this.rootGroup.rotation.y, OVERVIEW_CAPSULE.rotY),
          startRotZ: this.rootGroup.rotation.z,
          endRotZ: this.rootGroup.rotation.z + shortestAngleDelta(this.rootGroup.rotation.z, OVERVIEW_CAPSULE.rotZ)
        };
      }
    }
    return this.exploded;
  }

  _computePieceFocus(partId) {
    const choreo = CAPSULE_CHOREO[partId] || CAPSULE_CHOREO.cap;
    const basePos = {
      cap: [-0.6, 2.20, choreo.zPop],
      pellets: [-0.6, 0, choreo.zPop],
      core: [2.35, 0, 0.15 + choreo.zPop],
      body: [-0.6, -2.20, choreo.zPop]
    }[partId] || [-0.6, 0, choreo.zPop];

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
      const pelletsStartY = this.partGroups.pellets ? this.partGroups.pellets.rotation.y : 0;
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
        pelletsStartY,
        pelletsSpin: choreo.pelletsSpin || 0,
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

  resetCamera() {
    this.camera.position.set(...OVERVIEW_CAPSULE.camPos);
    this.controls.target.set(...OVERVIEW_CAPSULE.target);
    if (this.rootGroup) {
      this.rootGroup.rotation.set(OVERVIEW_CAPSULE.rotX, OVERVIEW_CAPSULE.rotY, OVERVIEW_CAPSULE.rotZ);
    }
    this.controls.update();
  }

  _applyPartPositions(p) {
    const ease = Math.max(0, p);
    const zFor = (id) => {
      if (id !== this.selectedPart) return 0;
      const choreo = CAPSULE_CHOREO[id];
      return choreo ? choreo.zPop * ease : 0;
    };

    // Montada: body encaja dentro de cap; despiece: se abren arriba y abajo
    if (this.partGroups.cap) {
      this.partGroups.cap.position.set(-0.6 * ease, -0.15 + 2.35 * ease, zFor("cap"));
    }
    if (this.partGroups.body) {
      this.partGroups.body.position.set(-0.6 * ease, 0.2 - 2.4 * ease, zFor("body"));
    }
    if (this.partGroups.pellets) {
      this.partGroups.pellets.position.set(-0.6 * ease, 0.0, zFor("pellets"));
      this.partGroups.pellets.visible = p > 0.04;
      const s = 0.6 + 0.4 * ease;
      this.partGroups.pellets.scale.setScalar(s);
    }
    if (this.partGroups.core) {
      this.partGroups.core.position.set(2.35 * ease, 0.0, 0.15 * ease + zFor("core"));
      this.partGroups.core.visible = p > 0.04;
    }
  }

  _updateHighlights() {
    Object.entries(this.partGroups).forEach(([partId, group]) => {
      const isSel = partId === this.selectedPart;
      const isHov = partId === this.hoveredPart;
      if (partId !== "pellets") {
        const targetScale = isSel ? 1.12 : isHov ? 1.04 : 0.97;
        group.scale.setScalar(targetScale);
      }

      group.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (isSel) {
            child.material.emissive.setHex(0x2d2d2d);
            child.material.emissiveIntensity = 0.4;
          } else if (isHov) {
            child.material.emissive.setHex(0x1f1f1f);
            child.material.emissiveIntensity = 0.22;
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
    const choreo = CAPSULE_CHOREO[partId];
    const isNarrow = w < 380;
    const margin = 10;
    const arm1 = isNarrow ? 16 : (choreo && choreo.calloutArm1 ? choreo.calloutArm1 : 28);
    const arm2 = isNarrow ? 14 : (choreo && choreo.calloutArm2 ? choreo.calloutArm2 : 22);
    const pad = isNarrow ? 6 : 8;
    const rawTextW = this.calloutText.getComputedTextLength
      ? this.calloutText.getComputedTextLength()
      : 0;
    const textW = rawTextW > 0 ? rawTextW : label.length * (isNarrow ? 6.6 : 7.4);
    const needed = arm1 + arm2 + pad + textW;

    let dir = choreo && choreo.calloutDir ? choreo.calloutDir : 1;
    const spaceRight = w - margin - ax;
    const spaceLeft = ax - margin;
    if (dir === 1 && spaceRight < needed && spaceLeft > spaceRight) dir = -1;
    if (dir === -1 && spaceLeft < needed && spaceRight > spaceLeft) dir = 1;

    const dy = ay < 58 ? 26 : -30;
    const isNarrowWhiteBody = isNarrow && partId === "body";
    const elbowY = isNarrowWhiteBody
      ? Math.max(20, h - 22)
      : Math.max(20, Math.min(h - 20, ay + dy));

    let elbowX;
    let endX;
    let textX;
    let textY = elbowY;
    let lineEndY = elbowY;
    let anchor;
    if (isNarrowWhiteBody) {
      anchor = "middle";
      elbowX = Math.max(margin, Math.min(w - margin, ax));
      endX = elbowX;
      textX = w * 0.5;
      textY = Math.max(20, h - 18);
      lineEndY = Math.max(ay, textY - 16);
    } else if (dir === 1) {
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
      isNarrowWhiteBody
        ? `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${lineEndY.toFixed(1)}`
        : `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`
    );
    this.calloutText.setAttribute("x", textX.toFixed(1));
    this.calloutText.setAttribute("y", textY.toFixed(1));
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
      if (this.partGroups.pellets && a.pelletsSpin) {
        this.partGroups.pellets.rotation.y = a.pelletsStartY + a.pelletsSpin * easeOutCubic(t);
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
    this._disposeCapsuleResources();
    if (this.controls) {
      if (this._onControlsStart) {
        this.controls.removeEventListener("start", this._onControlsStart);
      }
      this.controls.dispose();
    }
    if (this.renderer) this.renderer.dispose();
  }
}
