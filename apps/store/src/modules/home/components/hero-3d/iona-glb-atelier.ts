import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  BANGLES_MODEL_URL,
  type BanglePreset,
  type FinishMode,
  type StackSize,
  type ViewAngle,
} from "./atelier-looks";

interface ExplodeNode {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  baseRot: THREE.Euler;
  explodeRot: THREE.Euler;
  tier: "core" | "classic" | "bridal" | "loose";
  isCrown: boolean;
}

export interface BanglesAtelierState {
  preset: BanglePreset;
  finish: FinishMode;
  stackSize: StackSize;
  showCrowns: boolean;
  spread: number;
  autoRotate: boolean;
  looseDetached?: boolean;
}

export interface BanglesAtelierCallbacks {
  onReady?: () => void;
  onAutoRotateChange?: (rotating: boolean) => void;
  onFallback?: () => void;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#F5EFE6");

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
    m.lookAt(0, 0.72, 0);
    envScene.add(m);
  };

  // Soft balanced jewelry softboxes: crisp thin specular ribbons without washing out deep jewel tones
  addPanel("#F5ECDE", 1.15, [12, 8], [0, 7, 1.5]);
  addPanel("#FFFFFF", 3.6, [1.0, 9], [6.2, 4.2, 6.4]);
  addPanel("#FFF0D2", 2.6, [1.1, 8], [-5.8, 2.2, 6.2]);
  addPanel("#FFFFFF", 3.2, [0.9, 7], [2.4, 2.8, -6.5]);
  addPanel("#DFD2BE", 0.55, [16, 16], [0, -5, 0]);
  addPanel("#F4DFBD", 1.25, [6, 8], [8, 1.8, -2]);

  const rt = pmrem.fromScene(envScene, 0.025);
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(42, 24, 28, 0.30)");
    g.addColorStop(0.48, "rgba(68, 44, 34, 0.14)");
    g.addColorStop(1, "rgba(250, 248, 245, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Upgrade a glTF MeshStandardMaterial to MeshPhysicalMaterial so glass bangles get real
 * clearcoat reflections, crisp optical highlights, and soft velvet sheen switching!
 */
function upgradeToPhysical(src: THREE.MeshStandardMaterial): THREE.MeshPhysicalMaterial {
  const p = new THREE.MeshPhysicalMaterial({
    name: src.name,
    color: src.color.clone(),
    map: src.map ?? null,
    roughness: src.roughness,
    metalness: src.metalness,
    roughnessMap: src.roughnessMap ?? null,
    metalnessMap: src.metalnessMap ?? null,
    transparent: src.transparent,
    opacity: src.opacity,
    side: THREE.FrontSide,
    envMapIntensity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
    ior: 1.52,
    sheen: 0.0,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color("#FFFFFF"),
  });
  return p;
}

export class IonaBanglesAtelier {
  private readonly container: HTMLElement;
  private readonly callbacks: BanglesAtelierCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly envTexture: THREE.Texture;
  private readonly loader = new GLTFLoader();
  private readonly stageGroup = new THREE.Group();
  private readonly shadowTex: THREE.CanvasTexture;
  private readonly dustPoints: THREE.Points;

  private root: THREE.Group | null = null;
  private explodeNodes: ExplodeNode[] = [];
  private primaryMats: THREE.MeshPhysicalMaterial[] = [];
  private secondaryMats: THREE.MeshPhysicalMaterial[] = [];
  private accentMats: THREE.MeshStandardMaterial[] = [];
  private pearlMats: THREE.MeshStandardMaterial[] = [];
  private crownObjects: THREE.Object3D[] = [];

  private state: BanglesAtelierState;
  private currentSpread = 0;
  private switchPulse = 0;
  private isCompact = false;
  private cameraTween: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private baseTargetX = 0.28;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private inView = true;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  private readonly tmpPrimary = new THREE.Color();
  private readonly tmpSecondary = new THREE.Color();
  private readonly tmpAccent = new THREE.Color();
  private readonly tmpPearl = new THREE.Color();
  private readonly tmpSheen = new THREE.Color();

  constructor(
    container: HTMLElement,
    initialState: BanglesAtelierState,
    callbacks: BanglesAtelierCallbacks = {},
  ) {
    this.container = container;
    this.state = { ...initialState };
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    this.isCompact = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCompact ? 1.3 : 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.cursor = "grab";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTexture = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
    this.camera.position.set(0.32, 1.54, this.isCompact ? 4.35 : 4.25);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    // Never hijack mouse-wheel / trackpad page scrolling over the hero; use Front/Top/Detail for zooming.
    this.controls.enableZoom = false;
    this.renderer.domElement.style.touchAction = "pan-y";
    this.controls.minDistance = 1.35;
    this.controls.maxDistance = 5.6;
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.autoRotate = initialState.autoRotate;
    this.controls.autoRotateSpeed = 0.85;
    this.controls.target.set(this.baseTargetX, 0.72, 0);
    this.controls.update();

    this.controls.addEventListener("start", () => {
      this.cameraTween = null;
      if (this.controls.autoRotate) {
        this.controls.autoRotate = false;
        this.callbacks.onAutoRotateChange?.(false);
      }
      this.renderer.domElement.style.cursor = "grabbing";
    });
    this.controls.addEventListener("end", () => {
      this.renderer.domElement.style.cursor = "grab";
    });

    // Studio jewelry lighting
    this.scene.add(new THREE.HemisphereLight("#FFFBF2", "#D6C2A5", 1.05));
    const key = new THREE.DirectionalLight("#FFF5E4", 2.15);
    key.position.set(4.5, 6.2, 5.2);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight("#F1E5E8", 0.95);
    fill.position.set(-4.5, 2.2, 3.6);
    this.scene.add(fill);
    const rim = new THREE.DirectionalLight("#E6C474", 1.55);
    rim.position.set(-1.5, 4.2, -5.0);
    this.scene.add(rim);

    // Subtle soft marble display plinth + contact shadow
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.036, 72),
      new THREE.MeshStandardMaterial({
        color: "#F3EDE4",
        roughness: 0.68,
        metalness: 0.06,
      }),
    );
    plinth.position.set(0, -0.018, 0);
    this.stageGroup.add(plinth);

    this.shadowTex = createContactShadowTexture();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 2.35),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.002, 0);
    this.stageGroup.add(shadow);

    this.dustPoints = this.createDustPoints();
    this.stageGroup.add(this.dustPoints);

    this.updateStageOffset(width);
    this.scene.add(this.stageGroup);

    void this.loadBanglesModel();

    this.renderer.domElement.addEventListener("webglcontextlost", this.handleContextLost, false);
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.inView = entries.some((e) => e.isIntersecting);
        if (this.inView && this.rafId === null && !this.disposed) {
          this.lastTime = performance.now();
          this.rafId = requestAnimationFrame(this.tick);
        }
      },
      { threshold: 0.02 },
    );
    this.intersectionObserver.observe(container);

    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  private createDustPoints(): THREE.Points {
    const count = 48;
    const pos = new Float32Array(count * 3);
    let seed = 41;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 3.0;
      pos[i * 3 + 1] = rand() * 1.9;
      pos[i * 3 + 2] = (rand() - 0.5) * 2.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: "#CCA04A",
        size: 0.020,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      }),
    );
  }

  private updateStageOffset(width: number): void {
    this.isCompact = width < 768;
    if (width >= 1024) {
      this.stageGroup.position.set(0.62, 0, 0);
      this.baseTargetX = 0.28;
    } else if (width >= 640) {
      this.stageGroup.position.set(0.38, 0, 0);
      this.baseTargetX = 0.16;
    } else {
      this.stageGroup.position.set(0, 0.06, 0);
      this.baseTargetX = 0.0;
    }
    this.controls.target.set(this.baseTargetX, 0.72, 0);
    this.controls.update();
  }

  private async loadBanglesModel(): Promise<void> {
    try {
      const gltf = await this.loader.loadAsync(BANGLES_MODEL_URL);
      if (this.disposed) return;

      const root = gltf.scene;
      root.scale.setScalar(0.84);
      this.root = root;

      const ringNodes: THREE.Object3D[] = [];
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const n = (obj.name || "").toLowerCase();
        const src = obj.material as THREE.MeshStandardMaterial;
        if (!src) return;

        if (n.includes("glass_ring") || n.includes("loose_bangle_0")) {
          const pm = upgradeToPhysical(src);
          obj.material = pm;
          this.primaryMats.push(pm);
          if (!n.includes("loose")) ringNodes.push(obj);
        } else if (n.includes("accent_ring") || n.includes("loose_bangle_1")) {
          const pm = upgradeToPhysical(src);
          pm.transparent = false;
          pm.opacity = 1.0;
          obj.material = pm;
          this.secondaryMats.push(pm);
          if (!n.includes("loose")) ringNodes.push(obj);
        } else if (n.includes("brass_spacer") || n.includes("spacer_beads") || n.includes("stand_brass") || n.includes("loose_bangle_2")) {
          const cloned = src.clone();
          obj.material = cloned;
          this.accentMats.push(cloned);
          if (n.includes("brass_spacer")) ringNodes.push(obj);
        } else if (n.includes("bezel_crown")) {
          const cloned = src.clone();
          obj.material = cloned;
          this.accentMats.push(cloned);
          this.crownObjects.push(obj);
        } else if (n.includes("pearl_crown") || n.includes("gem_crown")) {
          const cloned = src.clone();
          obj.material = cloned;
          this.pearlMats.push(cloned);
          this.crownObjects.push(obj);
        }
      });

      // Compute clean per-node spiral explode offsets (keeping cone stand grounded on plinth!)
      // Attach crowns & rava beads directly to their matching parent ring's explode offset & tier!
      let ringIdx = 0;
      const totalRings = Math.max(ringNodes.length, 1);
      const spacerExplode = new Map<number, { offset: THREE.Vector3; rot: THREE.Euler; tier: ExplodeNode["tier"] }>();
      const accentExplode = new Map<number, { offset: THREE.Vector3; rot: THREE.Euler; tier: ExplodeNode["tier"] }>();

      root.traverse((obj) => {
        if (!obj.name || obj === root) return;
        const n = obj.name.toLowerCase();
        if (n.includes("glass_ring") || n.includes("accent_ring") || n.includes("brass_spacer")) {
          const basePos = obj.position.clone();
          const baseRot = obj.rotation.clone();
          const i = ringIdx++;
          const distFromCenter = Math.abs(i - (totalRings - 1) * 0.5);
          const tier: ExplodeNode["tier"] = distFromCenter <= 4.6 ? "core" : distFromCenter <= 7.6 ? "classic" : "bridal";
          const spreadY = (i - (totalRings - 1) * 0.5) * 0.048 + 0.34;
          const ang = i * 0.68;
          const offset = new THREE.Vector3(Math.cos(ang) * 0.25, spreadY, Math.sin(ang) * 0.25);
          const eRot = new THREE.Euler(Math.sin(i * 1.1) * 0.12, i * 0.20, Math.cos(i * 0.9) * 0.10);

          this.explodeNodes.push({ obj, basePos, explodeOffset: offset, baseRot, explodeRot: eRot, tier, isCrown: false });

          const m = n.match(/(\d+)/);
          const idxNum = m ? parseInt(m[1] ?? "0", 10) : 0;
          if (n.includes("brass_spacer")) spacerExplode.set(idxNum, { offset, rot: eRot, tier });
          if (n.includes("accent_ring")) accentExplode.set(idxNum, { offset, rot: eRot, tier });
        }
      });

      root.traverse((obj) => {
        if (!obj.name || obj === root) return;
        const n = obj.name.toLowerCase();
        const basePos = obj.position.clone();
        const baseRot = obj.rotation.clone();

        if (n.includes("spacer_beads")) {
          const m = n.match(/(\d+)/);
          const k = m ? parseInt(m[1] ?? "0", 10) : 0;
          const parent = spacerExplode.get(k);
          const offset = parent ? parent.offset.clone() : new THREE.Vector3(0, 0.34, 0);
          const eRot = parent ? parent.rot.clone() : new THREE.Euler();
          const tier = parent ? parent.tier : "classic";
          this.explodeNodes.push({ obj, basePos, explodeOffset: offset, baseRot, explodeRot: eRot, tier, isCrown: false });
        } else if (n.includes("pearl_crown") || n.includes("gem_crown") || n.includes("bezel_crown")) {
          const m = n.match(/(\d+)/);
          const k = m ? parseInt(m[1] ?? "0", 10) : 0;
          const parent = accentExplode.get(k);
          const offset = parent ? parent.offset.clone() : new THREE.Vector3(0, 0.34, 0);
          // Slight subtle radial/vertical lift so crowns separate delicately right beside their ring!
          offset.y += 0.035;
          const eRot = parent ? parent.rot.clone() : new THREE.Euler();
          const tier = parent ? parent.tier : "classic";
          this.explodeNodes.push({ obj, basePos, explodeOffset: offset, baseRot, explodeRot: eRot, tier, isCrown: true });
        } else if (n.includes("loose_bangle")) {
          const m = n.match(/(\d+)/);
          const k = m ? parseInt(m[1] ?? "0", 10) : 0;
          const offset = new THREE.Vector3(0.18 + k * 0.07, 0.12 + k * 0.10, 0.14);
          const eRot = new THREE.Euler(0.12, 0.25, -0.08);
          this.explodeNodes.push({ obj, basePos, explodeOffset: offset, baseRot, explodeRot: eRot, tier: "loose", isCrown: false });
        }
      });

      this.stageGroup.add(root);
      this.applyImmediateState();
      this.callbacks.onReady?.();
    } catch {
      this.callbacks.onFallback?.();
    }
  }

  public updateState(next: BanglesAtelierState): void {
    const presetChanged = next.preset.id !== this.state.preset.id;
    this.state = { ...next };
    if (presetChanged) this.switchPulse = 1.0;
    this.controls.autoRotate = next.autoRotate;
    this.updateVisibility();
  }

  public setViewAngle(angle: ViewAngle): void {
    const tx = this.baseTargetX;
    let pos: THREE.Vector3;
    let target = new THREE.Vector3(tx, 0.72, 0);

    if (angle === "front") {
      pos = new THREE.Vector3(tx + 0.06, 1.54, this.isCompact ? 4.35 : 4.25);
    } else if (angle === "top") {
      pos = new THREE.Vector3(tx, 3.65, 1.45);
      target = new THREE.Vector3(tx, 0.58, 0);
    } else {
      // Intimate macro close-up to inspect pearl bezels, crystal facets & glass chamfer!
      pos = new THREE.Vector3(tx + 0.42, 0.86, 1.95);
      target = new THREE.Vector3(tx + 0.05, 0.70, 0.15);
    }

    this.controls.autoRotate = false;
    this.callbacks.onAutoRotateChange?.(false);
    this.cameraTween = { pos, target };
  }

  public resetView(): void {
    this.controls.autoRotate = true;
    this.callbacks.onAutoRotateChange?.(true);
    this.cameraTween = {
      pos: new THREE.Vector3(0.32, 1.54, this.isCompact ? 4.35 : 4.25),
      target: new THREE.Vector3(this.baseTargetX, 0.72, 0),
    };
  }

  private getFinishTargets(finish: FinishMode): {
    roughness: number;
    metalness: number;
    opacity: number;
    clearcoat: number;
    sheen: number;
    envIntensity: number;
  } {
    if (finish === "velvet") {
      return { roughness: 0.90, metalness: 0.02, opacity: 1.0, clearcoat: 0.0, sheen: 0.52, envIntensity: 0.38 };
    }
    if (finish === "metallic") {
      return { roughness: 0.22, metalness: 0.92, opacity: 1.0, clearcoat: 0.55, sheen: 0.0, envIntensity: 1.25 };
    }
    // glass (deep jewel-toned translucent kancher churi!)
    return { roughness: 0.07, metalness: 0.10, opacity: 0.88, clearcoat: 1.0, sheen: 0.0, envIntensity: 0.95 };
  }

  private updateVisibility(): void {
    const showClassic = this.state.stackSize === "classic" || this.state.stackSize === "bridal";
    const showBridal = this.state.stackSize === "bridal";
    const hideLoosePair = Boolean(this.state.looseDetached);

    for (const node of this.explodeNodes) {
      if (node.isCrown && !this.state.showCrowns) {
        node.obj.visible = false;
        continue;
      }
      if (node.tier === "loose") {
        // Hide the 2 flying bangles on the hero plinth once they launch on scroll!
        const n = node.obj.name.toLowerCase();
        node.obj.visible = hideLoosePair ? n.includes("loose_bangle_2") : true;
        continue;
      }
      if (node.tier === "classic") node.obj.visible = showClassic;
      else if (node.tier === "bridal") node.obj.visible = showBridal;
      else node.obj.visible = true;
    }
  }

  private applyImmediateState(): void {
    const { preset, finish } = this.state;
    const ft = this.getFinishTargets(finish);
    this.tmpPrimary.set(preset.primaryColor);
    this.tmpSecondary.set(preset.secondaryColor);
    this.tmpAccent.set(preset.accentColor);
    this.tmpPearl.set(preset.pearlColor);

    for (const m of this.primaryMats) {
      m.color.copy(this.tmpPrimary);
      m.roughness = ft.roughness;
      m.metalness = ft.metalness;
      m.opacity = ft.opacity;
      m.transparent = ft.opacity < 0.99;
      m.clearcoat = ft.clearcoat;
      m.sheen = ft.sheen;
      m.envMapIntensity = ft.envIntensity;
      m.sheenColor.copy(this.tmpPrimary).lerp(new THREE.Color("#FFFFFF"), 0.20);
    }
    for (const m of this.secondaryMats) {
      m.color.copy(this.tmpSecondary);
      m.clearcoat = finish === "velvet" ? 0 : 0.62;
      m.sheen = finish === "velvet" ? 0.52 : 0.0;
      m.envMapIntensity = finish === "velvet" ? 0.38 : 0.90;
    }
    for (const m of this.accentMats) {
      m.color.copy(this.tmpAccent);
    }
    for (const m of this.pearlMats) {
      m.color.copy(this.tmpPearl);
    }
    this.updateVisibility();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onFallback?.();
  };

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 320);
    const h = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.3 : 2));
    this.renderer.setSize(w, h);
    this.updateStageOffset(w);
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    if (!this.inView) {
      this.rafId = null;
      return;
    }

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;
    const lerp = 1 - Math.exp(-6.5 * dt);

    this.currentSpread = THREE.MathUtils.lerp(this.currentSpread, this.state.spread, lerp);
    this.switchPulse = THREE.MathUtils.lerp(this.switchPulse, 0, 1 - Math.exp(-5.5 * dt));

    if (this.cameraTween) {
      this.camera.position.lerp(this.cameraTween.pos, lerp * 0.85);
      this.controls.target.lerp(this.cameraTween.target, lerp * 0.85);
      if (this.camera.position.distanceTo(this.cameraTween.pos) < 0.015) {
        this.cameraTween = null;
      }
    }

    if (this.root) {
      const { preset, finish } = this.state;
      const ft = this.getFinishTargets(finish);
      this.tmpPrimary.set(preset.primaryColor);
      this.tmpSecondary.set(preset.secondaryColor);
      this.tmpAccent.set(preset.accentColor);
      this.tmpPearl.set(preset.pearlColor);
      this.tmpSheen.copy(this.tmpPrimary).lerp(new THREE.Color("#FFFFFF"), 0.20);

      for (const m of this.primaryMats) {
        m.color.lerp(this.tmpPrimary, lerp);
        m.roughness = THREE.MathUtils.lerp(m.roughness, ft.roughness, lerp);
        m.metalness = THREE.MathUtils.lerp(m.metalness, ft.metalness, lerp);
        m.opacity = THREE.MathUtils.lerp(m.opacity, ft.opacity, lerp);
        m.transparent = m.opacity < 0.99;
        m.clearcoat = THREE.MathUtils.lerp(m.clearcoat, ft.clearcoat, lerp);
        m.sheen = THREE.MathUtils.lerp(m.sheen, ft.sheen, lerp);
        m.envMapIntensity = THREE.MathUtils.lerp(m.envMapIntensity, ft.envIntensity, lerp);
        m.sheenColor.lerp(this.tmpSheen, lerp);
      }
      for (const m of this.secondaryMats) {
        m.color.lerp(this.tmpSecondary, lerp);
        m.clearcoat = THREE.MathUtils.lerp(m.clearcoat, finish === "velvet" ? 0 : 0.62, lerp);
        m.sheen = THREE.MathUtils.lerp(m.sheen, finish === "velvet" ? 0.52 : 0.0, lerp);
        m.envMapIntensity = THREE.MathUtils.lerp(m.envMapIntensity, finish === "velvet" ? 0.38 : 0.90, lerp);
      }
      for (const m of this.accentMats) {
        m.color.lerp(this.tmpAccent, lerp);
      }
      for (const m of this.pearlMats) {
        m.color.lerp(this.tmpPearl, lerp);
      }

      // Gentle alive breathing + subtle spin flourish when swapping presets
      this.root.rotation.y = this.switchPulse * Math.PI * 0.65;
      this.root.position.y = Math.sin(this.elapsed * 0.9) * 0.008;

      const e = this.currentSpread;
      for (const node of this.explodeNodes) {
        node.obj.position.set(
          node.basePos.x + node.explodeOffset.x * e,
          node.basePos.y + node.explodeOffset.y * e,
          node.basePos.z + node.explodeOffset.z * e,
        );
        node.obj.rotation.set(
          node.baseRot.x + node.explodeRot.x * e,
          node.baseRot.y + node.explodeRot.y * e + e * 0.22 * Math.sin(this.elapsed * 0.8 + node.basePos.y * 4),
          node.baseRot.z + node.explodeRot.z * e,
        );
      }
    }

    this.dustPoints.rotation.y = this.elapsed * 0.045;
    (this.dustPoints.material as THREE.PointsMaterial).color.lerp(this.tmpAccent, lerp);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.controls.dispose();
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
    this.shadowTex.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
