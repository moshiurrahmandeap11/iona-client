import * as THREE from "three";
import type { BanglePreset, FinishMode } from "./atelier-looks";

function createBangleEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#F7EFE2");

  const addPanel = (
    color: string,
    intensity: number,
    size: [number, number],
    pos: [number, number, number],
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };

  addPanel("#FFF9EE", 2.0, [12, 8], [0, 7, 2]);
  addPanel("#FFFFFF", 4.6, [1.5, 9], [6, 4, 6]);
  addPanel("#FFEFC9", 3.4, [1.6, 8], [-6, 2, 6]);
  addPanel("#FFFFFF", 4.0, [1.2, 7], [2, 2.5, -6]);
  addPanel("#DCC396", 1.1, [16, 16], [0, -5, 0]);

  const rt = pmrem.fromScene(envScene, 0.03);
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

/**
 * Generates an ornate antique gold + white-diamond filigree band texture matching
 * Iona's real Navbar emblem (`bangle-flat.png` & `bangle-standing.png`).
 */
function createFiligreeMaps(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 256;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const c = cCanvas.getContext("2d")!;

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const b = bCanvas.getContext("2d")!;

  const rCanvas = document.createElement("canvas");
  rCanvas.width = w;
  rCanvas.height = h;
  const r = rCanvas.getContext("2d")!;

  // Base dark warm recessed cavity so raised gold filigree pops with real jewelry depth!
  c.fillStyle = "#8C6320";
  c.fillRect(0, 0, w, h);
  b.fillStyle = "#181818";
  b.fillRect(0, 0, w, h);
  r.fillStyle = "#A0A0A0";
  r.fillRect(0, 0, w, h);

  // Top & bottom solid antique gold beaded border rails
  const railGrad = c.createLinearGradient(0, 0, 0, h);
  railGrad.addColorStop(0, "#E7C269");
  railGrad.addColorStop(0.5, "#CFA042");
  railGrad.addColorStop(1, "#E7C269");

  c.fillStyle = railGrad;
  c.fillRect(0, 0, w, 34);
  c.fillRect(0, h - 34, w, 34);
  b.fillStyle = "#DCDCDC";
  b.fillRect(0, 0, w, 34);
  b.fillRect(0, h - 34, w, 34);
  r.fillStyle = "#3A3A3A";
  r.fillRect(0, 0, w, 34);
  r.fillRect(0, h - 34, w, 34);

  // Delicate rava micro-beads along both rims
  for (let x = 8; x < w; x += 16) {
    for (const ry of [28, h - 28]) {
      c.fillStyle = "#F3D68A";
      c.beginPath();
      c.arc(x, ry, 5, 0, Math.PI * 2);
      c.fill();
      b.fillStyle = "#FFFFFF";
      b.beginPath();
      b.arc(x, ry, 5, 0, Math.PI * 2);
      b.fill();
    }
  }

  // Ornate pierced scrollwork & white pavé diamond leaf motifs (matching real logo!)
  const motifs = 8;
  const step = w / motifs;
  for (let i = 0; i < motifs; i++) {
    const cx = i * step + step * 0.5;
    const cy = h * 0.5;

    // Gold scrollwork curves
    c.strokeStyle = "#E0B454";
    c.lineWidth = 10;
    b.strokeStyle = "#CCCCCC";
    b.lineWidth = 10;
    r.strokeStyle = "#383838";
    r.lineWidth = 10;

    for (const target of [c, b, r]) {
      target.beginPath();
      target.moveTo(cx - step * 0.48, cy - 60);
      target.bezierCurveTo(cx - step * 0.2, cy - 10, cx - step * 0.2, cy + 50, cx, cy + 72);
      target.bezierCurveTo(cx + step * 0.2, cy + 50, cx + step * 0.2, cy - 10, cx + step * 0.48, cy - 60);
      target.stroke();

      target.beginPath();
      target.moveTo(cx - step * 0.48, cy + 60);
      target.bezierCurveTo(cx - step * 0.2, cy + 10, cx - step * 0.2, cy - 50, cx, cy - 72);
      target.bezierCurveTo(cx + step * 0.2, cy - 50, cx + step * 0.2, cy + 10, cx + step * 0.48, cy + 60);
      target.stroke();
    }

    // Gold floral medallion frame
    c.fillStyle = "#E5BC5E";
    c.beginPath();
    c.arc(cx, cy, 46, 0, Math.PI * 2);
    c.fill();
    b.fillStyle = "#E2E2E2";
    b.beginPath();
    b.arc(cx, cy, 46, 0, Math.PI * 2);
    b.fill();

    // Inner dark recessed ring behind white pavé diamonds
    c.fillStyle = "#9C7328";
    c.beginPath();
    c.arc(cx, cy, 35, 0, Math.PI * 2);
    c.fill();

    // White diamond leaf cluster (signature silver-white shimmer on Iona logo!)
    for (let p = 0; p < 4; p++) {
      const ang = (p * Math.PI) / 2;
      const px = cx + Math.cos(ang) * 20;
      const py = cy + Math.sin(ang) * 20;
      c.save();
      c.translate(px, py);
      c.rotate(ang);
      c.fillStyle = "#F5F7FA";
      c.beginPath();
      c.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      b.save();
      b.translate(px, py);
      b.rotate(ang);
      b.fillStyle = "#FFFFFF";
      b.beginPath();
      b.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      b.fill();
      b.restore();

      r.save();
      r.translate(px, py);
      r.rotate(ang);
      r.fillStyle = "#0F0F0F"; // Mirror-glossy diamond!
      r.beginPath();
      r.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      r.fill();
      r.restore();
    }

    // Center brilliant diamond dot
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(cx, cy, 10, 0, Math.PI * 2);
    c.fill();
    r.fillStyle = "#080808";
    r.beginPath();
    r.arc(cx, cy, 10, 0, Math.PI * 2);
    r.fill();
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { colorMap, bumpMap, roughnessMap };
}

/**
 * Builds one ornate 3D filigree gold & diamond logo bangle matching Iona's real Navbar logo:
 * - Chamfered solid inner gold band
 * - Wide sculpted outer filigree band with raised gold scrolls & white pavé diamond clusters
 * - Twin raised gold rim rails + delicate physical white diamond leaf studs around the circumference
 */
function createOrnateLogoBangle(
  filigreeMat: THREE.MeshPhysicalMaterial,
  goldRimMat: THREE.MeshPhysicalMaterial,
  diamondMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const innerR = 0.405;
  const outerR = 0.478;
  const bandH = 0.145;
  const hh = bandH * 0.5;

  // 1. Main sculpted filigree bangle body (wide ornate cuff matching bangle-flat.png!)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -hh),
    new THREE.Vector2(outerR - 0.012, -hh),
    new THREE.Vector2(outerR, -hh * 0.65),
    new THREE.Vector2(outerR, hh * 0.65),
    new THREE.Vector2(outerR - 0.012, hh),
    new THREE.Vector2(innerR, hh),
    new THREE.Vector2(innerR, -hh),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 96);
  bodyGeo.computeVertexNormals();
  group.add(new THREE.Mesh(bodyGeo, filigreeMat));

  // 2. Twin gleaming solid antique gold outer border rim rings
  for (const sy of [-hh * 0.90, hh * 0.90]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(outerR - 0.004, 0.012, 16, 96), goldRimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = sy;
    group.add(rim);
  }

  // 3. Real 3D white pavé diamond cluster studs catching live specular sparkle
  const studGeo = new THREE.OctahedronGeometry(0.019, 0);
  const studCount = 16;
  for (let i = 0; i < studCount; i++) {
    const a = (i / studCount) * Math.PI * 2;
    const s = new THREE.Mesh(studGeo, diamondMat);
    s.position.set(Math.cos(a) * (outerR + 0.006), i % 2 === 0 ? 0.0 : hh * 0.16 * (i % 4 === 1 ? 1 : -1), Math.sin(a) * (outerR + 0.006));
    s.rotation.set(0, -a, Math.PI * 0.25);
    s.scale.set(0.75, 1.15, 0.65);
    group.add(s);
  }

  return group;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Exact 3-Act Real 3D Scroll Flight Engine using IONA's ACTUAL Navbar Logo bangles in 3D:
 *   Act 0 (Hero top): Resting right beside the hero glass bangle stack as real 3D gold filigree pair!
 *   Act 1 (Hero -> "Shop by Category"): Lifts off, tumbles in 3D, lands cleanly left of "Shop by Category".
 *   Act 2 (Mid-page): Expands into a soft, rotating 3D gold watermark behind cards & text.
 *   Act 3 (Footer): Swoops forward, shrinks to exact size-11, settles in exact flat+standing Navbar logo pose
 *                   right over `#iona-footer-logo-slot` (zero double logo, 100% matching Navbar logo!).
 */
export class BangleScrollScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envTexture: THREE.Texture;
  private readonly maps: ReturnType<typeof createFiligreeMaps>;

  private readonly pairGroup = new THREE.Group();
  private readonly flatBangle: THREE.Group;
  private readonly standingBangle: THREE.Group;
  private readonly filigreeMat: THREE.MeshPhysicalMaterial;
  private readonly goldRimMat: THREE.MeshPhysicalMaterial;
  private readonly diamondMat: THREE.MeshPhysicalMaterial;

  private onDetachChange?: (detached: boolean) => void;

  private width = 1280;
  private height = 720;
  private camDist = 10;
  private worldPerPx = 1;
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private disposed = false;
  private detachedState = false;

  private targetScroll = 0;
  private smoothScroll = 0;
  private targetZLayer: "front" | "back" = "front";

  constructor(
    container: HTMLElement,
    _initialPreset: BanglePreset,
    _initialFinish: FinishMode,
    onDetachChange?: (detached: boolean) => void,
  ) {
    this.container = container;
    this.onDetachChange = onDetachChange;

    this.width = Math.max(window.innerWidth, 320);
    this.height = Math.max(window.innerHeight, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.width < 768 ? 1.3 : 1.75));
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTexture = createBangleEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(30, this.width / this.height, 0.1, 100);
    this.updateCameraMetrics();

    this.scene.add(new THREE.HemisphereLight("#FFFBF0", "#D6B987", 1.25));
    const key = new THREE.DirectionalLight("#FFF6E5", 2.4);
    key.position.set(5, 7, 8);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#F0CA72", 1.8);
    rim.position.set(-4, 3, -6);
    this.scene.add(rim);

    // Ornate gold & white-diamond filigree materials matching the real Navbar logo!
    this.maps = createFiligreeMaps();
    this.filigreeMat = new THREE.MeshPhysicalMaterial({
      map: this.maps.colorMap,
      bumpMap: this.maps.bumpMap,
      bumpScale: 0.018,
      roughnessMap: this.maps.roughnessMap,
      roughness: 0.34,
      metalness: 0.88,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 1.0,
      envMapIntensity: 1.35,
    });
    this.goldRimMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#DFB252"),
      roughness: 0.18,
      metalness: 0.96,
      clearcoat: 0.65,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 1.0,
      envMapIntensity: 1.4,
    });
    this.diamondMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F8FAFC"),
      roughness: 0.04,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 2.1,
      transparent: true,
      opacity: 1.0,
      envMapIntensity: 1.8,
    });

    this.flatBangle = createOrnateLogoBangle(this.filigreeMat, this.goldRimMat, this.diamondMat);
    this.standingBangle = createOrnateLogoBangle(this.filigreeMat, this.goldRimMat, this.diamondMat);

    // Exact iconic Iona Navbar Logo silhouette:
    // Flat horizontal gold filigree bangle cradling the upright standing filigree bangle!
    this.flatBangle.position.set(0.0, -0.22, 0.06);
    this.flatBangle.rotation.set(0.36, 0.0, 0.0);
    this.flatBangle.scale.setScalar(0.96);

    this.standingBangle.position.set(0.02, 0.14, -0.05);
    this.standingBangle.rotation.set(0.10, 1.04, Math.PI * 0.5 - 0.12);
    this.standingBangle.scale.setScalar(0.84);

    this.pairGroup.add(this.flatBangle, this.standingBangle);
    this.scene.add(this.pairGroup);

    this.targetScroll = window.scrollY;
    this.smoothScroll = window.scrollY;

    window.addEventListener("scroll", this.handleScroll, { passive: true });
    window.addEventListener("resize", this.handleResize, { passive: true });

    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  private updateCameraMetrics(): void {
    this.camera.aspect = this.width / this.height;
    this.camera.position.set(0, 0, this.camDist);
    this.camera.updateProjectionMatrix();
    const visibleH = 2 * this.camDist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    this.worldPerPx = visibleH / this.height;
  }

  private pxToWorld(cx: number, cy: number): THREE.Vector2 {
    return new THREE.Vector2(
      (cx - this.width * 0.5) * this.worldPerPx,
      (this.height * 0.5 - cy) * this.worldPerPx,
    );
  }

  private handleScroll = (): void => {
    this.targetScroll = window.scrollY;
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    this.width = Math.max(window.innerWidth, 320);
    this.height = Math.max(window.innerHeight, 320);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.width < 768 ? 1.3 : 1.75));
    this.renderer.setSize(this.width, this.height);
    this.updateCameraMetrics();
  };

  public updateAppearance(_preset: BanglePreset, _finish: FinishMode): void {
    // Keep the flying emblem strictly true to Iona's iconic antique gold & white-diamond Navbar logo!
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;
    const lerp = 1 - Math.exp(-8.5 * dt);

    this.smoothScroll = THREE.MathUtils.lerp(this.smoothScroll, this.targetScroll, 1 - Math.exp(-10 * dt));

    const heroEl = document.getElementById("iona-hero-stage");
    const slotEl = document.getElementById("iona-category-bangle-slot");
    const footerSlotEl = document.getElementById("iona-footer-logo-slot");

    if (!heroEl || !slotEl) {
      this.pairGroup.visible = false;
      if (footerSlotEl) footerSlotEl.style.opacity = "";
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }

    const heroRect = heroEl.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();
    const footerRect = footerSlotEl ? footerSlotEl.getBoundingClientRect() : null;
    const isDesktop = this.width >= 768;

    // Act 0 origin: visible RIGHT beside the hero bangle stack on the pedestal from scrollY = 0!
    const originPxX = isDesktop ? heroRect.left + heroRect.width * 0.725 : heroRect.left + heroRect.width * 0.76;
    const originPxY = isDesktop ? heroRect.top + heroRect.height * 0.675 : heroRect.top + heroRect.height * 0.28;
    const originSizePx = isDesktop ? 132 : 76;

    // Act 1 target: left of "Shop by Category"
    const slotPxX = slotRect.left + slotRect.width * 0.5;
    const slotPxY = slotRect.top + slotRect.height * 0.5;
    const slotSizePx = Math.max(slotRect.width * 1.15, isDesktop ? 48 : 38);

    // Act 2: background watermark center drifting behind mid-page sections
    const wmPxX = isDesktop ? this.width * 0.56 : this.width * 0.52;
    const wmPxY = this.height * 0.52;
    const wmSizePx = Math.min(this.width, this.height) * (isDesktop ? 0.78 : 0.88);

    // Act 3 target: exact center of Footer IONA logo emblem!
    const fPxX = footerRect ? footerRect.left + footerRect.width * 0.5 : slotPxX;
    const fPxY = footerRect ? footerRect.top + footerRect.height * 0.5 : this.height * 0.8;
    const fSizePx = footerRect ? Math.max(footerRect.width * 1.05, 44) : 44;

    const heroScroll = Math.max(0, this.smoothScroll);
    const flightEndScroll = Math.max(
      260,
      this.smoothScroll + slotRect.top - this.height * 0.56,
    );
    const p1 = THREE.MathUtils.clamp((heroScroll - 24) / Math.max(flightEndScroll - 24, 180), 0, 1);

    const p2StartTop = this.height * 0.26;
    const p2 = THREE.MathUtils.clamp((p2StartTop - slotRect.top) / (this.height * 0.42), 0, 1);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - this.height);
    const footerTrigger = this.height * 0.96;
    const footerLanded = this.height * 0.68;
    let p3 = 0;
    if (footerRect) {
      const geoP3 = THREE.MathUtils.clamp((footerTrigger - footerRect.top) / Math.max(footerTrigger - footerLanded, 120), 0, 1);
      const bottomBoost = THREE.MathUtils.clamp((this.smoothScroll - (maxScroll - 140)) / 140, 0, 1);
      p3 = Math.max(geoP3, bottomBoost);
    }

    // Always detach the old hero GLB loose bangles so the real 3D Iona logo bangles take their place cleanly!
    if (!this.detachedState) {
      this.detachedState = true;
      this.onDetachChange?.(true);
    }

    this.pairGroup.visible = true;

    // Cross-fade static 2D footer logo ONLY once the exact 3D logo bangles dock onto it (zero double logo!)
    if (footerSlotEl) {
      const staticAlpha = 1 - THREE.MathUtils.clamp((p3 - 0.58) / 0.32, 0, 1);
      footerSlotEl.style.opacity = p3 > 0.58 ? staticAlpha.toFixed(3) : "";
    }

    // Layer stacking: front (`z-30`) at Hero, Category & Footer; back (`z-0`) while Watermark!
    const isWatermark = p2 > 0.14 && p3 < 0.18;
    const nextLayer: "front" | "back" = isWatermark ? "back" : "front";
    if (nextLayer !== this.targetZLayer) {
      this.targetZLayer = nextLayer;
      this.container.style.zIndex = nextLayer === "back" ? "0" : "30";
    }

    const e1 = easeInOutCubic(p1);
    const e2 = easeOutCubic(p2);
    const e3 = easeInOutCubic(p3);

    const pStart = this.pxToWorld(originPxX, originPxY);
    const pSlot = this.pxToWorld(slotPxX, slotPxY);
    const pWm = this.pxToWorld(wmPxX, wmPxY);
    const pFoot = this.pxToWorld(fPxX, fPxY);

    // Act 1 curved Bezier arc (Hero -> Shop by Category slot)
    const midCtrl = new THREE.Vector2(
      THREE.MathUtils.lerp(pStart.x, pSlot.x, 0.45) - (isDesktop ? 0.9 : 0.35),
      THREE.MathUtils.lerp(pStart.y, pSlot.y, 0.45) + 0.35,
    );
    const inv = 1 - e1;
    const flightX = inv * inv * pStart.x + 2 * inv * e1 * midCtrl.x + e1 * e1 * pSlot.x;
    const flightY = inv * inv * pStart.y + 2 * inv * e1 * midCtrl.y + e1 * e1 * pSlot.y;
    const flightZ = Math.sin(e1 * Math.PI) * 1.55;

    // Act 1 -> Act 2 (Category slot -> drifting watermark)
    const wmDriftY = Math.sin(this.smoothScroll * 0.0022) * 0.32;
    const wmDriftX = Math.cos(this.smoothScroll * 0.0018) * 0.22;
    const wPosX = THREE.MathUtils.lerp(flightX, pWm.x + wmDriftX, e2);
    const wPosY = THREE.MathUtils.lerp(flightY, pWm.y + wmDriftY, e2);
    const wPosZ = THREE.MathUtils.lerp(flightZ, -0.5, e2);

    // Act 2 -> Act 3 (Watermark -> smooth swoop onto exact Footer IONA logo!)
    const posX = THREE.MathUtils.lerp(wPosX, pFoot.x, e3);
    const posY = THREE.MathUtils.lerp(wPosY, pFoot.y, e3);
    const posZ = THREE.MathUtils.lerp(wPosZ, 0.0, e3) + Math.sin(e3 * Math.PI) * 0.9;

    const pxDiam1 = THREE.MathUtils.lerp(originSizePx, slotSizePx, e1);
    const pxDiam2 = THREE.MathUtils.lerp(pxDiam1, wmSizePx, e2);
    const pxDiam = THREE.MathUtils.lerp(pxDiam2, fSizePx, e3);
    const scale = pxDiam * this.worldPerPx;

    this.pairGroup.position.set(posX, posY, posZ);
    this.pairGroup.scale.setScalar(scale);

    // Rotation: poised Navbar logo at Hero -> dynamic 3D tumble -> watermark parallax -> exact Navbar logo at Footer!
    const heroIdleY = Math.sin(this.elapsed * 0.8) * 0.14 * (1 - e1);
    const heroIdleX = Math.cos(this.elapsed * 0.65) * 0.04 * (1 - e1);
    const flightSpinY = Math.sin(e1 * Math.PI) * Math.PI * 1.45;
    const flightSpinX = Math.sin(e1 * Math.PI) * 0.55;
    const wmSpinY = this.smoothScroll * 0.0016 + this.elapsed * 0.12;
    const wmSpinX = 0.22 + Math.sin(this.smoothScroll * 0.0012) * 0.16;

    const rotX12 = THREE.MathUtils.lerp(heroIdleX + flightSpinX, wmSpinX, e2);
    const rotY12 = THREE.MathUtils.lerp(heroIdleY + flightSpinY, wmSpinY, e2);
    const rotZ12 = THREE.MathUtils.lerp(Math.sin(e1 * Math.PI) * -0.40, -0.14 + this.smoothScroll * 0.0004, e2);

    const footIdleX = Math.sin(this.elapsed * 0.9) * 0.03;
    const footIdleY = Math.cos(this.elapsed * 0.8) * 0.08;
    this.pairGroup.rotation.set(
      THREE.MathUtils.lerp(rotX12, footIdleX, e3),
      THREE.MathUtils.lerp(rotY12, footIdleY, e3),
      THREE.MathUtils.lerp(rotZ12, 0.0, e3),
    );

    // Subtle separation in mid-flight/watermark; tightly locked in exact Navbar logo pose at Hero, Category & Footer!
    const sep = (Math.sin(e1 * Math.PI) * 0.24 + e2 * 0.16) * (1 - e3);
    this.flatBangle.position.set(0.0 - sep * 0.35, -0.22 - sep * 0.22, 0.06 + sep * 0.18);
    this.standingBangle.position.set(0.02 + sep * 0.35, 0.14 + sep * 0.25, -0.05 - sep * 0.15);

    // Crisp gleaming opacity at Hero, Category & Footer; refined subtle 0.16 opacity during Watermark!
    const op12 = THREE.MathUtils.lerp(1.0, 0.16, e2);
    const targetOpacity = THREE.MathUtils.lerp(op12, 1.0, e3);
    this.filigreeMat.opacity = THREE.MathUtils.lerp(this.filigreeMat.opacity, targetOpacity, lerp);
    this.goldRimMat.opacity = THREE.MathUtils.lerp(this.goldRimMat.opacity, targetOpacity, lerp);
    this.diamondMat.opacity = THREE.MathUtils.lerp(this.diamondMat.opacity, targetOpacity, lerp);

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    const footerSlotEl = document.getElementById("iona-footer-logo-slot");
    if (footerSlotEl) footerSlotEl.style.opacity = "";
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.handleResize);
    this.pairGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    this.maps.colorMap.dispose();
    this.maps.bumpMap.dispose();
    this.maps.roughnessMap.dispose();
    this.filigreeMat.dispose();
    this.goldRimMat.dispose();
    this.diamondMat.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
