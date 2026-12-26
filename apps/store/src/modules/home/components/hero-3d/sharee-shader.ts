import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uExplode;
  uniform float uScroll;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Graceful S-curve drape wrapping behind and subtly arching beside the bangle stack
    float s = uv.x;
    float t = uv.y - 0.5;

    float wave1 = sin(s * 7.4 - uTime * 1.1 + t * 3.1) * 0.34;
    float wave2 = sin(s * 13.8 - uTime * 0.72 - t * 5.2) * 0.12;
    float ripple = cos(t * 9.0 + s * 4.6 - uTime * 0.85) * 0.09;

    // Natural gravity pleats converging slightly toward one shoulder
    float gather = 0.78 + 0.32 * sin(s * 3.14159);
    pos.y *= gather;
    pos.y += sin(s * 4.2 + 0.65) * 0.72 + uExplode * (t * 0.65);
    pos.z += (wave1 + wave2 + ripple) * (0.9 + 0.3 * sin(s * 3.14159));
    pos.z -= sin(s * 3.14159) * 0.45 + uExplode * 0.75 + uScroll * 0.35;

    // Approximate perturbed surface normal via finite difference on primary waves
    float dWaveDs = cos(s * 7.4 - uTime * 1.1 + t * 3.1) * 0.34 * 7.4
                  + cos(s * 13.8 - uTime * 0.72 - t * 5.2) * 0.12 * 13.8;
    float dWaveDt = cos(s * 7.4 - uTime * 1.1 + t * 3.1) * 0.34 * 3.1
                  - sin(t * 9.0 + s * 4.6 - uTime * 0.85) * 0.09 * 9.0;

    vec3 localNormal = normalize(vec3(-dWaveDs * 0.2, -dWaveDt * 0.36, 1.0));
    vNormalW = normalize(mat3(modelMatrix) * localNormal);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uShadowColor;
  uniform vec3 uSheenColor;
  uniform vec3 uZariColor;
  uniform float uWeaveType;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float diamondMotif(vec2 uv, float scale) {
    vec2 g = fract(uv * scale) - 0.5;
    float d = abs(g.x) + abs(g.y);
    float outer = 1.0 - smoothstep(0.18, 0.22, d);
    float inner = smoothstep(0.06, 0.09, d);
    float dotC = 1.0 - smoothstep(0.04, 0.07, length(g));
    return clamp(outer * inner + dotC * 0.8, 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vNormalW : -vNormalW);
    vec3 V = normalize(vViewPos);
    vec3 L1 = normalize(vec3(0.75, 0.65, 0.85));
    vec3 L2 = normalize(vec3(-0.65, 0.25, 0.65));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0);
    float ndv = abs(dot(N, V));
    float fresnel = pow(1.0 - ndv, 2.35);

    // Subtle woven micro-silk threads
    float warp = sin(vUv.x * 460.0) * 0.5 + 0.5;
    float weft = sin(vUv.y * 220.0) * 0.5 + 0.5;
    float weaveMicro = mix(warp, weft, 0.5) * 0.08;

    // Anisotropic silk sheen band gliding across folds
    vec3 H = normalize(L1 + V);
    float aniso = pow(max(1.0 - abs(dot(N, H) - 0.12), 0.0), 6.0);
    float sheenBand = clamp(fresnel * 0.85 + aniso * 0.42, 0.0, 1.0);

    vec3 fabric = mix(uShadowColor, uBaseColor, clamp(0.46 + ndl1 * 0.56 + ndl2 * 0.22, 0.0, 1.0));
    fabric = mix(fabric, uSheenColor, sheenBand * 0.55);
    fabric += weaveMicro * uSheenColor * 0.32;

    // Longitudinal antique gold zari border (Bengali "par")
    float edgeDist = min(vUv.y, 1.0 - vUv.y);
    float mainBorder = 1.0 - smoothstep(0.088, 0.098, edgeDist);
    float thinLine = (1.0 - smoothstep(0.0, 0.01, abs(edgeDist - 0.122)))
                   + (1.0 - smoothstep(0.0, 0.008, abs(edgeDist - 0.142))) * 0.85;
    float borderTemple = (1.0 - smoothstep(0.0, 0.02, abs(edgeDist - 0.045 - 0.02 * abs(fract(vUv.x * 34.0) - 0.5) * 2.0)));
    float zariMask = clamp(mainBorder * 0.85 + thinLine * 0.92 + borderTemple * 0.72, 0.0, 1.0);

    // Subtle weaving motifs depending on active sharee preset
    float jamdani = diamondMotif(vec2(vUv.x * 2.4, vUv.y), 11.0) * smoothstep(0.14, 0.2, edgeDist) * 0.58;
    float muslin = smoothstep(0.92, 0.98, sin(vUv.x * 110.0) * sin(vUv.y * 55.0)) * smoothstep(0.14, 0.2, edgeDist) * 0.48;
    float katan = smoothstep(0.75, 0.95, sin((vUv.x * 48.0 + vUv.y * 22.0))) * diamondMotif(vec2(vUv.x * 2.2, vUv.y), 9.0) * smoothstep(0.14, 0.2, edgeDist) * 0.62;
    float tissue = (0.28 + 0.18 * sin(vUv.x * 160.0 + vUv.y * 80.0 + uTime * 0.35)) * (0.5 + 0.5 * aniso);

    float motif = 0.0;
    motif += jamdani * clamp(1.0 - abs(uWeaveType - 0.0), 0.0, 1.0);
    motif += muslin * clamp(1.0 - abs(uWeaveType - 1.0), 0.0, 1.0);
    motif += katan * clamp(1.0 - abs(uWeaveType - 2.0), 0.0, 1.0);
    motif += tissue * clamp(1.0 - abs(uWeaveType - 3.0), 0.0, 1.0);

    // Metallic zari specular gleam
    float zariSpec = pow(max(dot(N, H), 0.0), 18.0) * 0.65 + 0.55;
    vec3 zariLit = uZariColor * (0.72 + ndl1 * 0.48 + aniso * 0.35) * zariSpec;

    float finalZari = clamp(zariMask + motif * 0.85, 0.0, 1.0);
    vec3 color = mix(fabric, zariLit, finalZari);

    // Delicate grain to avoid flat gradient banding
    float grain = (hash21(vUv * 400.0) - 0.5) * 0.015;
    color += grain;

    // Soft feathered fade on far left/right ribbon ends so sharee floats seamlessly into linen
    float alphaX = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
    float alphaY = smoothstep(0.0, 0.025, edgeDist);
    float alpha = clamp(alphaX * alphaY * 0.96, 0.0, 0.96);

    gl_FragColor = vec4(color, alpha);
  }
`;

export interface ShareeSilkMaterial {
  material: THREE.ShaderMaterial;
  uniforms: {
    uTime: { value: number };
    uExplode: { value: number };
    uScroll: { value: number };
    uWeaveType: { value: number };
    uBaseColor: { value: THREE.Color };
    uShadowColor: { value: THREE.Color };
    uSheenColor: { value: THREE.Color };
    uZariColor: { value: THREE.Color };
  };
}

export function createShareeSilkMaterial(): ShareeSilkMaterial {
  const uniforms = {
    uTime: { value: 0 },
    uExplode: { value: 0 },
    uScroll: { value: 0 },
    uWeaveType: { value: 2 },
    uBaseColor: { value: new THREE.Color("#682034") },
    uShadowColor: { value: new THREE.Color("#350E19") },
    uSheenColor: { value: new THREE.Color("#C77D8F") },
    uZariColor: { value: new THREE.Color("#C89F4E") },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  return { material, uniforms };
}
