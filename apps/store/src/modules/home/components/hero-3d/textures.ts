import * as THREE from "three";

/**
 * Generates a warm boutique light-tent PMREM environment texture procedurally
 * (zero HDR network downloads) so glass bangles, pearls, and brushed brass
 * exhibit crisp editorial specular highlights on warm cream linen.
 */
export function createWarmStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#F4EDE3");

  const addPanel = (
    color: string,
    intensity: number,
    size: [number, number],
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1]);
    const c = new THREE.Color(color).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Balanced warm linen softbox (keeps jewel tones deep & saturated, never chalky)
  addPanel("#FFF5E6", 1.15, [14, 10], [0, 8, 2]);
  // Key side window light for sharp glass bangle edge highlights
  addPanel("#FFEED1", 1.85, [6, 8], [9, 3.5, 6]);
  // Soft warm left bounce
  addPanel("#EFE5D8", 0.72, [7, 9], [-9, 2, 5]);
  // Warm antique brass floor bounce
  addPanel("#CBB089", 0.55, [18, 18], [0, -7, 0]);
  // Deep plum back bounce for rich internal glass reflection
  addPanel("#4E1B2A", 0.85, [12, 7], [-2, 1, -10]);
  // Crisp thin specular kicker stripes for real glass & crystal sparkle
  addPanel("#FFFFFF", 3.6, [1.2, 8], [5.8, 4.5, 8]);
  addPanel("#FFE4B0", 2.6, [1.1, 7], [-5.4, -1.2, 7.5]);

  const rt = pmrem.fromScene(envScene, 0.03);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (obj.material instanceof THREE.Material) obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

/**
 * Generates procedural diagonal silk-thread bump & roughness maps for Resham bangles.
 */
export function createReshamSilkTextures(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (bCtx && rCtx) {
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#5a5a5a";
    rCtx.fillRect(0, 0, size, size);

    for (let i = -size; i < size * 2; i += 4) {
      const shimmer = 140 + Math.round(60 * Math.sin(i * 0.17));
      bCtx.strokeStyle = `rgb(${shimmer},${shimmer},${shimmer})`;
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i + 48, size);
      bCtx.stroke();

      const rVal = 65 + Math.round(45 * Math.cos(i * 0.23));
      rCtx.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.lineWidth = 1.6;
      rCtx.beginPath();
      rCtx.moveTo(i, 0);
      rCtx.lineTo(i + 48, size);
      rCtx.stroke();
    }
  }

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(8, 2);

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(8, 2);

  return { bump, roughness };
}

/**
 * Generates subtle micro-grain bump texture for matte velvet bangles.
 */
export function createVelvetBumpTexture(): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const img = ctx.createImageData(size, size);
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 90 + Math.round(rand() * 115);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

/**
 * Generates fine circumferential brushed-metal bump texture for brass spacer rings.
 */
export function createBrushedBrassTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 1) {
      const lum = 105 + Math.round(48 * Math.sin(y * 1.9 + Math.cos(y * 0.41)));
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 1);
  return tex;
}

/**
 * Creates a soft warm radial shadow disc beneath the floating composition.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(44, 24, 29, 0.24)");
    grad.addColorStop(0.45, "rgba(68, 42, 34, 0.11)");
    grad.addColorStop(1, "rgba(250, 248, 245, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}
