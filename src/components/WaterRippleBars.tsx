import { useEffect, useRef } from 'react';

type WaterRippleBarsProps = {
  color: [number, number, number]; // RGB 0..1
};

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// 2D wave-equation ping-pong update shader
const SIM_FRAG_SRC = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uMouse;
uniform vec2 uMousePrev;
uniform float uMouseActive;
uniform float uStrength;

void main() {
  vec4 state = texture2D(uState, vUv);
  float h = state.r;
  float v = state.g;

  // 4-neighbor Laplacian wave propagation
  float hL = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;

  float avg = (hL + hR + hD + hU) * 0.25;
  v += (avg - h) * 1.56;
  v *= 0.972;
  h += v;
  h *= 0.99;

  // Smooth cursor trail capsule impulse so fast sweeps create a continuous water wake
  if (uMouseActive > 0.5) {
    vec2 pa = vUv - uMousePrev;
    vec2 ba = uMouse - uMousePrev;
    float denom = max(dot(ba, ba), 0.00001);
    float t = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    vec2 proj = uMousePrev + ba * t;
    vec2 diff = (vUv - proj) * vec2(1.55, 1.0);
    float d = length(diff);
    float splash = exp(-d * d * 115.0) * uStrength;
    v -= splash * 0.52;
    h -= splash * 0.2;
  }

  // Clamp to keep simulation numerically stable
  h = clamp(h, -1.2, 1.2);
  v = clamp(v, -1.2, 1.2);

  gl_FragColor = vec4(h, v, 0.0, 1.0);
}
`;

// Display shader: layered translucent blue/cyan wave ribbons, fine vertical bars,
// curving wireframe mesh lines, glowing crests, subtle sparkles + water ripple refraction
const DISP_FRAG_SRC = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform vec3 uBarColor;
uniform float uTime;

// Smooth wave helper for the sweeping S-curve silhouette
float mainWaveY(float x, float t) {
  return 0.44
    - 0.16 * sin(x * 3.14159 * 1.15 + 0.35)
    + 0.17 * sin((x - 0.36) * 3.14159 * 1.65)
    + 0.025 * sin(x * 6.2 + t * 0.38);
}

float secondWaveY(float x, float t) {
  return 0.40
    + 0.13 * sin(x * 3.14159 * 1.9 - 1.15)
    + 0.07 * cos(x * 4.6 + t * 0.28)
    + 0.02 * sin(x * 9.0 - t * 0.45);
}

float thirdWaveY(float x, float t) {
  return 0.48
    - 0.11 * sin((x + 0.12) * 3.14159 * 1.75)
    + 0.08 * sin(x * 5.2 - t * 0.32);
}

// Fast pseudo-random hash for subtle sparkle particles
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float hL = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;

  vec2 grad = vec2(hR - hL, hU - hD);
  vec2 uv = vUv + grad * 0.26;
  float x = uv.x;
  float y = uv.y;
  float t = uTime;

  // Harmonious ice-blue -> sky-blue -> luminous cyan palette driven by uBarColor
  vec3 deepBlue  = mix(vec3(0.06, 0.42, 0.88), uBarColor * 0.86, 0.55);
  vec3 midSky    = mix(vec3(0.22, 0.66, 0.96), mix(uBarColor, vec3(0.28, 0.72, 1.0), 0.5), 0.65);
  vec3 cyanGlow  = mix(vec3(0.30, 0.88, 1.00), mix(uBarColor, vec3(0.45, 0.94, 1.0), 0.7), 0.5);
  vec3 paleMist  = vec3(0.84, 0.94, 1.0);

  // Three gracefully weaving wave centerlines
  float w1 = mainWaveY(x, t);
  float w2 = secondWaveY(x, t);
  float w3 = thirdWaveY(x, t);

  // Ribbon thicknesses vary gently across the card width
  float thick1 = 0.085 + 0.045 * sin(x * 4.2 + 0.6);
  float thick2 = 0.075 + 0.055 * cos(x * 3.8 - 0.5);
  float thick3 = 0.095 + 0.035 * sin(x * 5.0 + 1.8);

  // Soft vertical distance from each wave centerline
  float d1 = abs(y - w1);
  float d2 = abs(y - w2);
  float d3 = abs(y - w3);

  // Keep top area airy for heading text & fade smoothly into white near bottom edge
  float topAir = smoothstep(0.96, 0.72, vUv.y);
  float botFade = smoothstep(0.0, 0.14, vUv.y);
  float edgeMask = topAir * botFade;

  // Start from pure crisp white background
  vec3 col = vec3(1.0);

  // --- Layer 1: Soft translucent wave ribbon washes ---
  float fill1 = smoothstep(thick1 * 1.45, 0.0, d1);
  float fill2 = smoothstep(thick2 * 1.55, 0.0, d2);
  float fill3 = smoothstep(thick3 * 1.65, 0.0, d3);

  col = mix(col, paleMist, fill3 * 0.42 * edgeMask);
  col = mix(col, mix(midSky, paleMist, 0.35), fill1 * 0.46 * edgeMask);
  col = mix(col, mix(deepBlue, cyanGlow, 0.45), fill2 * 0.36 * edgeMask);

  // --- Layer 2: Fine vertical equalizer/ray bars riding the wave contour ---
  float numBars = clamp(floor(uRes.x / 6.5), 76.0, 220.0);
  float barPhase = fract(x * numBars);
  float barDist = abs(barPhase - 0.5);
  float barSharp = 1.0 - smoothstep(0.11, 0.25, barDist);

  // Vertical rays reach subtly higher above the right crest & lower below the left trough
  float rayUp = 0.16 + 0.22 * smoothstep(0.35, 0.88, x);
  float rayDown = 0.14 + 0.24 * (1.0 - smoothstep(0.05, 0.55, x));

  float barEnv1 = smoothstep(rayUp, 0.0, y - w1) * step(w1, y)
                + smoothstep(rayDown, 0.0, w1 - y) * step(y, w1);
  float barEnv2 = smoothstep(thick2 * 2.1, 0.0, d2);

  // Add gentle vertical rhythm variation per bar
  float barId = floor(x * numBars);
  float barVar = 0.72 + 0.28 * sin(barId * 1.7 + x * 6.0);

  float barAlpha = barSharp * max(barEnv1 * 0.72, barEnv2 * 0.62) * barVar * edgeMask;
  vec3 barCol = mix(midSky, deepBlue, smoothstep(0.22, 0.0, d1) * 0.55 + 0.18);
  // Subtle fade toward far tips of the vertical rays
  barCol = mix(paleMist, barCol, smoothstep(0.28, 0.02, min(d1, d2)));
  col = mix(col, barCol, clamp(barAlpha * 0.78, 0.0, 0.82));

  // --- Layer 3: Sweeping parallel wireframe / mesh curves along the ribbons ---
  float meshAcc = 0.0;
  float meshCyan = 0.0;
  for (int i = 0; i < 9; i++) {
    float fi = float(i) / 8.0; // 0..1
    float offset = (fi - 0.5) * 2.0; // -1..1

    // Family A: twists gently along wave 1
    float twistA = thick1 * offset * (0.45 + 0.55 * sin(x * 3.8 + fi * 1.2 + 0.3));
    float lyA = w1 + twistA;
    float lineA = 1.0 - smoothstep(0.0016, 0.0046, abs(y - lyA));
    float fadeA = 0.28 + 0.52 * (1.0 - abs(offset));
    meshAcc = max(meshAcc, lineA * fadeA);

    // Family B: tighter glowing net crossing wave 2
    float twistB = thick2 * offset * (0.35 + 0.65 * cos(x * 4.4 - fi * 0.9 - 0.6));
    float lyB = w2 + twistB;
    float lineB = 1.0 - smoothstep(0.0015, 0.0042, abs(y - lyB));
    float fadeB = 0.24 + 0.58 * (1.0 - abs(offset));
    meshCyan = max(meshCyan, lineB * fadeB);
  }

  col = mix(col, mix(midSky, deepBlue, 0.45), meshAcc * 0.58 * edgeMask);
  col = mix(col, mix(midSky, cyanGlow, 0.6), meshCyan * 0.62 * edgeMask);

  // --- Layer 4: Luminous glowing cyan crest lines ---
  float glow1Wide = exp(-pow(d1 / 0.036, 2.0));
  float glow1Core = exp(-pow(d1 / 0.0048, 2.0));
  float glow2Wide = exp(-pow(d2 / 0.032, 2.0));
  float glow2Core = exp(-pow(d2 / 0.0045, 2.0));

  // Highlight crests more strongly where waves peak and dip cleanly
  float crestMod = 0.55 + 0.45 * sin(x * 5.2 - 0.6);
  float rimSoft = max(glow1Wide * (0.34 + 0.16 * crestMod), glow2Wide * 0.30);
  float rimBright = max(glow1Core * (0.75 + 0.25 * crestMod), glow2Core * 0.70);

  col = mix(col, cyanGlow, rimSoft * 0.52 * edgeMask);
  col = mix(col, mix(cyanGlow, vec3(0.95, 0.995, 1.0), 0.72), rimBright * 0.85 * edgeMask);

  // Crisp upper edge silhouette line for the third pale wave
  float edge3 = exp(-pow((y - (w3 + thick3 * 0.65)) / 0.0038, 2.0));
  col = mix(col, midSky, edge3 * 0.48 * edgeMask);

  // --- Layer 5: Tiny drifting sparkle particles along the wave band ---
  float nearBand = smoothstep(0.24, 0.02, min(d1, d2));
  vec2 gridUv = vec2(x * 42.0, (y - t * 0.008) * 18.0);
  vec2 cell = floor(gridUv);
  vec2 local = fract(gridUv) - 0.5;
  float rnd = hash21(cell);
  if (rnd > 0.86) {
    vec2 jitter = vec2(hash21(cell + 1.7) - 0.5, hash21(cell + 4.3) - 0.5) * 0.62;
    float pDist = length(local - jitter);
    float twinkle = 0.55 + 0.45 * sin(t * 2.4 + rnd * 40.0);
    float spark = smoothstep(0.11, 0.0, pDist) * twinkle * nearBand * edgeMask;
    col = mix(col, vec3(0.92, 0.99, 1.0), spark * 0.9);
  }

  // --- Layer 6: Glossy water-refraction caustic + specular glint on pointer ripple ---
  vec3 normal = normalize(vec3(-grad.x * 36.0, -grad.y * 36.0, 1.0));
  vec3 lightDir = normalize(vec3(-0.35, 0.65, 0.72));
  float spec = pow(max(dot(normal, lightDir), 0.0), 28.0);
  float slopeMag = clamp(length(grad) * 9.0, 0.0, 1.0);

  col = mix(col, vec3(0.84, 0.95, 1.0), slopeMag * 0.36);
  col += vec3(0.95, 0.99, 1.0) * spec * slopeMag * 0.9;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

export function WaterRippleBars({ color }: WaterRippleBarsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  colorRef.current = color;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: false,
      premultipliedAlpha: false,
    });

    if (!gl) {
      // Lightweight 2D fallback if WebGL is unavailable
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const drawFallback = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        ctx.scale(dpr, dpr);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, rect.width, rect.height);
        const [r, g, b] = colorRef.current.map((v) => Math.round(v * 255));
        const count = Math.max(42, Math.floor(rect.width / 14));
        const step = rect.width / count;
        for (let i = 0; i < count; i++) {
          const t = i / count;
          const h = rect.height * (0.28 + 0.45 * (1 - t));
          const grad = ctx.createLinearGradient(0, rect.height - h, 0, rect.height);
          grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0.9)`);
          ctx.fillStyle = grad;
          ctx.fillRect(i * step + step * 0.25, rect.height - h, step * 0.42, h);
        }
      };
      drawFallback();
      const ro = new ResizeObserver(drawFallback);
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    const floatExt = gl.getExtension('OES_texture_float');
    const halfFloatExt = gl.getExtension('OES_texture_half_float');
    const floatLin = gl.getExtension('OES_texture_float_linear');
    const halfFloatLin = gl.getExtension('OES_texture_half_float_linear');

    const tryRenderTarget = (type: number) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 8, 8, 0, gl.RGBA, type, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return ok;
    };

    const texType =
      floatExt && floatLin && tryRenderTarget(gl.FLOAT)
        ? gl.FLOAT
        : halfFloatExt && halfFloatLin && tryRenderTarget(halfFloatExt.HALF_FLOAT_OES)
        ? halfFloatExt.HALF_FLOAT_OES
        : null;

    // Fallback gracefully to 2D animated wave stripes if float FBO textures aren't supported
    if (!texType) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const pointer = { x: -1000, y: -1000 };
      const onMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
          pointer.x = -1000;
          pointer.y = -1000;
          return;
        }
        pointer.x = x;
        pointer.y = y;
      };
      const onLeave = () => {
        pointer.x = -1000;
        pointer.y = -1000;
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      let raf = 0;
      const render2d = (t: number) => {
        raf = requestAnimationFrame(render2d);
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        if (canvas.width !== Math.floor(w) || canvas.height !== Math.floor(h)) {
          canvas.width = Math.floor(w);
          canvas.height = Math.floor(h);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        const [r, g, b] = colorRef.current.map((v) => Math.round(v * 255));
        const count = Math.max(44, Math.floor(w / 14));
        const step = w / count;
        for (let i = 0; i < count; i++) {
          const x = i * step + step * 0.5;
          const dx = x - pointer.x;
          const bend = Math.exp(-(dx * dx) / 9000) * Math.sign(dx) * 26;
          const barH = h * (0.28 + 0.44 * (1 - i / count) + Math.sin(i * 0.2 + t * 0.001) * 0.02);
          const grad = ctx.createLinearGradient(0, h - barH, 0, h);
          grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0.92)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = step * 0.42;
          ctx.beginPath();
          ctx.moveTo(x, h - barH);
          ctx.quadraticCurveTo(x + bend, pointer.y > 0 ? pointer.y : h * 0.65, x, h);
          ctx.stroke();
        }
      };
      raf = requestAnimationFrame(render2d);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      };
    }

    const simProg = createProgram(gl, VERT_SRC, SIM_FRAG_SRC);
    const dispProg = createProgram(gl, VERT_SRC, DISP_FRAG_SRC);
    if (!simProg || !dispProg) return;

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const simW = 192;
    const simH = 112;

    const createTarget = () => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, simW, simH, 0, gl.RGBA, texType, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    };

    let tA = createTarget();
    let tB = createTarget();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Clear initial FBOs
    const clearTarget = (t: { fbo: WebGLFramebuffer }) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, simW, simH);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    clearTarget(tA);
    clearTarget(tB);

    const uSimState = gl.getUniformLocation(simProg, 'uState');
    const uSimTexel = gl.getUniformLocation(simProg, 'uTexel');
    const uSimMouse = gl.getUniformLocation(simProg, 'uMouse');
    const uSimMousePrev = gl.getUniformLocation(simProg, 'uMousePrev');
    const uSimMouseActive = gl.getUniformLocation(simProg, 'uMouseActive');
    const uSimStrength = gl.getUniformLocation(simProg, 'uStrength');
    const aSimPos = gl.getAttribLocation(simProg, 'aPos');

    const uDispState = gl.getUniformLocation(dispProg, 'uState');
    const uDispTexel = gl.getUniformLocation(dispProg, 'uTexel');
    const uDispRes = gl.getUniformLocation(dispProg, 'uRes');
    const uDispBarColor = gl.getUniformLocation(dispProg, 'uBarColor');
    const uDispTime = gl.getUniformLocation(dispProg, 'uTime');
    const aDispPos = gl.getAttribLocation(dispProg, 'aPos');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const mouse = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, active: 0, strength: 0 };

    const updateMouse = (e: PointerEvent, boost?: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        mouse.active = 0;
        return false;
      }
      const nx = x / Math.max(1, rect.width);
      const ny = 1.0 - y / Math.max(1, rect.height);
      if (mouse.active < 0.5) {
        mouse.px = nx;
        mouse.py = ny;
      } else {
        mouse.px = mouse.x;
        mouse.py = mouse.y;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = 1;
      const moveLen = Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py);
      mouse.strength = boost ?? Math.min(0.85 + moveLen * 22.0, 2.5);
      return true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateMouse(e);
    };

    const onPointerDown = (e: PointerEvent) => {
      updateMouse(e, 2.6);
    };

    const onPointerLeave = () => {
      mouse.active = 0;
      mouse.strength = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    const start = performance.now();
    const curColor: [number, number, number] = [
      colorRef.current[0],
      colorRef.current[1],
      colorRef.current[2],
    ];

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const t = (now - start) / 1000;

      // Smoothly transition wave bar tint without tearing down WebGL
      curColor[0] += (colorRef.current[0] - curColor[0]) * 0.08;
      curColor[1] += (colorRef.current[1] - curColor[1]) * 0.08;
      curColor[2] += (colorRef.current[2] - curColor[2]) * 0.08;

      if (!prefersReduced) {
        // 1. Update water wave simulation
        gl.bindFramebuffer(gl.FRAMEBUFFER, tB.fbo);
        gl.viewport(0, 0, simW, simH);
        gl.useProgram(simProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(aSimPos);
        gl.vertexAttribPointer(aSimPos, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tA.tex);
        gl.uniform1i(uSimState, 0);
        gl.uniform2f(uSimTexel, 1 / simW, 1 / simH);
        gl.uniform2f(uSimMouse, mouse.x, mouse.y);
        gl.uniform2f(uSimMousePrev, mouse.px, mouse.py);
        gl.uniform1f(uSimMouseActive, mouse.active);
        gl.uniform1f(uSimStrength, mouse.strength);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Swap ping-pong buffers & decay gentle resting press
        const tmp = tA;
        tA = tB;
        tB = tmp;
        mouse.px = mouse.x;
        mouse.py = mouse.y;
        mouse.strength *= 0.84;
        if (mouse.strength < 0.04) mouse.active = 0;
      }

      // 2. Render refracted vertical cobalt-blue bars
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(dispProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(aDispPos);
      gl.vertexAttribPointer(aDispPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tA.tex);
      gl.uniform1i(uDispState, 0);
      gl.uniform2f(uDispTexel, 1 / simW, 1 / simH);
      gl.uniform2f(uDispRes, canvas.width, canvas.height);
      gl.uniform3f(uDispBarColor, curColor[0], curColor[1], curColor[2]);
      gl.uniform1f(uDispTime, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteTexture(tA.tex);
      gl.deleteFramebuffer(tA.fbo);
      gl.deleteTexture(tB.tex);
      gl.deleteFramebuffer(tB.fbo);
      gl.deleteBuffer(quad);
      gl.deleteProgram(simProg);
      gl.deleteProgram(dispProg);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
