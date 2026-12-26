import * as THREE from "three";
import type { BanglePreset, FinishMode } from "./atelier-looks";

function createBangleEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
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
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };

  addPanel("#FFF9F0", 1.6, [12, 8], [0, 7, 2]);
  addPanel("#FFFFFF", 4.2, [1.2, 9], [6, 4, 6]);
  addPanel("#FFF0D2", 2.8, [1.3, 8], [-6, 2, 6]);
  addPanel("#FFFFFF", 3.6, [1.0, 7], [2, 2.5, -6]);
  addPanel("#DFD2BE", 0.7, [16, 16], [0, -5, 0]);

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
 * High-resolution chamfered Bangladeshi kancher churi LatheGeometry (unit outer radius ~ 0.5).
 */
function createChamferedBangleGeometry(
  innerR = 0.415,
  thick = 0.078,
  height = 0.068,
  segments = 96,
): THREE.LatheGeometry {
  const hh = height * 0.5;
  const ro = innerR + thick;
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -hh * 0.68),
    new THREE.Vector2(innerR + thick * 0.08, -hh * 0.88),
    new THREE.Vector2(innerR + thick * 0.24, -hh),
    new THREE.Vector2(innerR + thick * 0.58, -hh * 0.96),
    new THREE.Vector2(ro - thick * 0.14, -hh * 0.64),
    new THREE.Vector2(ro, -hh * 0.22),
    new THREE.Vector2(ro, hh * 0.22),
    new THREE.Vector2(ro - thick * 0.14, hh * 0.64),
    new THREE.Vector2(innerR + thick * 0.58, hh * 0.96),
    new THREE.Vector2(innerR + thick * 0.24, hh),
    new THREE.Vector2(innerR + thick * 0.08, hh * 0.88),
    new THREE.Vector2(innerR, hh * 0.68),
    new THREE.Vector2(innerR, -hh * 0.68),
  ];
  const geo = new THREE.LatheGeometry(profile, segments);
  geo.computeVertexNormals();
  return geo;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class BangleScrollScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envTexture: THREE.Texture;

  private readonly pairGroup = new THREE.Group();
  private readonly primaryBangle: THREE.Mesh;
  private readonly goldBangle: THREE.Mesh;
  private readonly primaryMat: THREE.MeshPhysicalMaterial;
  private readonly goldMat: THREE.MeshPhysicalMaterial;

  private preset: BanglePreset;
  private finish: FinishMode;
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

  private readonly tmpPrimary = new THREE.Color();
  private readonly tmpAccent = new THREE.Color();
  private readonly tmpSheen = new THREE.Color();

  constructor(
    container: HTMLElement,
    initialPreset: BanglePreset,
    initialFinish: FinishMode,
    onDetachChange?: (detached: boolean) => void,
  ) {
    this.container = container;
    this.preset = initialPreset;
    this.finish = initialFinish;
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
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTexture = createBangleEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(30, this.width / this.height, 0.1, 100);
    this.updateCameraMetrics();

    this.scene.add(new THREE.HemisphereLight("#FFFBF2", "#D6C2A5", 1.1));
    const key = new THREE.DirectionalLight("#FFF5E4", 2.2);
    key.position.set(5, 7, 8);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#E6C474", 1.6);
    rim.position.set(-4, 3, -6);
    this.scene.add(rim);

    // Two real interlocked chamfered 3D bangles!
    const primaryGeo = createChamferedBangleGeometry(0.41, 0.082, 0.072, 96);
    const goldGeo = createChamferedBangleGeometry(0.405, 0.056, 0.050, 96);

    this.primaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.primaryColor),
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      transparent: true,
      opacity: 0.0,
      envMapIntensity: 0.95,
      sheen: 0.0,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color("#FFFFFF"),
    });

    this.goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.accentColor),
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.0,
      envMapIntensity: 1.25,
    });

    this.primaryBangle = new THREE.Mesh(primaryGeo, this.primaryMat);
    this.goldBangle = new THREE.Mesh(goldGeo, this.goldMat);

    // Interlock the two bangles gracefully like the Iona logo emblem
    this.primaryBangle.position.set(-0.14, 0.02, 0.05);
    this.primaryBangle.rotation.set(Math.PI * 0.44, 0.18, -0.32);

    this.goldBangle.position.set(0.16, -0.05, -0.06);
    this.goldBangle.rotation.set(Math.PI * 0.56, -0.26, 0.42);

    this.pairGroup.add(this.primaryBangle, this.goldBangle);
    this.pairGroup.visible = false;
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

  public updateAppearance(preset: BanglePreset, finish: FinishMode): void {
    this.preset = preset;
    this.finish = finish;
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;
    const lerp = 1 - Math.exp(-8.5 * dt);

    // Smooth scroll tracking with zero jitter
    this.smoothScroll = THREE.MathUtils.lerp(this.smoothScroll, this.targetScroll, 1 - Math.exp(-10 * dt));

    const heroEl = document.getElementById("iona-hero-stage");
    const slotEl = document.getElementById("iona-category-bangle-slot");

    if (!heroEl || !slotEl) {
      this.pairGroup.visible = false;
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }

    const heroRect = heroEl.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();
    const isDesktop = this.width >= 768;

    // Origin on the hero bangle stack's lower-right loose pair in live viewport coordinates
    const originPxX = isDesktop ? heroRect.left + heroRect.width * 0.69 : heroRect.left + heroRect.width * 0.62;
    const originPxY = isDesktop ? heroRect.top + heroRect.height * 0.72 : heroRect.top + heroRect.height * 0.28;
    const originSizePx = isDesktop ? 150 : 96;

    // Exact target center inside the red-marked slot left of "Shop by Category"
    const slotPxX = slotRect.left + slotRect.width * 0.5;
    const slotPxY = slotRect.top + slotRect.height * 0.5;
    const slotSizePx = Math.max(slotRect.width * 1.18, isDesktop ? 50 : 40);

    // Watermark center (gracefully framing right-center behind Featured Products / Trust / Artisan Story)
    const wmPxX = isDesktop ? this.width * 0.56 : this.width * 0.52;
    const wmPxY = this.height * 0.52;
    const wmSizePx = Math.min(this.width, this.height) * (isDesktop ? 0.78 : 0.88);

    // Scroll timeline driven by live DOM geometry:
    // Phase 1 (flight Hero → Category slot): scrollY 24 → when slot reaches 62% of viewport height
    const heroScroll = Math.max(0, this.smoothScroll);
    const flightEndScroll = Math.max(
      260,
      this.smoothScroll + slotRect.top - this.height * 0.56,
    );
    const p1 = THREE.MathUtils.clamp((heroScroll - 24) / Math.max(flightEndScroll - 24, 180), 0, 1);

    // Phase 2 (docked in Category slot → majestic full-page 3D watermark):
    // Begins right after slot crosses ~26% from top of viewport!
    const p2StartTop = this.height * 0.26;
    const p2 = THREE.MathUtils.clamp((p2StartTop - slotRect.top) / (this.height * 0.42), 0, 1);

    // Notify hero engine to hide its matching loose resting bangles once p1 launches!
    const shouldDetach = p1 > 0.03;
    if (shouldDetach !== this.detachedState) {
      this.detachedState = shouldDetach;
      this.onDetachChange?.(shouldDetach);
    }

    if (p1 <= 0.005) {
      this.pairGroup.visible = false;
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }

    this.pairGroup.visible = true;

    // Switch z-index: front (`z-30`) while flying & docking in slot, back (`z-0`) while watermark!
    const nextLayer: "front" | "back" = p2 > 0.14 ? "back" : "front";
    if (nextLayer !== this.targetZLayer) {
      this.targetZLayer = nextLayer;
      this.container.style.zIndex = nextLayer === "back" ? "0" : "30";
    }

    const e1 = easeInOutCubic(p1);
    const e2 = easeOutCubic(p2);

    const pStart = this.pxToWorld(originPxX, originPxY);
    const pSlot = this.pxToWorld(slotPxX, slotPxY);
    const pWm = this.pxToWorld(wmPxX, wmPxY);

    // Phase 1 curved 3D Bezier flight arc (sweeps subtly left-outward so it dances dramatically across screen!)
    const midCtrl = new THREE.Vector2(
      THREE.MathUtils.lerp(pStart.x, pSlot.x, 0.45) - (isDesktop ? 0.9 : 0.35),
      THREE.MathUtils.lerp(pStart.y, pSlot.y, 0.45) + 0.35,
    );
    const inv = 1 - e1;
    const flightX = inv * inv * pStart.x + 2 * inv * e1 * midCtrl.x + e1 * e1 * pSlot.x;
    const flightY = inv * inv * pStart.y + 2 * inv * e1 * midCtrl.y + e1 * e1 * pSlot.y;
    const flightZ = Math.sin(e1 * Math.PI) * 1.65;

    // Blend Phase 1 (Flight→Slot) smoothly into Phase 2 (Slot→Background Watermark)
    const wmDriftY = Math.sin(this.smoothScroll * 0.0022) * 0.35;
    const wmDriftX = Math.cos(this.smoothScroll * 0.0018) * 0.25;
    const posX = THREE.MathUtils.lerp(flightX, pWm.x + wmDriftX, e2);
    const posY = THREE.MathUtils.lerp(flightY, pWm.y + wmDriftY, e2);
    const posZ = THREE.MathUtils.lerp(flightZ, -0.6, e2);

    const pxDiam1 = THREE.MathUtils.lerp(originSizePx, slotSizePx, e1);
    const pxDiam = THREE.MathUtils.lerp(pxDiam1, wmSizePx, e2);
    const scale = pxDiam * this.worldPerPx;

    this.pairGroup.position.set(posX, posY, posZ);
    this.pairGroup.scale.setScalar(scale);

    // True dynamic 3D tumbling during flight, calm badge poise in slot, majestic slow parallax spin as watermark!
    const flightSpinY = Math.sin(e1 * Math.PI) * Math.PI * 1.45;
    const flightSpinX = Math.sin(e1 * Math.PI) * 0.65;
    const dockBreathing = Math.sin(this.elapsed * 1.35) * 0.08 * (1 - e2);
    const wmSpinY = this.smoothScroll * 0.0016 + this.elapsed * 0.12;
    const wmSpinX = 0.22 + Math.sin(this.smoothScroll * 0.0012) * 0.18;

    this.pairGroup.rotation.set(
      THREE.MathUtils.lerp(flightSpinX + dockBreathing * 0.5, wmSpinX, e2),
      THREE.MathUtils.lerp(flightSpinY + Math.sin(this.elapsed * 0.9) * 0.12, wmSpinY, e2),
      THREE.MathUtils.lerp(Math.sin(e1 * Math.PI) * -0.45, -0.18 + this.smoothScroll * 0.0004, e2),
    );

    // Subtle relative counter-drift between the two bangles so they truly feel like TWO separate 3D pieces!
    const sep = Math.sin(e1 * Math.PI) * 0.22 + e2 * 0.18;
    this.primaryBangle.position.set(-0.14 - sep * 0.5, 0.02 + sep * 0.28, 0.05 + sep * 0.22);
    this.goldBangle.position.set(0.16 + sep * 0.5, -0.05 - sep * 0.22, -0.06 - sep * 0.18);

    // Sync live hero colors & finish (Glass / Velvet / Gold)
    this.tmpPrimary.set(this.preset.primaryColor);
    this.tmpAccent.set(this.preset.accentColor);
    this.tmpSheen.copy(this.tmpPrimary).lerp(new THREE.Color("#FFFFFF"), 0.22);

    const fadeIn = THREE.MathUtils.clamp(p1 * 6.5, 0, 1);
    const baseOpacity = this.finish === "glass" ? 0.90 : 1.0;
    const wmOpacity = 0.14;
    const targetPrimaryOpacity = fadeIn * THREE.MathUtils.lerp(baseOpacity, wmOpacity, e2);
    const targetGoldOpacity = fadeIn * THREE.MathUtils.lerp(1.0, 0.17, e2);

    this.primaryMat.color.lerp(this.tmpPrimary, lerp);
    this.primaryMat.opacity = THREE.MathUtils.lerp(this.primaryMat.opacity, targetPrimaryOpacity, lerp);
    this.primaryMat.roughness = THREE.MathUtils.lerp(
      this.primaryMat.roughness,
      this.finish === "velvet" ? 0.90 : this.finish === "metallic" ? 0.22 : 0.07,
      lerp,
    );
    this.primaryMat.metalness = THREE.MathUtils.lerp(
      this.primaryMat.metalness,
      this.finish === "velvet" ? 0.02 : this.finish === "metallic" ? 0.92 : 0.12,
      lerp,
    );
    this.primaryMat.clearcoat = THREE.MathUtils.lerp(
      this.primaryMat.clearcoat,
      this.finish === "velvet" ? 0.0 : this.finish === "metallic" ? 0.55 : 1.0,
      lerp,
    );
    this.primaryMat.sheen = THREE.MathUtils.lerp(this.primaryMat.sheen, this.finish === "velvet" ? 0.52 : 0.0, lerp);
    this.primaryMat.sheenColor.lerp(this.tmpSheen, lerp);

    this.goldMat.color.lerp(this.tmpAccent, lerp);
    this.goldMat.opacity = THREE.MathUtils.lerp(this.goldMat.opacity, targetGoldOpacity, lerp);

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.handleResize);
    this.primaryBangle.geometry.dispose();
    this.goldBangle.geometry.dispose();
    this.primaryMat.dispose();
    this.goldMat.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
