import { useEffect, useRef } from 'react';

type StarShape = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  outerR: number;
  innerR: number;
  points: 4 | 5;
  angle: number;
  vAngle: number;
  alpha: number;
  phase: number;
  isAccent: boolean;
};

type WaveRing = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
};

function traceStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  points: number,
  angle: number
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = angle + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function StarWaveContact() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let stars: StarShape[] = [];
    const ripples: WaveRing[] = [];

    const initStars = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Jittered grid scatter matching Nordify's dense playful field density
      const cell = width < 640 ? 52 : 58;
      const cols = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;
      const next: StarShape[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = c * cell + (Math.random() - 0.5) * cell * 0.72;
          const hy = r * cell + (Math.random() - 0.5) * cell * 0.72;
          const isAccent = Math.random() < 0.085;
          const points: 4 | 5 = Math.random() < 0.65 ? 5 : 4;
          const outerR = isAccent ? 6.4 + Math.random() * 2.2 : 4.2 + Math.random() * 2.4;
          next.push({
            hx,
            hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            outerR,
            innerR: points === 5 ? outerR * 0.44 : outerR * 0.34,
            points,
            angle: Math.random() * Math.PI * 2,
            vAngle: 0,
            alpha: isAccent ? 0.92 : 0.14 + Math.random() * 0.14,
            phase: Math.random() * Math.PI * 2,
            isAccent,
          });
        }
      }
      stars = next;
    };

    initStars();
    const ro = new ResizeObserver(initStars);
    ro.observe(section);

    const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, active: false };
    let lastWaveTime = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const moved = pointer.active ? Math.hypot(nx - pointer.px, ny - pointer.py) : 0;
      pointer.x = nx;
      pointer.y = ny;
      pointer.px = nx;
      pointer.py = ny;
      pointer.active = true;

      const now = performance.now();
      if (!prefersReduced && moved > 6 && now - lastWaveTime > 85) {
        ripples.push({
          x: nx,
          y: ny,
          radius: 18,
          maxRadius: Math.min(340, Math.max(200, width * 0.25)),
          strength: Math.min(1.65, 0.78 + moved * 0.025),
        });
        if (ripples.length > 7) ripples.shift();
        lastWaveTime = now;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const rect = section.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 14,
        maxRadius: 360,
        strength: 2.1,
      });
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerdown', onPointerDown, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const t = (now - start) / 1000;

      ctx.clearRect(0, 0, width, height);

      // Update expanding wave rings
      for (let r = ripples.length - 1; r >= 0; r--) {
        const ring = ripples[r];
        ring.radius += 3.9;
        ring.strength *= 0.964;
        if (ring.radius > ring.maxRadius || ring.strength < 0.04) {
          ripples.splice(r, 1);
        }
      }

      const gapRadius = Math.min(175, Math.max(120, width * 0.125));

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];

        if (!prefersReduced) {
          // 1. Part black stars outward to create a clean open gap around cursor
          if (pointer.active) {
            const dx = st.x - pointer.x;
            const dy = st.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < gapRadius && dist > 0.001) {
              const push = Math.pow(1 - dist / gapRadius, 1.35) * 4.8;
              st.vx += (dx / dist) * push;
              st.vy += (dy / dist) * push;
              st.vAngle += (dx > 0 ? 1 : -1) * push * 0.012;
            }
          }

          // 2. Wave ring ripple propagation
          for (let r = 0; r < ripples.length; r++) {
            const ring = ripples[r];
            const dx = st.x - ring.x;
            const dy = st.y - ring.y;
            const dist = Math.hypot(dx, dy);
            const band = 36;
            const delta = Math.abs(dist - ring.radius);
            if (delta < band && dist > 0.001) {
              const waveForce = (1 - delta / band) * ring.strength * 1.65;
              st.vx += (dx / dist) * waveForce;
              st.vy += (dy / dist) * waveForce;
              st.vAngle += waveForce * 0.01;
            }
          }

          // 3. Spring smoothly back home
          const idleX = Math.sin(t * 0.32 + st.phase) * 2.5;
          const idleY = Math.cos(t * 0.28 + st.phase * 1.2) * 2.5;
          st.vx += (st.hx + idleX - st.x) * 0.045;
          st.vy += (st.hy + idleY - st.y) * 0.045;

          st.vx *= 0.85;
          st.vy *= 0.85;
          st.vAngle *= 0.9;

          st.x += st.vx;
          st.y += st.vy;
          st.angle += st.vAngle;
        }

        const speed = Math.hypot(st.vx, st.vy);
        ctx.globalAlpha = st.isAccent
          ? st.alpha
          : Math.min(0.65, st.alpha + speed * 0.06);
        ctx.fillStyle = '#0f1318';

        traceStar(ctx, st.x, st.y, st.outerR, st.innerR, st.points, st.angle);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerdown', onPointerDown);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#f1f6f9] text-[#0f1318] overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32"
    >
      {/* Actual black star-shaped interactive wave field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Editorial headline matching Nordify's light band */}
      <div className="container-shell relative z-10 text-center flex flex-col items-center">
        <h2 className="text-[clamp(2.25rem,1.2rem+5.5vw,6.2rem)] font-medium leading-[1.06] tracking-[-0.04em] text-[#0f1318]">
          <span className="font-script text-[#00c6c2] font-normal text-[1.12em] pr-1">
            let&apos;s build
          </span>{' '}
          something
        </h2>
      </div>
    </section>
  );
}
