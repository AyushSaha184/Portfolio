import { useEffect, useId, useRef } from 'react';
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
  const uid = useId().replace(/:/g, '');
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const trigger = triggerRef.current;
    const paths = pathRefs.current.filter((p): p is SVGPathElement => p !== null);
    if (!trigger || paths.length === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = paths[0].getTotalLength();

    gsap.set(paths, {
      strokeDasharray: length,
      strokeDashoffset: prefersReduced ? 0 : length,
    });

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.to(paths, {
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

  const setRef = (index: number) => (el: SVGPathElement | null) => {
    pathRefs.current[index] = el;
  };

  const shadowFilter = `${uid}-shadow`;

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
      >
        <defs>
          <filter id={shadowFilter} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {/* Soft ambient ground shadow for lifted depth */}
        <path
          ref={setRef(0)}
          d={d}
          stroke="rgba(0, 62, 152, 0.28)"
          strokeWidth={strokeWidth + 4}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(4, 18)"
          filter={`url(#${shadowFilter})`}
        />

        {/* Single solid blue tube */}
        <path
          ref={setRef(1)}
          d={d}
          stroke="#0a8dff"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
