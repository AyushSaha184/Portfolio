import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type MonogramLoaderProps = {
  onComplete?: () => void;
};

export function MonogramLoader({ onComplete }: MonogramLoaderProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const overlayRef = useRef<HTMLDivElement>(null);
  const aOuterRef = useRef<SVGPathElement>(null);
  const aBarRef = useRef<SVGPathElement>(null);
  const sPathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const strokeGroupRef = useRef<SVGGElement>(null);
  const maskGroupRef = useRef<SVGGElement>(null);
  const holeRef = useRef<SVGPolygonElement>(null);

  useEffect(() => {
    if (!visible) return;
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const aOuter = aOuterRef.current;
      const aBar = aBarRef.current;
      const sPath = sPathRef.current;
      const dot = dotRef.current;
      const hole = holeRef.current;
      if (!aOuter || !aBar || !sPath || !dot || !hole) return;

      const aOuterLen = aOuter.getTotalLength();
      const aBarLen = aBar.getTotalLength();
      const sLen = sPath.getTotalLength();

      // Use real pixel path lengths so drawing works reliably in every browser
      gsap.set(aOuter, {
        strokeDasharray: aOuterLen,
        strokeDashoffset: aOuterLen,
        opacity: 0,
      });
      gsap.set(aBar, {
        strokeDasharray: aBarLen,
        strokeDashoffset: aBarLen,
        opacity: 0,
      });
      gsap.set(sPath, {
        strokeDasharray: sLen,
        strokeDashoffset: sLen,
        opacity: 0,
      });
      gsap.set(dot, {
        scale: 0,
        opacity: 0,
        svgOrigin: '224 109',
      });
      gsap.set(hole, {
        scale: 0,
        opacity: 0,
        svgOrigin: '70 62',
      });
      gsap.set([strokeGroupRef.current, maskGroupRef.current], {
        scale: 1,
        opacity: 1,
        svgOrigin: '70 62',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          setVisible(false);
          onComplete?.();
        },
      });

      // 1. Build "A" first (fade in + draw outer chevron, then crossbar)
      tl.to(aOuter, { opacity: 1, duration: 0.16, ease: 'power1.out' }, 0.0)
        .to(aOuter, { strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 0.0)
        .to(aBar, { opacity: 1, duration: 0.12, ease: 'power1.out' }, 0.36)
        .to(aBar, { strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' }, 0.36);

      // 2. Build "S" strictly after "A" finishes (fade in + draw curve)
      tl.to(sPath, { opacity: 1, duration: 0.16, ease: 'power1.out' }, 0.60)
        .to(sPath, { strokeDashoffset: 0, duration: 0.48, ease: 'power2.inOut' }, 0.60);

      // 3. Fade & pop in emerald "." after "S" finishes
      tl.to(
        dot,
        {
          opacity: 1,
          scale: 1,
          duration: 0.22,
          ease: 'back.out(2.2)',
        },
        1.08
      );

      // 4. Open negative-space triangle inside "A" and punch straight through it
      tl.to(
        hole,
        {
          scale: 1,
          opacity: 1,
          duration: 0.14,
          ease: 'power2.out',
        },
        1.30
      );

      tl.to(
        [strokeGroupRef.current, maskGroupRef.current],
        {
          scale: 68,
          duration: 0.72,
          ease: 'expo.in',
        },
        1.34
      );

      tl.to(
        strokeGroupRef.current,
        {
          opacity: 0,
          duration: 0.32,
          ease: 'power2.in',
        },
        1.64
      );

      tl.to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.16,
          ease: 'power1.out',
        },
        1.90
      );
    }, overlayRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  const { w, h } = viewport;
  const monogramScale = Math.min(1.08, Math.max(0.68, w / 960));
  const offsetX = w / 2 - 130 * monogramScale;
  const offsetY = h / 2 - 70 * monogramScale;
  const placeTransform = `translate(${offsetX}, ${offsetY}) scale(${monogramScale})`;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-auto select-none"
    >
      <svg className="w-full h-full block" viewBox={`0 0 ${w} ${h}`}>
        <defs>
          {/* Subtle glass-like light sheet matching the site background */}
          <radialGradient id="as-loader-bg" cx="50%" cy="50%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#f4f8fb" />
            <stop offset="100%" stopColor="#e8f0f6" />
          </radialGradient>

          {/* Mask starts fully white (opaque); black triangle inside "A" punches through */}
          <mask id="as-punch-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <rect x="0" y="0" width={w} height={h} fill="white" />
            <g transform={placeTransform}>
              <g ref={maskGroupRef}>
                <polygon
                  ref={holeRef}
                  points="70,38 48,77 92,77"
                  fill="black"
                  style={{ opacity: 0 }}
                />
              </g>
            </g>
          </mask>
        </defs>

        {/* Full-screen frosted light backdrop with the punch-through mask */}
        <rect
          x="0"
          y="0"
          width={w}
          height={h}
          fill="url(#as-loader-bg)"
          mask="url(#as-punch-mask)"
        />

        {/* Centered monoline "AS." strokes drawn before the zoom */}
        <g transform={placeTransform}>
          <g ref={strokeGroupRef} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Letter A */}
            <path
              ref={aOuterRef}
              d="M 28 116 L 70 24 L 112 116"
              stroke="#0f1318"
              strokeWidth="7.5"
              style={{ opacity: 0 }}
            />
            <path
              ref={aBarRef}
              d="M 44 82 L 96 82"
              stroke="#0f1318"
              strokeWidth="7.5"
              style={{ opacity: 0 }}
            />

            {/* Letter S */}
            <path
              ref={sPathRef}
              d="M 200 42 C 200 28, 184 24, 168 24 C 149 24, 134 34, 134 48 C 134 64, 152 67, 170 70 C 188 73, 204 78, 204 94 C 204 109, 188 116, 168 116 C 148 116, 134 108, 134 95"
              stroke="#0f1318"
              strokeWidth="7.5"
              style={{ opacity: 0 }}
            />

            {/* Emerald accent dot */}
            <circle
              ref={dotRef}
              cx="224"
              cy="109"
              r="6.5"
              fill="#00c88c"
              stroke="none"
              style={{ opacity: 0 }}
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
