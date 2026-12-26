import * as THREE from "three";
import type { AtelierLook } from "./atelier-looks";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Full-bleed WebGL 3D Lookbook Morph Shader:
 * - True object-cover aspect-ratio mapping with smooth camera zoom/focus (e.g. wrist close-up for Bangles)
 * - Subtle pointer-driven 3D depth parallax weighted toward the model (right-center)
 * - Smooth diagonal flowing silk-wave refraction + antique gold zari shimmer sweep during transitions
 * - Gentle ambient light breathing so the hero feels alive at 60fps
 */
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexFrom;
  uniform sampler2D uTexTo;
  uniform vec2 uImgSize;
  uniform vec2 uCanvasSize;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uZoom;
  uniform vec2 uFocus;
  uniform vec3 uGlowColor;
  uniform float uBreath;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 imgSize, vec2 canvasSize, float zoom, vec2 focus) {
    float canvasAspect = canvasSize.x / max(canvasSize.y, 1.0);
    float imgAspect = imgSize.x / max(imgSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (canvasAspect > imgAspect) {
      scale.y = imgAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / imgAspect;
    }
    vec2 zoomed = scale / max(zoom, 1.0);
    vec2 centered = (uv - 0.5) * zoomed + focus;
    // Clamp gracefully within image bounds so edges never stretch/tear
    vec2 halfSpan = zoomed * 0.5;
    vec2 minC = halfSpan;
    vec2 maxC = 1.0 - halfSpan;
    vec2 safeFocus = vec2(
      minC.x <= maxC.x ? clamp(focus.x, minC.x, maxC.x) : 0.5,
      minC.y <= maxC.y ? clamp(focus.y, minC.y, maxC.y) : 0.5
    );
    return (uv - 0.5) * zoomed + safeFocus;
  }

  void main() {
    // 1. Subtle 3D tilt/depth parallax weighted more strongly over the right-side model
    float depthMask = smoothstep(0.12, 0.72, vUv.x) * 0.75 + 0.25;
    vec2 parallaxOffset = uPointer * vec2(-0.018, -0.012) * depthMask;

    // Gentle living camera drift
    float effZoom = uZoom + sin(uTime * 0.55) * 0.012 * uBreath;
    vec2 baseUv = coverUv(vUv + parallaxOffset, uImgSize, uCanvasSize, effZoom, uFocus);

    // 2. Flowing diagonal silk-ripple wave during garment/bangle morph
    float t = uProgress;
    float wavePhase = vUv.x * 0.85 - vUv.y * 0.42;
    float ripple = sin(vUv.y * 18.0 + uTime * 3.0 - t * 6.0) * 0.022
                 + cos(vUv.x * 14.0 - uTime * 2.2) * 0.01;
    float sweepPos = mix(-0.65, 1.25, t);
    float dist = wavePhase - sweepPos + ripple;
    float mask = smoothstep(0.16, -0.16, dist);

    // Mid-transition 3D silk refraction displacement (peaks at t=0.5, zero at rest)
    float morphEnv = sin(clamp(t, 0.0, 1.0) * 3.14159265);
    vec2 warpFrom = vec2(
      sin(vUv.y * 16.0 + t * 5.0) * 0.028,
      cos(vUv.x * 12.0 + t * 4.0) * 0.018
    ) * morphEnv * (1.0 - mask);
    vec2 warpTo = vec2(
      -sin(vUv.y * 16.0 - t * 5.0) * 0.024,
      cos(vUv.x * 12.0 - t * 4.0) * 0.016
    ) * morphEnv * mask;

    vec4 colFrom = texture2D(uTexFrom, clamp(baseUv + warpFrom, 0.002, 0.998));
    vec4 colTo = texture2D(uTexTo, clamp(baseUv + warpTo, 0.002, 0.998));

    vec3 color = mix(colFrom.rgb, colTo.rgb, mask);

    // 3. Luminous gold-zari edge ribbon travelling along the morph crest
    float crest = exp(-pow(dist * 9.5, 2.0)) * morphEnv;
    color += uGlowColor * crest * 0.42;

    // 4. Delicate pointer-driven warm studio sheen across silk/glass highlights
    vec2 sheenPos = vec2(0.68 + uPointer.x * 0.22, 0.5 + uPointer.y * 0.2);
    float specGlow = exp(-length((vUv - sheenPos) * vec2(1.4, 1.9)) * 2.6);
    float lum = dot(color, vec3(0.299, 0.587, 0.114));
    color += uGlowColor * specGlow * 0.045 * smoothstep(0.15, 0.85, lum);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface AtelierSceneCallbacks {
  onFirstFrame?: () => void;
  onFallback?: () => void;
}

export class AtelierMorphScene {
  private readonly container: HTMLElement;
  private readonly callbacks: AtelierSceneCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.OrthographicCamera;
  private readonly uniforms: {
    uTexFrom: { value: THREE.Texture };
    uTexTo: { value: THREE.Texture };
    uImgSize: { value: THREE.Vector2 };
    uCanvasSize: { value: THREE.Vector2 };
    uProgress: { value: number };
    uTime: { value: number };
    uPointer: { value: THREE.Vector2 };
    uZoom: { value: number };
    uFocus: { value: THREE.Vector2 };
    uGlowColor: { value: THREE.Color };
    uBreath: { value: number };
  };
  private readonly dustPoints: THREE.Points;
  private readonly textureCache = new Map<string, THREE.Texture>();
  private readonly loader = new THREE.TextureLoader();

  private activeLook: AtelierLook;
  private isTransitioning = false;
  private transitionProgress = 1;
  private targetPointer = new THREE.Vector2(0, 0);
  private currentPointer = new THREE.Vector2(0, 0);
  private targetZoom = 1;
  private currentZoom = 1;
  private targetFocus = new THREE.Vector2(0.66, 0.5);
  private currentFocus = new THREE.Vector2(0.66, 0.5);
  private targetGlow = new THREE.Color("#C89B4E");
  private scrollBoost = 0;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private inView = true;
  private firstFrameFired = false;
  private disposed = false;
  private reducedMotion = false;
  private pendingLookId: string | null = null;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  constructor(
    container: HTMLElement,
    initialLook: AtelierLook,
    allLooks: readonly AtelierLook[],
    callbacks: AtelierSceneCallbacks = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.activeLook = initialLook;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 1.75));
    this.renderer.setSize(width, height);
    // True-to-photo gamma output (avoid double-darkening via linear-to-sRGB mismatch)
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor("#FAF8F5", 1);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const placeholder = new THREE.DataTexture(new Uint8Array([250, 248, 245, 255]), 1, 1);
    placeholder.needsUpdate = true;

    this.uniforms = {
      uTexFrom: { value: placeholder },
      uTexTo: { value: placeholder },
      uImgSize: { value: new THREE.Vector2(1376, 768) },
      uCanvasSize: { value: new THREE.Vector2(width, height) },
      uProgress: { value: 1 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uZoom: { value: initialLook.zoom },
      uFocus: { value: new THREE.Vector2(initialLook.focusX, initialLook.focusY) },
      uGlowColor: { value: new THREE.Color(initialLook.glowColor) },
      uBreath: { value: this.reducedMotion ? 0 : 1 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    this.scene.add(new THREE.Mesh(quadGeo, quadMat));

    // Delicate antique gold ambient shimmer dust across the warm studio light
    this.dustPoints = this.createDustLayer();
    this.scene.add(this.dustPoints);

    const isNarrowInit = width < 640;
    const initFocusX = isNarrowInit ? 0.65 : initialLook.focusX;
    const initFocusY = isNarrowInit ? 0.62 : initialLook.focusY;
    this.targetZoom = initialLook.zoom;
    this.currentZoom = initialLook.zoom;
    this.targetFocus.set(initFocusX, initFocusY);
    this.currentFocus.set(initFocusX, initFocusY);
    this.uniforms.uFocus.value.set(initFocusX, initFocusY);
    this.targetGlow.set(initialLook.glowColor);

    // Load initial look first, then silently preload all unique looks in background
    this.loadTexture(initialLook.image)
      .then((tex) => {
        if (this.disposed) return;
        this.uniforms.uTexFrom.value = tex;
        this.uniforms.uTexTo.value = tex;
        const img = tex.image as HTMLImageElement | undefined;
        if (img?.naturalWidth && img?.naturalHeight) {
          this.uniforms.uImgSize.value.set(img.naturalWidth, img.naturalHeight);
        }
        if (!this.firstFrameFired) {
          this.firstFrameFired = true;
          this.callbacks.onFirstFrame?.();
        }
        // Preload remaining unique images smoothly
        const uniqueUrls = Array.from(new Set(allLooks.map((l) => l.image)));
        for (const url of uniqueUrls) {
          if (url !== initialLook.image) void this.loadTexture(url).catch(() => undefined);
        }
      })
      .catch(() => {
        if (!this.disposed) this.callbacks.onFallback?.();
      });

    window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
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

  private createDustLayer(): THREE.Points {
    const count = 38;
    const pos = new Float32Array(count * 3);
    let seed = 77;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 2.0;
      pos[i * 3 + 1] = (rand() - 0.5) * 2.0;
      pos[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: "#C9A154",
      size: 2.8,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.34,
      depthTest: false,
    });
    return new THREE.Points(geo, mat);
  }

  private loadTexture(url: string): Promise<THREE.Texture> {
    const cached = this.textureCache.get(url);
    if (cached) return Promise.resolve(cached);
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          this.textureCache.set(url, tex);
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
  }

  public setLook(look: AtelierLook): void {
    if (look.id === this.activeLook.id) return;
    this.activeLook = look;
    this.pendingLookId = look.id;

    // Default mobile framing shows her full face nicely inside upper half
    const isNarrow = this.container.clientWidth < 640;
    this.targetZoom = look.category === "bangles" ? (isNarrow ? 1.55 : look.zoom) : isNarrow ? 1.0 : look.zoom;
    this.targetFocus.set(isNarrow ? 0.65 : look.focusX, isNarrow ? (look.category === "bangles" ? 0.34 : 0.62) : look.focusY);
    this.targetGlow.set(look.glowColor);

    this.loadTexture(look.image)
      .then((nextTex) => {
        if (this.disposed || this.pendingLookId !== look.id) return;
        const img = nextTex.image as HTMLImageElement | undefined;
        if (img?.naturalWidth && img?.naturalHeight) {
          this.uniforms.uImgSize.value.set(img.naturalWidth, img.naturalHeight);
        }
        if (nextTex === this.uniforms.uTexTo.value) {
          // Same image (e.g. Sharee -> Bangles wrist zoom) — just glide smoothly!
          this.isTransitioning = false;
          this.transitionProgress = 1;
          this.uniforms.uProgress.value = 1;
          return;
        }
        this.uniforms.uTexFrom.value = this.uniforms.uTexTo.value;
        this.uniforms.uTexTo.value = nextTex;
        this.transitionProgress = this.reducedMotion ? 1 : 0;
        this.uniforms.uProgress.value = this.transitionProgress;
        this.isTransitioning = !this.reducedMotion;
      })
      .catch(() => {
        // Silently keep current look
      });
  }

  public setScrollProgress(progress: number): void {
    this.scrollBoost = Math.min(1, Math.max(0, progress));
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    this.targetPointer.set(THREE.MathUtils.clamp(nx, -1, 1), THREE.MathUtils.clamp(ny, -1, 1));
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onFallback?.();
  };

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 320);
    const h = Math.max(this.container.clientHeight, 320);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.25 : 1.75));
    this.renderer.setSize(w, h);
    this.uniforms.uCanvasSize.value.set(w, h);
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    if (!this.inView) {
      this.rafId = null;
      return;
    }

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    if (!this.reducedMotion) this.elapsed += dt;

    // Silky spring interpolation for 3D tilt, zoom, focus & transition crest
    const pLerp = 1 - Math.exp(-5.5 * dt);
    const camLerp = 1 - Math.exp(-4.2 * dt);

    this.currentPointer.lerp(this.targetPointer, pLerp);
    this.currentZoom = THREE.MathUtils.lerp(
      this.currentZoom,
      this.targetZoom + this.scrollBoost * 0.14,
      camLerp,
    );
    this.currentFocus.lerp(this.targetFocus, camLerp);

    if (this.isTransitioning) {
      this.transitionProgress = Math.min(1, this.transitionProgress + dt * 1.18);
      // Smooth cubic ease-in-out
      const t = this.transitionProgress;
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.uniforms.uProgress.value = eased;
      if (this.transitionProgress >= 1) {
        this.isTransitioning = false;
      }
    }

    this.uniforms.uTime.value = this.elapsed;
    this.uniforms.uPointer.value.copy(this.currentPointer);
    this.uniforms.uZoom.value = this.currentZoom;
    this.uniforms.uFocus.value.copy(this.currentFocus);
    this.uniforms.uGlowColor.value.lerp(this.targetGlow, pLerp);

    // Subtle floating gold dust drift
    this.dustPoints.position.x = this.currentPointer.x * 0.04;
    this.dustPoints.position.y = Math.sin(this.elapsed * 0.3) * 0.03 + this.currentPointer.y * 0.03;
    (this.dustPoints.material as THREE.PointsMaterial).color.lerp(this.targetGlow, pLerp);

    this.renderer.render(this.scene, this.camera);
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
    window.removeEventListener("pointermove", this.handlePointerMove);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost, false);

    this.textureCache.forEach((t) => t.dispose());
    this.textureCache.clear();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
