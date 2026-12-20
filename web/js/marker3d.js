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

export class Marker3DViewer {
  constructor(container, { onSelectPart, onHoverPart, partLabels } = {}) {
    this.container = container;
    this.onSelectPart = onSelectPart || (() => {});
    this.onHoverPart = onHoverPart || (() => {});
    this.partLabels = partLabels || {};

    this.exploded = true;
    this.explodeProgress = 0;
    this.selectedPart = "cap";
    this.hoveredPart = null;
    this.partGroups = {};
    this.clickableMeshes = [];
    this.partAnchors = {
      cap: new THREE.Vector3(0, 1.75, 0),
      nib: new THREE.Vector3(0, 0.95, 0),
      nozzle: new THREE.Vector3(0, 0.85, 0),
      body: new THREE.Vector3(0, 0.0, 0),
      cartridge: new THREE.Vector3(0, 0.0, 0),
      endcap: new THREE.Vector3(0, 0.35, 0)
    };
    this.disposed = false;

    this._initScene();
    this._buildMarker("#0E7C6B", "TEA");
    this._bindEvents();
    this._animate();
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
    this.controls.minDistance = 8.0;
    this.controls.maxDistance = 64.0;
    this.controls.target.set(0.25, 3.9, 0);
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.rootGroup = new THREE.Group();
    this.rootGroup.rotation.z = -0.05;
    this.rootGroup.rotation.y = -0.32;
    this.scene.add(this.rootGroup);
  }

  _buildMarker(inkHex, labelText) {
    while (this.rootGroup.children.length > 0) {
      this.rootGroup.remove(this.rootGroup.children[0]);
    }
    this.partGroups = {};
    this.clickableMeshes = [];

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

    // 5. CARTUCHO INTERIOR (90 mm -> 9.00 unidades, cilindro sólido del color de la tapa)
    const cartGroup = new THREE.Group();
    const cartCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 9.0, 40),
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
    const inkVar = `--ink-${sectionId}`;
    const inkHex = readCssVar(inkVar, "#0E7C6B");
    this.explodeProgress = 0;
    this.exploded = true;
    this.selectedPart = "cap";
    this._buildMarker(inkHex, labelText);
    this.resetCamera();
  }

  setExploded(isExploded) {
    this.exploded = Boolean(isExploded);
  }

  toggleExploded() {
    this.exploded = !this.exploded;
    return this.exploded;
  }

  selectPart(partId) {
    if (!this.partGroups[partId]) return;
    this.selectedPart = partId;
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
    this.camera.position.set(0.6, 3.9, 46.5);
    this.controls.target.set(0.25, 3.9, 0);
    this.controls.update();
  }

  _applyPartPositions(p) {
    const ease = 1 - Math.pow(1 - p, 3);

    // Cuerpo negro central (130 mm: -6.50 a +6.50)
    if (this.partGroups.body) {
      this.partGroups.body.position.set(-0.55 * ease, 0, 0);
    }
    // Boquilla (17 mm: montada +6.50 a +8.20; despiece +7.50 a +9.20)
    if (this.partGroups.nozzle) {
      this.partGroups.nozzle.position.set(-0.55 * ease, 6.50 + 1.00 * ease, 0);
    }
    // Punta en sí (17,2 mm: montada +6.95 a +8.67; despiece +10.10 a +11.82)
    if (this.partGroups.nib) {
      this.partGroups.nib.position.set(-0.55 * ease, 6.95 + 3.15 * ease, 0);
    }
    // Tapa opaca (35 mm: montada +5.45 a +8.95; despiece +12.70 a +16.20)
    if (this.partGroups.cap) {
      this.partGroups.cap.position.set(-0.55 * ease, 5.45 + 7.25 * ease, 0);
    }
    // Cartucho interior (90 mm: -4.50 a +4.50, sale lateralmente)
    if (this.partGroups.cartridge) {
      this.partGroups.cartridge.position.set(1.55 * ease, 0, 0.12 * ease);
      this.partGroups.cartridge.visible = p > 0.03;
    }
    // Tapa contraria (4 mm ext + 4 mm int = 8 mm: montada -6.90 a -6.10; despiece -8.40 a -7.60)
    if (this.partGroups.endcap) {
      this.partGroups.endcap.position.set(-0.55 * ease, -6.90 - 1.50 * ease, 0);
    }
  }

  _updateHighlights() {
    Object.entries(this.partGroups).forEach(([partId, group]) => {
      const isSel = partId === this.selectedPart;
      const isHov = partId === this.hoveredPart;
      const targetScale = isSel ? 1.07 : isHov ? 1.035 : 1.0;
      group.scale.setScalar(targetScale);

      group.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (isSel) {
            child.material.emissive.setHex(0x222624);
            child.material.emissiveIntensity = 0.35;
          } else if (isHov) {
            child.material.emissive.setHex(0x1a1d1c);
            child.material.emissiveIntensity = 0.2;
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
            this.selectPart(hit);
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
    if (this.disposed) return;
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
    const partId = this.hoveredPart;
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

    const ax = (this._anchorVec.x * 0.5 + 0.5) * w;
    const ay = (-this._anchorVec.y * 0.5 + 0.5) * h;

    // Dirección preferida estilo SketchUp (izquierda por defecto, derecha para el cartucho lateral)
    let dir = partId === "cartridge" ? 1 : -1;
    if (dir === -1 && ax < 185 && w - ax > ax) dir = 1;
    if (dir === 1 && w - ax < 185 && ax > w - ax) dir = -1;

    const dy = ay < 58 ? 26 : -34;
    const elbowX = ax + 28 * dir;
    const elbowY = Math.max(20, Math.min(h - 20, ay + dy));
    const endX = elbowX + 22 * dir;
    const textX = endX + 8 * dir;

    this.calloutDot.setAttribute("cx", ax.toFixed(1));
    this.calloutDot.setAttribute("cy", ay.toFixed(1));
    this.calloutLine.setAttribute(
      "points",
      `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`
    );
    this.calloutText.setAttribute("x", textX.toFixed(1));
    this.calloutText.setAttribute("y", elbowY.toFixed(1));
    this.calloutText.setAttribute("text-anchor", dir < 0 ? "end" : "start");
    this.calloutText.textContent = label;
    this.calloutSvg.classList.add("visible");
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const target = this.exploded ? 1 : 0;
    if (Math.abs(this.explodeProgress - target) > 0.001) {
      this.explodeProgress += (target - this.explodeProgress) * 0.09;
      this._applyPartPositions(this.explodeProgress);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this._updateCallout();
  }

  dispose() {
    this.disposed = true;
    if (this._resizeObserver) this._resizeObserver.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
