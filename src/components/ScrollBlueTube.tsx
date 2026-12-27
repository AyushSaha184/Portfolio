import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type ScrollBlueTubeProps = {
  d: string;
  viewBox: string;
  triggerRef: React.RefObject<HTMLElement | null>;
  start?: string;
  end?: string;
  scrub?: number | boolean;
  strokeWidth?: number;
};

export function ScrollBlueTube({
  d,
  viewBox,
  triggerRef,
  start = 'top 80%',
  end = 'bottom 45%',
  scrub = 0.5,
  strokeWidth = 34,
}: ScrollBlueTubeProps) {
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const trigger = triggerRef.current;
    const path = pathRef.current;
    if (!trigger || !path) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = path.getTotalLength();

    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: prefersReduced ? 0 : length,
    });

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start,
          end,
          scrub,
        },
      });
    }, trigger);

    return () => ctx.revert();
  }, [triggerRef, start, end, scrub, d]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-hidden"
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-full"
        fill="none"
        style={{ filter: 'drop-shadow(4px 16px 11px rgba(0, 62, 152, 0.24))' }}
      >
        {/* Single solid blue tube with non-scaling pixel stroke so seams match across sections */}
        <path
          ref={pathRef}
          d={d}
          stroke="#0a8dff"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
