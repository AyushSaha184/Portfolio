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

// Display shader: crisp vertical blue bars + wave height normal refraction & specular glint
const DISP_FRAG_SRC = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform vec3 uBarColor;
uniform float uTime;

void main() {
  float hL = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;

  vec2 grad = vec2(hR - hL, hU - hD);
  vec2 refractUv = vUv + grad * 0.34;

  // Compute Nordify-inspired curved envelope extending edge-to-edge above the pill zone
  float x = refractUv.x;
  float wave = 0.84 - 0.44 * smoothstep(0.06, 0.7, x)
             + 0.06 * sin(x * 5.8 - uTime * 0.45)
             + 0.16 * smoothstep(0.72, 1.0, x);

  // High-frequency crisp vertical stripes
  float numBars = max(48.0, floor(uRes.x / 13.0));
  float stripePhase = fract(refractUv.x * numBars);
  float distToCenter = abs(stripePhase - 0.5);
  float barWidth = mix(0.26, 0.16, smoothstep(0.0, 1.0, refractUv.y));
  float barMask = 1.0 - smoothstep(barWidth - 0.052, barWidth + 0.052, distToCenter);

  // Extend saturated bars cleanly down to the pill zone edge with only a micro taper
  float vGrad = smoothstep(wave, 0.02, refractUv.y);
  float bottomFade = smoothstep(0.0, 0.035, vUv.y);
  float bottomRich = smoothstep(0.52, 0.02, refractUv.y);
  float alpha = barMask * pow(vGrad, 1.2) * bottomFade;

  // Soft misty bloom underneath bars
  float softWash = pow(vGrad, 2.3) * 0.12 * bottomFade;
  vec3 barTint = mix(uBarColor * 1.18 + vec3(0.18, 0.22, 0.28), uBarColor, bottomRich);
  vec3 col = mix(vec3(1.0), barTint, clamp(alpha * 0.96 + softWash, 0.0, 1.0));

  // Glossy water-refraction caustic + specular highlight on ripple slope
  vec3 normal = normalize(vec3(-grad.x * 36.0, -grad.y * 36.0, 1.0));
  vec3 lightDir = normalize(vec3(-0.35, 0.65, 0.72));
  float spec = pow(max(dot(normal, lightDir), 0.0), 28.0);
  float slopeMag = clamp(length(grad) * 9.0, 0.0, 1.0);

  // Faint cyan/blue caustic rim when water is disturbed
  col = mix(col, vec3(0.82, 0.93, 1.0), slopeMag * 0.4);
  col += vec3(0.95, 0.985, 1.0) * spec * slopeMag * 0.95;

  gl_FragColor = vec4(col, 1.0);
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
