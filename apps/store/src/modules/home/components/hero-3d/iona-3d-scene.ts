import * as THREE from "three";
import type { HeroAtelierPreset } from "./presets";
import { createShareeSilkMaterial } from "./sharee-shader";
import {
  createBrushedBrassTexture,
  createReshamSilkTextures,
  createSoftShadowTexture,
  createVelvetBumpTexture,
  createWarmStudioEnvironment,
} from "./textures";

export interface IonaHero3DCallbacks {
  onFirstFrame?: () => void;
  onContextLost?: () => void;
}

interface BangleInstance {
  mesh: THREE.Group;
  kind: "glass" | "accent" | "spacer";
  baseY: number;
  explodeY: number;
  explodeRadial: THREE.Vector3;
  baseTiltX: number;
  baseTiltZ: number;
  explodeSpin: number;
}

/**
 * Generates an authentic chamfered glass bangle cross-section via LatheGeometry:
 * flat glossy inner rim for wearing comfort, domed faceted outer profile.
 */
function createBangleGeometry(
  innerRadius: number,
  thickness: number,
  height: number,
  radialSegments = 72,
): THREE.LatheGeometry {
  const halfH = height * 0.5;
  const rIn = innerRadius;
  const rOut = innerRadius + thickness;
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(rIn, -halfH * 0.78),
    new THREE.Vector2(rIn + thickness * 0.12, -halfH * 0.96),
    new THREE.Vector2(rIn + thickness * 0.48, -halfH),
    new THREE.Vector2(rOut - thickness * 0.18, -halfH * 0.72),
    new THREE.Vector2(rOut, -halfH * 0.25),
    new THREE.Vector2(rOut, halfH * 0.25),
    new THREE.Vector2(rOut - thickness * 0.18, halfH * 0.72),
    new THREE.Vector2(rIn + thickness * 0.48, halfH),
    new THREE.Vector2(rIn + thickness * 0.12, halfH * 0.96),
    new THREE.Vector2(rIn, halfH * 0.78),
    new THREE.Vector2(rIn, -halfH * 0.78),
  ];
  const geo = new THREE.LatheGeometry(profile, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

function createPearlAndStoneRing(
  bangleRadius: number,
  pearlMat: THREE.MeshPhysicalMaterial,
  stoneMat: THREE.MeshPhysicalMaterial,
  settingMat: THREE.MeshStandardMaterial,
  pearlCount: number,
): THREE.Group {
  const group = new THREE.Group();
  const pearlGeo = new THREE.SphereGeometry(0.042, 14, 12);
  const stoneGeo = new THREE.OctahedronGeometry(0.038, 0);
  const settingGeo = new THREE.CylinderGeometry(0.052, 0.044, 0.022, 8);

  const pearls = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlCount);
  const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, pearlCount);
  const settings = new THREE.InstancedMesh(settingGeo, settingMat, pearlCount * 2);

  const dummy = new THREE.Object3D();
  const radial = new THREE.Vector3();
  let settingIdx = 0;

  for (let i = 0; i < pearlCount; i += 1) {
    const angleP = (i / pearlCount) * Math.PI * 2;
    radial.set(Math.cos(angleP), 0, Math.sin(angleP));

    // Ivory seed pearl
    dummy.position.copy(radial).multiplyScalar(bangleRadius + 0.028);
    dummy.rotation.set(0, -angleP, Math.PI / 2);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    pearls.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(radial).multiplyScalar(bangleRadius + 0.01);
    dummy.scale.set(1, 0.8, 1);
    dummy.updateMatrix();
    settings.setMatrixAt(settingIdx++, dummy.matrix);

    // Champagne crystal stone offset between pearls
    const angleS = angleP + Math.PI / pearlCount;
    radial.set(Math.cos(angleS), 0, Math.sin(angleS));
    dummy.position.copy(radial).multiplyScalar(bangleRadius + 0.029);
    dummy.rotation.set(angleS, angleS * 0.5, Math.PI / 4);
    dummy.scale.set(1.02, 0.62, 1.02);
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(radial).multiplyScalar(bangleRadius + 0.01);
    dummy.rotation.set(0, -angleS, Math.PI / 2);
    dummy.scale.set(0.92, 0.85, 0.92);
    dummy.updateMatrix();
    settings.setMatrixAt(settingIdx++, dummy.matrix);
  }

  pearls.instanceMatrix.needsUpdate = true;
  stones.instanceMatrix.needsUpdate = true;
  settings.instanceMatrix.needsUpdate = true;

  group.add(settings, pearls, stones);
  return group;
}

export class IonaHero3DScene {
  private readonly container: HTMLElement;
  private readonly callbacks: IonaHero3DCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envTexture: THREE.Texture;

  private readonly rootGroup = new THREE.Group();
  private readonly bangleStackGroup = new THREE.Group();
  private readonly shareeMesh: THREE.Mesh;
  private readonly shadowMesh: THREE.Mesh;
  private readonly dustPoints: THREE.Points;
  private readonly bangles: BangleInstance[] = [];
  private readonly pearlRings: THREE.Group[] = [];

  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly accentMat: THREE.MeshPhysicalMaterial;
  private readonly spacerMat: THREE.MeshStandardMaterial;
  private readonly pearlMat: THREE.MeshPhysicalMaterial;
  private readonly stoneMat: THREE.MeshPhysicalMaterial;
  private readonly shareeShader = createShareeSilkMaterial();

  private readonly reshamTex: { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture };
  private readonly velvetBump: THREE.CanvasTexture;
  private readonly brassBump: THREE.CanvasTexture;
  private readonly shadowTex: THREE.CanvasTexture;

  // Target states for silky spring interpolation
  private targetPreset: HeroAtelierPreset;
  private targetExplode = 0;
  private currentExplode = 0;
  private targetScroll = 0;
  private currentScroll = 0;
  private targetWeaveType = 2;
  private targetPearlOpacity = 1;

  // Pointer drag inertia state
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private dragRotY = -0.32;
  private dragRotX = 0.24;
  private targetRotY = -0.32;
  private targetRotX = 0.24;
  private velRotY = 0;
  private velRotX = 0;

  // Lifecycle & perf
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private elapsed = 0;
  private inView = true;
  private firstFrameFired = false;
  private disposed = false;
  private reducedMotion = false;
  private isCompact = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  // Reusable color targets (zero per-frame allocations)
  private readonly tmpColor = new THREE.Color();
  private readonly targetGlassColor = new THREE.Color();
  private readonly targetAccentColor = new THREE.Color();
  private readonly targetAccentSheen = new THREE.Color();
  private readonly targetSpacerColor = new THREE.Color();
  private readonly targetPearlColor = new THREE.Color();
  private readonly targetStoneColor = new THREE.Color();
  private readonly targetSilkBase = new THREE.Color();
  private readonly targetSilkShadow = new THREE.Color();
  private readonly targetSilkSheen = new THREE.Color();
  private readonly targetZariColor = new THREE.Color();

  constructor(
    container: HTMLElement,
    initialPreset: HeroAtelierPreset,
    callbacks: IonaHero3DCallbacks = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.targetPreset = initialPreset;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.touchAction = "pan-y";
    this.renderer.domElement.style.cursor = "grab";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTexture = createWarmStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    this.camera.position.set(0.0, 0.55, 6.9);

    // Balanced warm boutique lighting (preserves deep jewel saturation)
    const hemi = new THREE.HemisphereLight("#FFF6EA", "#CDB69B", 0.55);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight("#FFF0D8", 1.55);
    key.position.set(5.5, 6.0, 6.2);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight("#EEDDE2", 0.42);
    fill.position.set(-5.0, 1.5, 4.0);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight("#D9AE62", 1.05);
    rim.position.set(-2.5, 4.2, -5.5);
    this.scene.add(rim);

    // Procedural textures
    this.reshamTex = createReshamSilkTextures();
    this.velvetBump = createVelvetBumpTexture();
    this.brassBump = createBrushedBrassTexture();
    this.shadowTex = createSoftShadowTexture();

    // Shared PBR materials tuned for rich deep jewel tones on warm cream linen
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.glassColor),
      roughness: initialPreset.glassRoughness,
      metalness: initialPreset.glassMetalness,
      transparent: true,
      opacity: initialPreset.glassOpacity,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.25,
      iridescenceIOR: 1.38,
      envMapIntensity: 0.95,
      reflectivity: 0.95,
    });

    this.accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.accentColor),
      roughness: initialPreset.accentRoughness,
      metalness: initialPreset.accentMetalness,
      bumpMap: this.reshamTex.bump,
      bumpScale: 0.015,
      roughnessMap: this.reshamTex.roughness,
      sheen: initialPreset.accentSheen,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(initialPreset.accentSheenColor),
      envMapIntensity: initialPreset.accentEnvIntensity,
    });

    this.spacerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialPreset.spacerColor),
      roughness: 0.26,
      metalness: 0.94,
      bumpMap: this.brassBump,
      bumpScale: 0.008,
      envMapIntensity: 1.25,
    });

    this.pearlMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.pearlTint),
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.85,
      iridescence: 0.45,
      iridescenceIOR: 1.42,
      transparent: true,
      opacity: initialPreset.showPearls ? 1 : 0,
      envMapIntensity: 0.9,
    });

    this.stoneMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialPreset.stoneTint),
      roughness: 0.06,
      metalness: 0.16,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: initialPreset.showPearls ? 1 : 0,
    });

    // Build flowing 3D Silk Sharee Pallu drape
    const shareeGeo = new THREE.PlaneGeometry(8.8, 2.65, 96, 28);
    this.shareeMesh = new THREE.Mesh(shareeGeo, this.shareeShader.material);
    this.shareeMesh.position.set(0.15, 0.06, -0.95);
    this.shareeMesh.rotation.set(0.12, -0.2, -0.24);
    this.rootGroup.add(this.shareeMesh);

    // Build 18-piece layered chamfered bangle stack
    this.buildBangleStack();
    this.bangleStackGroup.rotation.set(this.dragRotX, this.dragRotY, -0.24);
    this.rootGroup.add(this.bangleStackGroup);

    // Soft grounded shadow halo below the floating stack
    const shadowGeo = new THREE.PlaneGeometry(4.8, 3.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.set(0, -1.78, -0.1);
    this.rootGroup.add(this.shadowMesh);

    // Subtle floating antique gold zari shimmer motes
    this.dustPoints = this.createZariDust();
    this.rootGroup.add(this.dustPoints);

    this.updateCompositionLayout(width);
    this.scene.add(this.rootGroup);

    // Seed initial shader/target values cleanly
    this.applyPresetTargets(initialPreset, true);

    // Event wiring
    this.renderer.domElement.addEventListener("pointerdown", this.handlePointerDown);
    window.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.handlePointerUp);
    window.addEventListener("pointercancel", this.handlePointerUp);
    this.renderer.domElement.addEventListener("webglcontextlost", this.handleContextLost, false);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.inView = entries.some((entry) => entry.isIntersecting);
        if (this.inView && this.rafId === null && !this.disposed) {
          this.lastFrameTime = performance.now();
          this.rafId = requestAnimationFrame(this.tick);
        }
      },
      { threshold: 0.02 },
    );
    this.intersectionObserver.observe(container);

    this.lastFrameTime = performance.now();
    this.tick(this.lastFrameTime);
  }

  private buildBangleStack(): void {
    const innerR = 1.12;
    const glassGeo = createBangleGeometry(innerR, 0.125, 0.092, 72);
    const accentGeo = createBangleGeometry(innerR, 0.132, 0.118, 72);
    const spacerGeo = createBangleGeometry(innerR + 0.008, 0.105, 0.042, 72);

    // Curated 17-piece symmetrical stack composition
    const pattern: Array<"glass" | "accent" | "spacer"> = [
      "spacer",
      "glass",
      "accent",
      "glass",
      "spacer",
      "glass",
      "accent",
      "glass",
      "spacer",
      "glass",
      "accent",
      "glass",
      "spacer",
      "glass",
      "accent",
      "glass",
      "spacer",
    ];

    const pitch = 0.098;
    const mid = (pattern.length - 1) * 0.5;

    pattern.forEach((kind, idx) => {
      const offset = idx - mid;
      const baseY = offset * pitch;
      const group = new THREE.Group();

      let mesh: THREE.Mesh;
      if (kind === "glass") {
        mesh = new THREE.Mesh(glassGeo, this.glassMat);
      } else if (kind === "accent") {
        mesh = new THREE.Mesh(accentGeo, this.accentMat);
        // Add bridal pearl & champagne crystal ring on center-adjacent accent bangles
        if (idx === 2 || idx === 6 || idx === 10 || idx === 14) {
          const pearlRing = createPearlAndStoneRing(
            innerR + 0.125,
            this.pearlMat,
            this.stoneMat,
            this.spacerMat,
            idx === 6 || idx === 10 ? 18 : 14,
          );
          group.add(pearlRing);
          this.pearlRings.push(pearlRing);
        }
      } else {
        mesh = new THREE.Mesh(spacerGeo, this.spacerMat);
      }
      group.add(mesh);

      // Exploded radial fan separates Glass, Accent, and Spacer layers clearly in 3D space
      const radialAngle = idx * 0.85;
      const radialDist = kind === "spacer" ? 0.52 : kind === "accent" ? 0.34 : 0.18;
      const explodeRadial = new THREE.Vector3(
        Math.cos(radialAngle) * radialDist,
        0,
        Math.sin(radialAngle) * radialDist,
      );

      group.position.set(0, baseY, 0);
      this.bangleStackGroup.add(group);
      this.bangles.push({
        mesh: group,
        kind,
        baseY,
        explodeY: offset * 0.21,
        explodeRadial,
        baseTiltX: Math.sin(idx * 0.7) * 0.015,
        baseTiltZ: Math.cos(idx * 0.5) * 0.015,
        explodeSpin: (idx % 2 === 0 ? 1 : -1) * (0.28 + (idx % 3) * 0.08),
      });
    });
  }

  private createZariDust(): THREE.Points {
    const count = 48;
    const positions = new Float32Array(count * 3);
    let seed = 108;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 6.5;
      positions[i * 3 + 1] = (rand() - 0.5) * 3.8;
      positions[i * 3 + 2] = (rand() - 0.5) * 3.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: "#C9A154",
      size: 0.042,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private updateCompositionLayout(width: number): void {
    this.isCompact = width < 768;
    if (width >= 1024) {
      // Generous right placement so headline & subtitle never overlap the 3D bangle stack
      this.rootGroup.position.set(2.02, -0.05, 0);
      this.rootGroup.scale.setScalar(0.95);
    } else if (width >= 640) {
      this.rootGroup.position.set(1.25, -0.08, 0);
      this.rootGroup.scale.setScalar(0.8);
    } else {
      // Mobile: sits centered inside the dedicated upper canvas stage with generous margins
      this.rootGroup.position.set(0.0, -0.05, 0);
      this.rootGroup.scale.setScalar(0.72);
    }
  }

  public setPreset(preset: HeroAtelierPreset): void {
    this.targetPreset = preset;
    this.applyPresetTargets(preset, false);
  }

  public setExploded(exploded: boolean): void {
    this.targetExplode = exploded ? 1 : 0;
  }

  public setScrollProgress(progress: number): void {
    this.targetScroll = Math.min(1, Math.max(0, progress));
  }

  private applyPresetTargets(preset: HeroAtelierPreset, immediate: boolean): void {
    this.targetGlassColor.set(preset.glassColor);
    this.targetAccentColor.set(preset.accentColor);
    this.targetAccentSheen.set(preset.accentSheenColor);
    this.targetSpacerColor.set(preset.spacerColor);
    this.targetPearlColor.set(preset.pearlTint);
    this.targetStoneColor.set(preset.stoneTint);
    this.targetSilkBase.set(preset.silkBase);
    this.targetSilkShadow.set(preset.silkShadow);
    this.targetSilkSheen.set(preset.silkSheen);
    this.targetZariColor.set(preset.zariColor);
    this.targetWeaveType = preset.weaveType;
    this.targetPearlOpacity = preset.showPearls ? 1 : 0;

    // Immediately show/hide pearl rings cleanly when switching between bridal & matte/resham sets
    for (const ring of this.pearlRings) {
      ring.visible = preset.showPearls;
    }

    // Never toggle roughnessMap/bumpMap to null at runtime (avoids WebGL shader recompile blink).
    // Modulate bumpScale & roughness smoothly instead for instant 60fps transitions!
    this.accentMat.bumpScale =
      preset.accentMode === "velvet" ? 0.026 : preset.accentMode === "resham" ? 0.018 : 0.01;

    if (immediate) {
      this.glassMat.color.copy(this.targetGlassColor);
      this.glassMat.roughness = preset.glassRoughness;
      this.glassMat.metalness = preset.glassMetalness;
      this.glassMat.opacity = preset.glassOpacity;
      this.accentMat.color.copy(this.targetAccentColor);
      this.accentMat.sheenColor?.copy(this.targetAccentSheen);
      this.accentMat.sheen = preset.accentSheen;
      this.accentMat.roughness = preset.accentRoughness;
      this.accentMat.metalness = preset.accentMetalness;
      this.accentMat.envMapIntensity = preset.accentEnvIntensity;
      this.spacerMat.color.copy(this.targetSpacerColor);
      this.pearlMat.color.copy(this.targetPearlColor);
      this.pearlMat.opacity = this.targetPearlOpacity;
      this.stoneMat.color.copy(this.targetStoneColor);
      this.stoneMat.opacity = this.targetPearlOpacity;
      this.shareeShader.uniforms.uBaseColor.value.copy(this.targetSilkBase);
      this.shareeShader.uniforms.uShadowColor.value.copy(this.targetSilkShadow);
      this.shareeShader.uniforms.uSheenColor.value.copy(this.targetSilkSheen);
      this.shareeShader.uniforms.uZariColor.value.copy(this.targetZariColor);
      this.shareeShader.uniforms.uWeaveType.value = this.targetWeaveType;
    }
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor = "grabbing";
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.velRotY = dx * 0.0085;
    this.velRotX = dy * 0.0055;
    this.targetRotY += this.velRotY;
    this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + this.velRotX, -0.58, 0.92);
  };

  private handlePointerUp = (): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.renderer.domElement.style.cursor = "grab";
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 1.75));
    this.renderer.setSize(width, height);
    this.updateCompositionLayout(width);
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    if (!this.inView) {
      this.rafId = null;
      return;
    }

    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;
    const speed = this.reducedMotion ? 0.15 : 1.0;
    this.elapsed += dt * speed;

    const lerpRate = 1 - Math.exp(-5.2 * dt);
    const fastLerp = 1 - Math.exp(-8.5 * dt);

    // Smooth inertia when released + subtle boutique turntable float
    if (!this.isDragging) {
      this.targetRotY += this.velRotY;
      this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + this.velRotX, -0.58, 0.92);
      this.velRotY *= Math.exp(-4.8 * dt);
      this.velRotX *= Math.exp(-4.8 * dt);
      this.targetRotY += dt * 0.16 * speed;
    }

    this.dragRotY = THREE.MathUtils.lerp(this.dragRotY, this.targetRotY, fastLerp);
    this.dragRotX = THREE.MathUtils.lerp(this.dragRotX, this.targetRotX, fastLerp);

    // Spring-interpolate exploded view & scroll-driven camera dive
    this.currentExplode = THREE.MathUtils.lerp(this.currentExplode, this.targetExplode, lerpRate);
    this.currentScroll = THREE.MathUtils.lerp(this.currentScroll, this.targetScroll, lerpRate);

    // Material color & property morphing across presets
    const matLerp = 1 - Math.exp(-8.0 * dt);
    this.glassMat.color.lerp(this.targetGlassColor, matLerp);
    this.glassMat.roughness = THREE.MathUtils.lerp(
      this.glassMat.roughness,
      this.targetPreset.glassRoughness,
      matLerp,
    );
    this.glassMat.metalness = THREE.MathUtils.lerp(
      this.glassMat.metalness,
      this.targetPreset.glassMetalness,
      matLerp,
    );
    this.glassMat.opacity = THREE.MathUtils.lerp(
      this.glassMat.opacity,
      this.targetPreset.glassOpacity,
      matLerp,
    );
    this.accentMat.color.lerp(this.targetAccentColor, matLerp);
    this.accentMat.sheenColor?.lerp(this.targetAccentSheen, matLerp);
    this.accentMat.sheen = THREE.MathUtils.lerp(
      this.accentMat.sheen,
      this.targetPreset.accentSheen,
      matLerp,
    );
    this.accentMat.roughness = THREE.MathUtils.lerp(
      this.accentMat.roughness,
      this.targetPreset.accentRoughness,
      matLerp,
    );
    this.accentMat.metalness = THREE.MathUtils.lerp(
      this.accentMat.metalness,
      this.targetPreset.accentMetalness,
      matLerp,
    );
    this.accentMat.envMapIntensity = THREE.MathUtils.lerp(
      this.accentMat.envMapIntensity,
      this.targetPreset.accentEnvIntensity,
      matLerp,
    );
    this.spacerMat.color.lerp(this.targetSpacerColor, matLerp);

    this.pearlMat.color.lerp(this.targetPearlColor, matLerp);
    this.stoneMat.color.lerp(this.targetStoneColor, matLerp);
    const nextPearlOp = THREE.MathUtils.lerp(this.pearlMat.opacity, this.targetPearlOpacity, matLerp);
    this.pearlMat.opacity = nextPearlOp;
    this.stoneMat.opacity = nextPearlOp;

    // Silk sharee shader uniforms
    this.shareeShader.uniforms.uTime.value = this.elapsed;
    this.shareeShader.uniforms.uExplode.value = this.currentExplode;
    this.shareeShader.uniforms.uScroll.value = this.currentScroll;
    this.shareeShader.uniforms.uWeaveType.value = THREE.MathUtils.lerp(
      this.shareeShader.uniforms.uWeaveType.value,
      this.targetWeaveType,
      lerpRate,
    );
    this.shareeShader.uniforms.uBaseColor.value.lerp(this.targetSilkBase, lerpRate);
    this.shareeShader.uniforms.uShadowColor.value.lerp(this.targetSilkShadow, lerpRate);
    this.shareeShader.uniforms.uSheenColor.value.lerp(this.targetSilkSheen, lerpRate);
    this.shareeShader.uniforms.uZariColor.value.lerp(this.targetZariColor, lerpRate);

    // Subtle breathing motion on entire stack
    const floatY = Math.sin(this.elapsed * 0.9) * 0.065 * (1 - this.currentScroll * 0.4);
    this.bangleStackGroup.position.y = floatY;
    this.bangleStackGroup.rotation.set(
      this.dragRotX + Math.sin(this.elapsed * 0.55) * 0.03 + this.currentScroll * 0.25,
      this.dragRotY,
      -0.24 + this.currentExplode * 0.14 + this.currentScroll * 0.18,
    );

    // Exploded view fans each bangle smoothly along stack axis & radial offset
    for (const b of this.bangles) {
      const e = this.currentExplode;
      b.mesh.position.set(
        b.explodeRadial.x * e,
        THREE.MathUtils.lerp(b.baseY, b.explodeY, e),
        b.explodeRadial.z * e,
      );
      b.mesh.rotation.set(
        b.baseTiltX + e * 0.18 * Math.sin(this.elapsed * 0.7 + b.baseY * 3.0),
        e * b.explodeSpin + (this.elapsed * 0.06 * e),
        b.baseTiltZ + e * 0.1 * Math.cos(this.elapsed * 0.5 + b.baseY * 2.0),
      );
    }

    // Gentle parallax & scroll-driven camera glide toward/through the bangle arc
    const scrollEase = this.currentScroll * this.currentScroll * (3 - 2 * this.currentScroll);
    const baseZ = this.isCompact ? 7.6 : 6.95;
    const camZ = baseZ - scrollEase * 3.35 + this.currentExplode * 0.65;
    const camY = 0.56 - scrollEase * 0.35 + Math.sin(this.elapsed * 0.45) * 0.05;
    const camX = this.isCompact ? 0 : 0.35 + scrollEase * 1.15;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(
      this.isCompact ? 0 : 0.72,
      this.rootGroup.position.y * 0.5,
      -0.2,
    );

    // Ground shadow softens during explosion / scroll zoom
    const sMat = this.shadowMesh.material as THREE.MeshBasicMaterial;
    sMat.opacity = Math.max(0.2, 0.82 - this.currentExplode * 0.35 - scrollEase * 0.45);
    this.shadowMesh.scale.setScalar(1 + this.currentExplode * 0.28);

    // Delicate gold zari dust rotation
    this.dustPoints.rotation.y = this.elapsed * 0.04;
    this.dustPoints.position.y = Math.sin(this.elapsed * 0.35) * 0.12;

    this.tmpColor.copy(this.targetZariColor);
    (this.dustPoints.material as THREE.PointsMaterial).color.lerp(this.tmpColor, lerpRate);

    this.renderer.render(this.scene, this.camera);

    if (!this.firstFrameFired) {
      this.firstFrameFired = true;
      this.callbacks.onFirstFrame?.();
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.renderer.domElement.removeEventListener("pointerdown", this.handlePointerDown);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.handlePointerUp);
    window.removeEventListener("pointercancel", this.handlePointerUp);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost, false);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });

    this.reshamTex.bump.dispose();
    this.reshamTex.roughness.dispose();
    this.velvetBump.dispose();
    this.brassBump.dispose();
    this.shadowTex.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
