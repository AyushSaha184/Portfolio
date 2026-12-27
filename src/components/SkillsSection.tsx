import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolio';
import { WaterRippleBars } from './WaterRippleBars';
import { GlassButton } from './GlassSurface';

const LIQUID_DRAG = {
  distortion: 1,
  dispersion: 1,
  shine: 1,
  duration: 0.85,
  dragSensitivity: 1,
} as const;

export function SkillsSection() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const count = SKILL_CATEGORIES.length;
  const active = SKILL_CATEGORIES[index];

  const filterId = `liquid-drag-${useId().replace(/:/g, '')}`;
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const rOffRef = useRef<SVGFEOffsetElement>(null);
  const bOffRef = useRef<SVGFEOffsetElement>(null);

  const reducedMotionRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const pulseStartRef = useRef<number | null>(null);
  const pulseDirRef = useRef(1);
  const pulsePeakRef = useRef(0);

  const dragRef = useRef({
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastT: 0,
    dx: 0,
    vx: 0,
    dragging: false,
    engaged: false,
    pointerRatioX: 0.5,
    pointerRatioY: 0.5,
  });

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applyRestState = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.style.filter = '';
      stageRef.current.style.transform = '';
      stageRef.current.style.willChange = '';
    }
    if (shineRef.current) {
      shineRef.current.style.opacity = '0';
    }
    if (dispRef.current) dispRef.current.setAttribute('scale', '0');
    if (rOffRef.current) rOffRef.current.setAttribute('dx', '0');
    if (bOffRef.current) bOffRef.current.setAttribute('dx', '0');
  }, []);

  const tick = useCallback(
    (now: number) => {
      const stage = stageRef.current;
      const shine = shineRef.current;
      if (!stage) {
        rafRef.current = null;
        return;
      }

      const d = dragRef.current;
      const durationMs = LIQUID_DRAG.duration * 1000;

      // Compute transition pulse envelope (0..1) over 0.85s
      let pulse = 0;
      if (pulseStartRef.current !== null) {
        const elapsed = now - pulseStartRef.current;
        if (elapsed >= durationMs) {
          pulseStartRef.current = null;
          pulse = 0;
        } else {
          const p = elapsed / durationMs;
          // Fast liquid swell then smooth exponential settle
          const envelope = Math.sin(Math.min(p * 3.4, 1) * Math.PI * 0.5) * Math.pow(1 - p, 2.2);
          pulse = envelope * pulsePeakRef.current;
        }
      }

      // Smoothly decay residual drag offset when not actively dragging
      if (!d.dragging && Math.abs(d.dx) > 0.15) {
        d.dx *= 0.82;
        d.vx *= 0.78;
      } else if (!d.dragging) {
        d.dx = 0;
        d.vx = 0;
      }

      const dragNorm = Math.min(Math.abs(d.dx) / 140, 1);
      const velNorm = Math.min(Math.abs(d.vx) / 1.8, 1);
      const dragEnergy = d.engaged ? Math.max(dragNorm * 0.85, velNorm) : 0;
      const energy = Math.min(Math.max(dragEnergy, pulse), 1.35);

      const dirSign = d.engaged
        ? Math.sign(d.dx || d.vx || 1)
        : pulseDirRef.current;

      if (energy < 0.004 && Math.abs(d.dx) < 0.25 && pulseStartRef.current === null) {
        applyRestState();
        rafRef.current = null;
        return;
      }

      // Liquid displacement + chromatic dispersion strictly on the upper stage
      // so the bottom GlassButton pills never shift color or lose refraction
      if (!reducedMotionRef.current && energy > 0.004) {
        const dispScale = energy * 22 * LIQUID_DRAG.distortion;
        const chromOffset = energy * 4.6 * LIQUID_DRAG.dispersion * dirSign;
        const freqX = (0.008 + energy * 0.006).toFixed(4);
        const freqY = (0.018 + velNorm * 0.01).toFixed(4);

        if (turbRef.current) {
          turbRef.current.setAttribute('baseFrequency', `${freqX} ${freqY}`);
        }
        if (dispRef.current) {
          dispRef.current.setAttribute('scale', dispScale.toFixed(2));
        }
        if (rOffRef.current) {
          rOffRef.current.setAttribute('dx', chromOffset.toFixed(2));
        }
        if (bOffRef.current) {
          bOffRef.current.setAttribute('dx', (-chromOffset).toFixed(2));
        }

        stage.style.willChange = 'transform, filter';
        stage.style.filter = `url(#${filterId})`;

        // Elastic translate + subtle liquid stretch/skew during drag/pulse
        const translateX = d.dx * 0.28;
        const skewX = Math.max(-3.5, Math.min(3.5, -(d.vx * 1.4 + d.dx * 0.008)));
        const stretch = 1 + energy * 0.028;
        stage.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0) skewX(${skewX.toFixed(2)}deg) scale(${stretch.toFixed(4)})`;

        if (shine) {
          const sx = d.engaged
            ? d.pointerRatioX * 100
            : (pulseDirRef.current > 0 ? 15 + (1 - pulse) * 75 : 85 - (1 - pulse) * 75);
          const sy = d.engaged ? d.pointerRatioY * 100 : 38;
          shine.style.opacity = String(Math.min(energy * 0.72 * LIQUID_DRAG.shine, 0.75));
          shine.style.background = `radial-gradient(62% 85% at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(255,255,255,0.58) 0%, rgba(210,238,255,0.22) 32%, rgba(255,255,255,0) 70%)`;
        }
      } else {
        stage.style.filter = '';
        stage.style.transform = `translate3d(${(d.dx * 0.2).toFixed(2)}px, 0, 0)`;
        if (shine) shine.style.opacity = '0';
      }

      rafRef.current = requestAnimationFrame(tick);
    },
    [applyRestState, filterId]
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const triggerLiquidPulse = useCallback(
    (dir: number, peak = 0.95) => {
      if (reducedMotionRef.current) return;
      pulseDirRef.current = dir;
      pulsePeakRef.current = peak;
      pulseStartRef.current = performance.now();
      ensureLoop();
    },
    [ensureLoop]
  );

  const goPrev = useCallback(() => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + count) % count);
    triggerLiquidPulse(-1, 0.92);
  }, [count, triggerLiquidPulse]);

  const goNext = useCallback(() => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % count);
    triggerLiquidPulse(1, 0.92);
  }, [count, triggerLiquidPulse]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = cardRef.current?.getBoundingClientRect();
    const d = dragRef.current;
    d.pointerId = e.pointerId;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.lastX = e.clientX;
    d.lastT = performance.now();
    d.dx = 0;
    d.vx = 0;
    d.dragging = true;
    d.engaged = false;
    if (rect && rect.width > 0 && rect.height > 0) {
      d.pointerRatioX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      d.pointerRatioY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    }
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.dragging || e.pointerId !== d.pointerId) return;

      const rawDx = e.clientX - d.startX;
      const rawDy = e.clientY - d.startY;

      if (!d.engaged) {
        if (Math.abs(rawDy) > 10 && Math.abs(rawDy) > Math.abs(rawDx)) {
          // User is scrolling vertically; release drag tracking
          d.dragging = false;
          d.pointerId = -1;
          return;
        }
        if (Math.abs(rawDx) < 6) return;
        d.engaged = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }

      const now = performance.now();
      const dt = Math.max(now - d.lastT, 8);
      d.vx = ((e.clientX - d.lastX) / dt) * LIQUID_DRAG.dragSensitivity;
      d.lastX = e.clientX;
      d.lastT = now;

      // Slight elastic resistance as you drag far
      const scaled = rawDx * LIQUID_DRAG.dragSensitivity;
      d.dx = Math.sign(scaled) * Math.min(Math.abs(scaled), 180 + Math.abs(scaled - 180) * 0.2);

      const rect = cardRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        d.pointerRatioX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        d.pointerRatioY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      }

      ensureLoop();
    },
    [ensureLoop]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.dragging || e.pointerId !== d.pointerId) return;

      const wasEngaged = d.engaged;
      const finalDx = d.dx;
      const finalVx = d.vx;

      d.dragging = false;
      d.engaged = false;
      d.pointerId = -1;

      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      if (!wasEngaged) return;

      const threshold = 64;
      const flick = Math.abs(finalVx) > 0.45 && Math.abs(finalDx) > 20;
      if (finalDx <= -threshold || (flick && finalVx < 0)) {
        goNext();
      } else if (finalDx >= threshold || (flick && finalVx > 0)) {
        goPrev();
      } else {
        // Gentle liquid settle back when released before threshold
        triggerLiquidPulse(Math.sign(finalDx || 1), 0.35);
      }
    },
    [goNext, goPrev, triggerLiquidPulse]
  );

  // Allow keyboard navigation when section is visible
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const section = document.getElementById('skills');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
      if (!inView) return;
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  const headingAnim = direction > 0 ? 'skill-heading-next' : 'skill-heading-prev';
  const textAnim = direction > 0 ? 'skill-text-next' : 'skill-text-prev';

  return (
    <section
      id="skills"
      className="relative bg-[#f1f6f9] pt-10 pb-20 sm:pt-14 sm:pb-28"
    >
      {/* Hidden SVG filter powering the liquid drag distortion & chromatic dispersion */}
      <svg aria-hidden="true" className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter
            id={filterId}
            x="-6%"
            y="-6%"
            width="112%"
            height="112%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.008 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="warped"
            />
            <feColorMatrix
              in="warped"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="rChan"
            />
            <feOffset ref={rOffRef} in="rChan" dx="0" dy="0" result="rShift" />
            <feColorMatrix
              in="warped"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="gChan"
            />
            <feColorMatrix
              in="warped"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="bChan"
            />
            <feOffset ref={bOffRef} in="bChan" dx="0" dy="0" result="bShift" />
            <feBlend in="rShift" in2="gChan" mode="screen" result="rg" />
            <feBlend in="rg" in2="bShift" mode="screen" />
          </filter>
        </defs>
      </svg>

      <div className="container-shell">
        {/* Clean Section Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-12">
          <h2 className="text-[clamp(2rem,1.2rem+3.8vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318]">
            6 areas I{' '}
            <span className="font-script text-[#00c88c] font-normal text-[1.12em]">
              love
            </span>
          </h2>
          <span className="text-[14px] font-semibold tracking-[0.06em] text-[#66717e] tabular-nums pb-2">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>

        {/* Single Big Interactive Card with Liquid Glass Left / Right Arrows on BOTH sides */}
        <div className="relative md:px-6 xl:px-0">
          {/* Left Liquid Glass Arrow */}
          <div className="hidden md:block absolute left-0 xl:-left-7 top-1/2 -translate-y-1/2 z-30">
            <GlassButton
              type="button"
              onClick={goPrev}
              aria-label="Previous skill category"
              className="skill-arrow-glass w-[54px] h-[54px] lg:w-[60px] lg:h-[60px] rounded-full flex items-center justify-center text-[#0f1318] cursor-pointer transition-transform duration-300 hover:scale-110 active:scale-95"
              options={{ radius: 30, rim: 1.15, blur: 2, reflect: true }}
            >
              <ChevronLeft className="w-6 h-6 text-[#0f1318]" strokeWidth={2.2} />
            </GlassButton>
          </div>

          {/* Right Liquid Glass Arrow */}
          <div className="hidden md:block absolute right-0 xl:-right-7 top-1/2 -translate-y-1/2 z-30">
            <GlassButton
              type="button"
              onClick={goNext}
              aria-label="Next skill category"
              className="skill-arrow-glass w-[54px] h-[54px] lg:w-[60px] lg:h-[60px] rounded-full flex items-center justify-center text-[#0f1318] cursor-pointer transition-transform duration-300 hover:scale-110 active:scale-95"
              options={{ radius: 30, rim: 1.15, blur: 2, reflect: true }}
            >
              <ChevronRight className="w-6 h-6 text-[#0f1318]" strokeWidth={2.2} />
            </GlassButton>
          </div>

          {/* Stationary Card Viewport: keeps overflow-hidden & liquid-drag filter strictly
              on the upper stage so liquid-glass pills stay on pure white with zero color bleed */}
          <div
            ref={cardRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className="relative rounded-[24px] sm:rounded-[32px] bg-white shadow-[0_28px_72px_-28px_rgba(12,26,48,0.16)] border border-black/[0.05] touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <div className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-between select-none">
              {/* Upper area: liquid-drag warp + chromatic dispersion + shine stay strictly here */}
              <div className="relative w-full flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-[420px] rounded-t-[24px] sm:rounded-t-[32px] overflow-hidden">
                {/* Dynamic liquid glass shine overlay (hidden at rest) */}
                <div
                  ref={shineRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-200"
                />

                <div ref={stageRef} className="relative w-full h-full">
                  <div className="absolute inset-0">
                    <WaterRippleBars color={active.waveHue} />
                  </div>

                  {/* Animated Heading sitting cleanly over the upper white zone */}
                  <div className="relative z-10 w-full px-5 pt-6 sm:px-10 sm:pt-10 lg:px-14 lg:pt-12 pointer-events-none">
                    <h3
                      key={active.id}
                      className={`${headingAnim} text-[clamp(1.85rem,1.2rem+3vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318] max-w-[22ch]`}
                    >
                      {active.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Bottom: Libraries / Skills as Liquid Glass Pills on clean white — untouched by SVG filter */}
              <div className="relative z-10 w-full px-5 pb-6 pt-4 sm:px-10 sm:pb-9 sm:pt-5 lg:px-14 lg:pb-11 flex flex-wrap gap-2 sm:gap-3">
                {active.skills.map((skill, i) => (
                  <GlassButton
                    key={i}
                    type="button"
                    className="glass-chip-btn max-w-full px-4 py-2 sm:px-5 sm:py-2.5 rounded-full inline-flex items-center justify-center text-[#0f1318] text-[13px] sm:text-[15px] font-semibold tracking-[-0.01em] transition-transform duration-200 hover:-translate-y-[2px] active:scale-95"
                    options={{ radius: 22, rim: 1.0, blur: 1.5, reflect: false }}
                  >
                    <span
                      key={`${active.id}-${skill}`}
                      className={`${textAnim} inline-block text-center sm:whitespace-nowrap`}
                      style={{ animationDelay: `${i * 22}ms` }}
                    >
                      {skill}
                    </span>
                  </GlassButton>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile & Small Tablet Left / Right Arrow Buttons */}
          <div className="flex md:hidden items-center justify-center gap-5 mt-6">
            <GlassButton
              type="button"
              onClick={goPrev}
              aria-label="Previous skill category"
              className="skill-arrow-glass w-[52px] h-[52px] rounded-full flex items-center justify-center text-[#0f1318]"
              options={{ radius: 26, rim: 1.1, blur: 2, reflect: true }}
            >
              <ChevronLeft className="w-6 h-6 text-[#0f1318]" strokeWidth={2.2} />
            </GlassButton>
            <GlassButton
              type="button"
              onClick={goNext}
              aria-label="Next skill category"
              className="skill-arrow-glass w-[52px] h-[52px] rounded-full flex items-center justify-center text-[#0f1318]"
              options={{ radius: 26, rim: 1.1, blur: 2, reflect: true }}
            >
              <ChevronRight className="w-6 h-6 text-[#0f1318]" strokeWidth={2.2} />
            </GlassButton>
          </div>
        </div>
      </div>
    </section>
  );
}
