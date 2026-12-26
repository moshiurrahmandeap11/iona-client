import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLB_CATEGORIES, type GlbCategory, type GlbPreset, type ViewAngle } from "./atelier-looks";

interface ExplodeNode {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  baseRot: THREE.Euler;
  explodeRot: THREE.Euler;
  isHuman: boolean;
}

interface LoadedModel {
  category: GlbCategory;
  root: THREE.Group;
  explodeNodes: ExplodeNode[];
  materials: {
    primary: THREE.MeshStandardMaterial[];
    secondary: THREE.MeshStandardMaterial[];
    accent: THREE.MeshStandardMaterial[];
    trim: THREE.MeshStandardMaterial[];
    pearls: THREE.Object3D[];
  };
}

export interface GlbAtelierCallbacks {
  onFirstModelReady?: () => void;
  onModelLoading?: (loading: boolean) => void;
  onAutoRotateChange?: (rotating: boolean) => void;
  onFallback?: () => void;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#F3ECE2");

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
    m.lookAt(0, 0.85, 0);
    envScene.add(m);
  };

  addPanel("#FFF8EE", 1.9, [14, 10], [0, 7, 2]);
  addPanel("#FFF2D8", 2.8, [7, 9], [8, 3, 6]);
  addPanel("#EFE6DA", 1.25, [7, 9], [-8, 2, 5]);
  addPanel("#CBB493", 0.9, [16, 16], [0, -5, 0]);
  addPanel("#FFFFFF", 4.1, [1.6, 8], [5.5, 4.5, 7.5]);
  addPanel("#FFE8BC", 3.1, [1.4, 7], [-5.2, 1.2, 6.5]);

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

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(42, 24, 28, 0.24)");
    g.addColorStop(0.55, "rgba(68, 44, 34, 0.10)");
    g.addColorStop(1, "rgba(250, 248, 245, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Computes custom 3D explode / abstract offsets per node.
 * For Sharee & Borka: EVERY `human_*` node slides gracefully LEFT together as one woman figure,
 * while ALL garment layers separate & float cleanly RIGHT beside her like an atelier display.
 */
function buildExplodeMap(category: GlbCategory, root: THREE.Group): ExplodeNode[] {
  const nodes: ExplodeNode[] = [];
  let bangleIdx = 0;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) && !obj.name) return;
    if (!obj.name || obj === root) return;
    const n = obj.name.toLowerCase();
    const basePos = obj.position.clone();
    const baseRot = obj.rotation.clone();
    const offset = new THREE.Vector3(0, 0, 0);
    const eRot = new THREE.Euler(0, 0, 0);
    const isHuman = n.startsWith("human_");

    if (category === "bangles") {
      if (n.includes("cone")) {
        offset.set(0, 0, 0);
      } else if (n.includes("glass_ring") || n.includes("accent_ring") || n.includes("brass_spacer")) {
        const i = bangleIdx++;
        const spread = (i - 8) * 0.055 + 0.34;
        const ang = i * 0.72;
        offset.set(Math.cos(ang) * 0.24, spread, Math.sin(ang) * 0.24);
        eRot.set(Math.sin(i) * 0.14, i * 0.2, Math.cos(i) * 0.12);
      } else if (n.includes("pearl_crown") || n.includes("gem_crown")) {
        const match = n.match(/(\d+)/);
        const k = match ? parseInt(match[1] ?? "0", 10) : 0;
        offset.set((k % 2 === 0 ? 1 : -1) * 0.28, (k - 1.5) * 0.15 + 0.34, 0.24);
        eRot.set(0.12, 0.28, -0.08);
      }
    } else if (category === "sharee") {
      if (isHuman) {
        // Whole woman slides smoothly LEFT & turns subtly toward the floating outfit layers
        offset.set(-0.62, 0.0, -0.08);
      } else if (n.includes("pallu_zari_0")) {
        offset.set(0.56, 0.24, 0.20);
      } else if (n.includes("pallu_zari_1")) {
        offset.set(0.68, 0.26, 0.22);
      } else if (n.includes("pallu")) {
        offset.set(0.62, 0.20, 0.16);
        eRot.set(0.03, -0.10, -0.02);
      } else if (n.includes("blouse_sleeve_l")) {
        offset.set(0.28, 0.12, 0.08);
      } else if (n.includes("blouse_sleeve_r")) {
        offset.set(0.46, 0.12, 0.08);
      } else if (n.includes("blouse")) {
        offset.set(0.36, 0.12, 0.08);
      } else if (n.includes("hem_zari_waist")) {
        offset.set(0.38, 0.06, 0.12);
      } else if (n.includes("hem_zari")) {
        offset.set(0.40, -0.04, 0.10);
      } else if (n.includes("skirt")) {
        offset.set(0.40, -0.02, 0.02);
      }
    } else if (category === "borka") {
      if (isHuman) {
        // Whole woman slides smoothly LEFT together while abaya, hijab & sleeves float RIGHT
        offset.set(-0.62, 0.0, -0.08);
      } else if (n.includes("hijab_wrap")) {
        offset.set(0.42, 0.18, 0.08);
      } else if (n.includes("hijab_cowl")) {
        offset.set(0.44, 0.14, 0.16);
      } else if (n.includes("front_trim") || n.includes("buttons")) {
        offset.set(0.44, 0.02, 0.34);
      } else if (n.includes("sleeve_l") || n.includes("cuff_trim_l")) {
        offset.set(0.18, 0.04, 0.10);
        eRot.set(0, 0, 0.08);
      } else if (n.includes("sleeve_r") || n.includes("cuff_trim_r")) {
        offset.set(0.68, 0.04, 0.10);
        eRot.set(0, 0, -0.08);
      } else if (n.includes("body")) {
        offset.set(0.42, -0.02, 0.0);
      }
    }

    if (isHuman || offset.lengthSq() > 0.0001 || eRot.x !== 0 || eRot.y !== 0 || eRot.z !== 0) {
      nodes.push({ obj, basePos, explodeOffset: offset, baseRot, explodeRot: eRot, isHuman });
    }
  });

  return nodes;
}

function classifyMaterials(category: GlbCategory, root: THREE.Group): LoadedModel["materials"] {
  const mats: LoadedModel["materials"] = {
    primary: [],
    secondary: [],
    accent: [],
    trim: [],
    pearls: [],
  };

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const n = (obj.name || "").toLowerCase();
    // Never overwrite skin, hair, eyes, lips, inner slip, or footwear during color swaps
    if (n.startsWith("human_")) return;

    const srcMat = obj.material as THREE.MeshStandardMaterial;
    if (!srcMat) return;
    const m = srcMat.clone();
    obj.material = m;

    if (category === "bangles") {
      if (n.includes("pearl_crown") || n.includes("gem_crown")) {
        mats.pearls.push(obj);
        mats.trim.push(m);
      } else if (n.includes("glass_ring")) {
        mats.primary.push(m);
      } else if (n.includes("accent_ring")) {
        mats.secondary.push(m);
      } else if (n.includes("brass_spacer")) {
        mats.accent.push(m);
      }
    } else if (category === "sharee") {
      if (n.includes("sharee_skirt") || n.includes("sharee_pallu")) {
        mats.primary.push(m);
      } else if (n.includes("sharee_blouse")) {
        mats.secondary.push(m);
      } else if (n.includes("zari")) {
        mats.accent.push(m);
      }
    } else if (category === "borka") {
      if (n.includes("borka_body") || n.includes("borka_sleeve")) {
        mats.primary.push(m);
      } else if (n.includes("borka_hijab")) {
        mats.secondary.push(m);
      } else if (n.includes("trim")) {
        mats.accent.push(m);
      } else if (n.includes("buttons")) {
        mats.trim.push(m);
      }
    }
  });

  return mats;
}

export class IonaGlbAtelier {
  private readonly container: HTMLElement;
  private readonly callbacks: GlbAtelierCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly envTexture: THREE.Texture;
  private readonly loader = new GLTFLoader();
  private readonly stageGroup = new THREE.Group();
  private readonly shadowMesh: THREE.Mesh;
  private readonly shadowTex: THREE.CanvasTexture;
  private readonly plinthMesh: THREE.Mesh;
  private readonly dustPoints: THREE.Points;

  private readonly loadedModels = new Map<GlbCategory, LoadedModel>();
  private activeCategory: GlbCategory;
  private activePreset: GlbPreset;
  private targetExplode = 0;
  private currentExplode = 0;
  private switchSpin = 0;
  private isCompact = false;
  private cameraTweenTarget: { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null = null;
  private baseStageX = 0.65;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private inView = true;
  private disposed = false;
  private firstReadyFired = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  private readonly tmpPrimary = new THREE.Color();
  private readonly tmpSecondary = new THREE.Color();
  private readonly tmpAccent = new THREE.Color();
  private readonly tmpTrim = new THREE.Color();

  constructor(
    container: HTMLElement,
    initialPreset: GlbPreset,
    callbacks: GlbAtelierCallbacks = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.activeCategory = initialPreset.category;
    this.activePreset = initialPreset;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    this.isCompact = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCompact ? 1.25 : 1.75));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.03;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.cursor = "grab";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTexture = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    this.camera.position.set(0.32, 1.42, this.isCompact ? 5.15 : 4.55);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 6.8;
    this.controls.minPolarAngle = 0.22;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.72;
    this.controls.target.set(0.30, 0.88, 0);
    this.controls.update();

    this.controls.addEventListener("start", () => {
      this.cameraTweenTarget = null;
      if (this.controls.autoRotate) {
        this.controls.autoRotate = false;
        this.callbacks.onAutoRotateChange?.(false);
      }
      this.renderer.domElement.style.cursor = "grabbing";
    });
    this.controls.addEventListener("end", () => {
      this.renderer.domElement.style.cursor = "grab";
    });

    // Boutique studio lighting
    this.scene.add(new THREE.HemisphereLight("#FFF9F0", "#D6C3A8", 1.0));
    const key = new THREE.DirectionalLight("#FFF2DE", 2.05);
    key.position.set(4.5, 6.2, 5.5);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight("#EFE4E7", 0.90);
    fill.position.set(-4.5, 2.2, 3.8);
    this.scene.add(fill);
    const rim = new THREE.DirectionalLight("#E2BE72", 1.3);
    rim.position.set(-1.5, 4.0, -5.0);
    this.scene.add(rim);

    // Subtle soft marble-linen contact plinth (expands horizontally when woman slides aside!)
    const plinthGeo = new THREE.CylinderGeometry(1.02, 1.08, 0.036, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: "#F3EDE4",
      roughness: 0.74,
      metalness: 0.04,
    });
    this.plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    this.plinthMesh.position.set(0, -0.018, 0);
    this.stageGroup.add(this.plinthMesh);

    this.shadowTex = createContactShadowTexture();
    const sMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    this.shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), sMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.set(0, 0.002, 0);
    this.stageGroup.add(this.shadowMesh);

    this.dustPoints = this.createDustPoints();
    this.stageGroup.add(this.dustPoints);

    this.updateStageOffset(width);
    this.scene.add(this.stageGroup);

    // Load active .glb immediately, preload remaining 2 in background
    void this.ensureModelLoaded(initialPreset.category).then((model) => {
      if (!model || this.disposed) return;
      this.applyPresetMaterials(model, initialPreset, true);
      if (!this.firstReadyFired) {
        this.firstReadyFired = true;
        this.callbacks.onFirstModelReady?.();
      }
      for (const cat of GLB_CATEGORIES) {
        if (cat.id !== initialPreset.category) {
          void this.ensureModelLoaded(cat.id);
        }
      }
    });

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
    const count = 42;
    const pos = new Float32Array(count * 3);
    let seed = 33;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 3.4;
      pos[i * 3 + 1] = rand() * 2.1;
      pos[i * 3 + 2] = (rand() - 0.5) * 2.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: "#C8A04E",
        size: 0.022,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
  }

  private updateStageOffset(width: number): void {
    this.isCompact = width < 768;
    if (width >= 1024) {
      this.baseStageX = 0.68;
      this.controls.target.set(0.32, 0.88, 0);
    } else if (width >= 640) {
      this.baseStageX = 0.42;
      this.controls.target.set(0.18, 0.88, 0);
    } else {
      this.baseStageX = 0.0;
      this.controls.target.set(0, 0.88, 0);
    }
    this.stageGroup.position.set(this.baseStageX, this.isCompact ? 0.10 : 0, 0);
    this.controls.update();
  }

  private async ensureModelLoaded(category: GlbCategory): Promise<LoadedModel | null> {
    const existing = this.loadedModels.get(category);
    if (existing) return existing;

    const spec = GLB_CATEGORIES.find((c) => c.id === category);
    if (!spec) return null;

    if (category === this.activeCategory) this.callbacks.onModelLoading?.(true);

    try {
      const gltf = await this.loader.loadAsync(spec.modelUrl);
      if (this.disposed) return null;

      const root = gltf.scene;
      root.visible = category === this.activeCategory;
      root.scale.setScalar(category === "bangles" ? 0.80 : 1.0);

      const materials = classifyMaterials(category, root);
      const explodeNodes = buildExplodeMap(category, root);
      const loaded: LoadedModel = { category, root, explodeNodes, materials };

      this.stageGroup.add(root);
      this.loadedModels.set(category, loaded);

      if (category === this.activeCategory) {
        this.applyPresetMaterials(loaded, this.activePreset, true);
        this.callbacks.onModelLoading?.(false);
      }
      return loaded;
    } catch {
      if (category === this.activeCategory) {
        this.callbacks.onModelLoading?.(false);
        this.callbacks.onFallback?.();
      }
      return null;
    }
  }

  public setPreset(preset: GlbPreset): void {
    const catChanged = preset.category !== this.activeCategory;
    this.activeCategory = preset.category;
    this.activePreset = preset;

    if (catChanged) {
      this.switchSpin = 1.0;
      this.loadedModels.forEach((m, cat) => {
        m.root.visible = cat === preset.category;
      });
      void this.ensureModelLoaded(preset.category).then((model) => {
        if (!model || this.disposed || this.activeCategory !== preset.category) return;
        model.root.visible = true;
        this.applyPresetMaterials(model, preset, false);
      });
    } else {
      const model = this.loadedModels.get(preset.category);
      if (model) this.applyPresetMaterials(model, preset, false);
    }
  }

  public setExplodeAmount(amount: number): void {
    const prev = this.targetExplode;
    this.targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
    if (prev <= 0.2 && this.targetExplode > 0.25) {
      // Smoothly face front whenever separating layers so woman (left) + outfit (right) frame cleanly!
      this.setViewAngle("front");
    }
  }

  public setAutoRotate(enabled: boolean): void {
    this.controls.autoRotate = enabled;
    if (enabled) this.cameraTweenTarget = null;
  }

  public setViewAngle(angle: ViewAngle): void {
    const tx = this.controls.target.x;
    const ty = 0.88;
    const baseDist = this.isCompact ? 5.25 : this.targetExplode > 0.25 ? 4.95 : 4.55;
    let px = tx;
    let py = 1.42;
    let pz = baseDist;

    if (angle === "front") {
      px = tx + 0.15;
      py = 1.42;
      pz = baseDist;
    } else if (angle === "side") {
      px = tx + baseDist * 0.96;
      py = 1.38;
      pz = 0.35;
    } else if (angle === "back") {
      px = tx - 0.18;
      py = 1.42;
      pz = -baseDist;
    }

    this.controls.autoRotate = false;
    this.callbacks.onAutoRotateChange?.(false);
    this.cameraTweenTarget = {
      pos: new THREE.Vector3(px, py, pz),
      lookAt: new THREE.Vector3(tx, ty, 0),
    };
  }

  public resetView(): void {
    this.controls.autoRotate = true;
    this.callbacks.onAutoRotateChange?.(true);
    this.cameraTweenTarget = {
      pos: new THREE.Vector3(0.32, 1.42, this.isCompact ? 5.15 : 4.55),
      lookAt: new THREE.Vector3(this.isCompact ? 0 : this.baseStageX - 0.36, 0.88, 0),
    };
  }

  private applyPresetMaterials(model: LoadedModel, preset: GlbPreset, immediate: boolean): void {
    this.tmpPrimary.set(preset.primaryColor);
    this.tmpSecondary.set(preset.secondaryColor);
    this.tmpAccent.set(preset.accentColor);
    this.tmpTrim.set(preset.trimColor);

    for (const p of model.materials.pearls) {
      p.visible = preset.showPearls;
    }

    if (immediate) {
      for (const m of model.materials.primary) {
        m.color.copy(this.tmpPrimary);
        if (!m.roughnessMap) m.roughness = preset.primaryRoughness;
        if (!m.metalnessMap) m.metalness = preset.primaryMetalness;
        if (m.transparent) m.opacity = preset.glassOpacity;
      }
      for (const m of model.materials.secondary) {
        m.color.copy(this.tmpSecondary);
      }
      for (const m of model.materials.accent) {
        m.color.copy(this.tmpAccent);
      }
      for (const m of model.materials.trim) {
        m.color.copy(this.tmpTrim);
      }
    }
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.25 : 1.75));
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
    this.currentExplode = THREE.MathUtils.lerp(this.currentExplode, this.targetExplode, lerp);
    this.switchSpin = THREE.MathUtils.lerp(this.switchSpin, 0, 1 - Math.exp(-5.0 * dt));

    if (this.cameraTweenTarget) {
      this.camera.position.lerp(this.cameraTweenTarget.pos, lerp * 0.9);
      this.controls.target.lerp(this.cameraTweenTarget.lookAt, lerp * 0.9);
      if (this.camera.position.distanceTo(this.cameraTweenTarget.pos) < 0.02) {
        this.cameraTweenTarget = null;
      }
    }

    const active = this.loadedModels.get(this.activeCategory);
    if (active) {
      this.tmpPrimary.set(this.activePreset.primaryColor);
      this.tmpSecondary.set(this.activePreset.secondaryColor);
      this.tmpAccent.set(this.activePreset.accentColor);
      this.tmpTrim.set(this.activePreset.trimColor);

      for (const m of active.materials.primary) {
        m.color.lerp(this.tmpPrimary, lerp);
        if (!m.roughnessMap) m.roughness = THREE.MathUtils.lerp(m.roughness, this.activePreset.primaryRoughness, lerp);
        if (!m.metalnessMap) m.metalness = THREE.MathUtils.lerp(m.metalness, this.activePreset.primaryMetalness, lerp);
        if (m.transparent) m.opacity = THREE.MathUtils.lerp(m.opacity, this.activePreset.glassOpacity, lerp);
      }
      for (const m of active.materials.secondary) {
        m.color.lerp(this.tmpSecondary, lerp);
      }
      for (const m of active.materials.accent) {
        m.color.lerp(this.tmpAccent, lerp);
      }
      for (const m of active.materials.trim) {
        m.color.lerp(this.tmpTrim, lerp);
      }

      const e = this.currentExplode;
      const isHumanCat = this.activeCategory !== "bangles";

      // Widen marble plinth gracefully during side-by-side explode so woman + garments share one stage
      const plinthScaleX = isHumanCat ? 1.0 + e * 0.36 : 1.0;
      this.plinthMesh.scale.set(plinthScaleX, 1, 1);
      this.shadowMesh.scale.set(plinthScaleX, 1, 1);

      // Gentle vertical breath & switch spin
      active.root.rotation.y = this.switchSpin * Math.PI * 1.15;
      active.root.position.y = Math.sin(this.elapsed * 0.9) * 0.01 + this.switchSpin * 0.12;

      for (const node of active.explodeNodes) {
        node.obj.position.set(
          node.basePos.x + node.explodeOffset.x * e,
          node.basePos.y + node.explodeOffset.y * e,
          node.basePos.z + node.explodeOffset.z * e,
        );
        if (node.isHuman) {
          // Keep all human parts strictly locked together while she steps aside!
          node.obj.rotation.copy(node.baseRot);
        } else {
          node.obj.rotation.set(
            node.baseRot.x + node.explodeRot.x * e,
            node.baseRot.y + node.explodeRot.y * e + e * 0.18 * Math.sin(this.elapsed * 0.8 + node.basePos.y * 3),
            node.baseRot.z + node.explodeRot.z * e,
          );
        }
      }
    }

    this.dustPoints.rotation.y = this.elapsed * 0.04;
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
