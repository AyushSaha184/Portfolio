import { useEffect, useRef, useState } from 'react';
import { SKILL_CATEGORIES } from '../data/portfolio';
import { WaterRippleBars } from './WaterRippleBars';
import { GlassButton } from './GlassSurface';

const CARD_GAP_PX = 28;
const SWIPE_COOLDOWN_MS = 180;
const TOUCH_COOLDOWN_MS = 160;

export function SkillsSection() {
  const [index, setIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const cardStageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const prevScrollYRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const touchHandledRef = useRef(false);

  const count = SKILL_CATEGORIES.length;

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  // Measure the exact inner width matching .container-shell so active card size stays identical
  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      setCardWidth(Math.round(el.getBoundingClientRect().width));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll/swipe-driven carousel gate:
  // Vertically centers the card stage in the viewport.
  // Scrolling down steps 01 -> 06 before releasing downward; scrolling back up
  // catches cleanly at #skills and reverses 06 -> 01 before releasing upward.
  useEffect(() => {
    prevScrollYRef.current = window.scrollY;

    const getLockScrollY = () => {
      const stage = cardStageRef.current;
      if (!stage) return Infinity;
      const rect = stage.getBoundingClientRect();
      const cardCenterDocY = rect.top + window.scrollY + rect.height / 2;
      return Math.max(0, Math.round(cardCenterDocY - window.innerHeight / 2));
    };

    const getLenis = () =>
      (window as unknown as {
        __lenis?: { scrollTo: (y: number, opts?: { immediate?: boolean; force?: boolean }) => void };
      }).__lenis;

    const snapTo = (y: number, now?: number) => {
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(y, { immediate: true, force: true });
      }
      window.scrollTo({ top: y, behavior: 'auto' });
      prevScrollYRef.current = y;
      if (now !== undefined) {
        lastStepTimeRef.current = now;
      }
    };

    const stepCard = (dir: 1 | -1) => {
      const cur = indexRef.current;
      const next = Math.max(0, Math.min(count - 1, cur + dir));
      if (next !== cur) {
        indexRef.current = next;
        lastStepTimeRef.current = performance.now();
        setIndex(next);
        return true;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 2) return;
      const lockY = getLockScrollY();
      const y = window.scrollY;
      const now = performance.now();
      const cur = indexRef.current;
      const coolingDown = now - lastStepTimeRef.current < SWIPE_COOLDOWN_MS;
      const atLock = Math.abs(y - lockY) <= 24;

      if (delta > 0) {
        // Already at last card and cooldown finished -> let website scroll freely downward
        if (cur === count - 1 && !coolingDown && y >= lockY - 2) return;

        // Approaching #skills from above -> snap cleanly onto vertically centered card 1
        if (y < lockY - 24) {
          if (y + delta >= lockY - 24) {
            e.preventDefault();
            e.stopPropagation();
            snapTo(lockY, now);
          }
          return;
        }

        // At lock position: consume downward scroll anywhere on screen to swipe cards
        if (atLock || (cur < count - 1 && y > lockY)) {
          e.preventDefault();
          e.stopPropagation();
          if (Math.abs(y - lockY) > 2) snapTo(lockY);
          if (cur < count - 1 && !coolingDown) {
            stepCard(1);
          }
        }
      } else {
        // At card 1 and cooldown finished -> scroll freely upward
        if (cur === 0 && !coolingDown && y <= lockY + 2) return;

        // Approaching #skills from below -> snap cleanly onto vertically centered current card
        if (y > lockY + 24) {
          if (y + delta <= lockY + 24) {
            e.preventDefault();
            e.stopPropagation();
            snapTo(lockY, now);
          }
          return;
        }

        // At lock position: consume upward scroll anywhere on screen to reverse-swipe cards
        if (atLock || (cur > 0 && y < lockY)) {
          e.preventDefault();
          e.stopPropagation();
          if (Math.abs(y - lockY) > 2) snapTo(lockY);
          if (cur > 0 && !coolingDown) {
            stepCard(-1);
          }
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
        touchHandledRef.current = false;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || e.touches.length !== 1) return;
      const deltaY = touchStartYRef.current - e.touches[0].clientY; // > 0 swipe up (scroll down)
      if (Math.abs(deltaY) < 4) return;

      const lockY = getLockScrollY();
      const y = window.scrollY;
      const now = performance.now();
      const cur = indexRef.current;
      const coolingDown = now - lastStepTimeRef.current < TOUCH_COOLDOWN_MS;
      const atLock = Math.abs(y - lockY) <= 24;

      if (deltaY > 0) {
        // Approaching from above on touch
        if (y < lockY - 2 && y >= lockY - 80 && cur < count - 1) {
          e.preventDefault();
          e.stopPropagation();
          snapTo(lockY, now);
          return;
        }
        if (!atLock) return;
        if (cur < count - 1) {
          e.preventDefault();
          e.stopPropagation();
          if (!touchHandledRef.current && !coolingDown && deltaY > 24) {
            touchHandledRef.current = true;
            stepCard(1);
          }
        } else if (coolingDown) {
          e.preventDefault();
          e.stopPropagation();
        }
      } else {
        // Approaching from below on touch
        if (y > lockY + 2 && y <= lockY + 80 && cur > 0) {
          e.preventDefault();
          e.stopPropagation();
          snapTo(lockY, now);
          return;
        }
        if (!atLock) return;
        if (cur > 0) {
          e.preventDefault();
          e.stopPropagation();
          if (!touchHandledRef.current && !coolingDown && deltaY < -24) {
            touchHandledRef.current = true;
            stepCard(-1);
          }
        } else if (coolingDown) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      touchHandledRef.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isFormField) return;

      const lockY = getLockScrollY();
      const y = window.scrollY;
      const cur = indexRef.current;
      const atLock = Math.abs(y - lockY) <= 24;
      const coolingDown = performance.now() - lastStepTimeRef.current < SWIPE_COOLDOWN_MS;

      const section = sectionRef.current;
      const rect = section?.getBoundingClientRect();
      const inView = !!rect && rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;

      if (e.key === 'ArrowRight' && inView) {
        if (!coolingDown) stepCard(1);
        return;
      }
      if (e.key === 'ArrowLeft' && inView) {
        if (!coolingDown) stepCard(-1);
        return;
      }

      if (!atLock) return;

      const downwardKeys = ['ArrowDown', 'PageDown', ' ', 'End'];
      const upwardKeys = ['ArrowUp', 'PageUp', 'Home'];

      if (downwardKeys.includes(e.key) && (cur < count - 1 || coolingDown)) {
        e.preventDefault();
        e.stopPropagation();
        if (cur < count - 1 && !coolingDown) stepCard(1);
      } else if (upwardKeys.includes(e.key) && (cur > 0 || coolingDown)) {
        e.preventDefault();
        e.stopPropagation();
        if (cur > 0 && !coolingDown) stepCard(-1);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const bypassUntil = (window as unknown as { __skillsGateBypassUntil?: number }).__skillsGateBypassUntil ?? 0;
      if (performance.now() < bypassUntil) {
        prevScrollYRef.current = y;
        return;
      }

      const lockY = getLockScrollY();
      const prevY = prevScrollYRef.current;
      const cur = indexRef.current;
      const now = performance.now();
      const arrivedFromOutside = Math.abs(prevY - lockY) > 24;

      // Prevent scrollbar drags or momentum jumps from bypassing cards downward
      if (cur < count - 1 && y > lockY + 2) {
        snapTo(lockY, arrivedFromOutside ? now : undefined);
        return;
      }

      // Catch scrollbar drags or fast momentum crossing upward from below onto the last card
      if (cur > 0 && prevY > lockY + 2 && y < lockY - 2) {
        snapTo(lockY, arrivedFromOutside ? now : undefined);
        return;
      }

      prevScrollYRef.current = y;
    };

    const onAnchorJump = (e: Event) => {
      const { targetY, sectionId } = (e as CustomEvent<{ targetY: number; sectionId: string }>).detail;
      const lockY = getLockScrollY();
      prevScrollYRef.current = targetY;

      if (sectionId === 'skills') return;
      if (targetY < lockY - 24 && indexRef.current !== 0) {
        indexRef.current = 0;
        setIndex(0);
      } else if (targetY > lockY + 24 && indexRef.current !== count - 1) {
        indexRef.current = count - 1;
        setIndex(count - 1);
      }
    };

    // Capture phase ensures we intercept wheel events before Lenis handles them
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true, capture: true });
    window.addEventListener('keydown', onKeyDown, { capture: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('skills:anchor-jump', onAnchorJump);

    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true });
      window.removeEventListener('touchstart', onTouchStart, { capture: true });
      window.removeEventListener('touchmove', onTouchMove, { capture: true });
      window.removeEventListener('touchend', onTouchEnd, { capture: true });
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('skills:anchor-jump', onAnchorJump);
    };
  }, [count]);

  const stepPx = (cardWidth || 0) + CARD_GAP_PX;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative bg-[#f1f6f9] pt-10 pb-20 sm:pt-14 sm:pb-28 overflow-x-clip"
    >
      {/* Heading + clean progress counter */}
      <div className="container-shell">
        <div
          ref={measureRef}
          className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-12"
        >
          <h2 className="text-[clamp(2rem,1.2rem+3.8vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318]">
            6 areas I{' '}
            <span className="font-script text-[#00c88c] font-normal text-[1.12em]">
              love
            </span>
          </h2>
          <div className="flex items-center gap-3 pb-1">
            <a
              href="#resume"
              className="inline-flex min-h-[44px] items-center px-3 rounded-full text-[13px] font-semibold text-[#535c66] hover:text-[#0f1318] transition-colors underline decoration-black/20 underline-offset-4"
            >
              Skip to resume
            </a>
            <span className="text-[14px] font-semibold tracking-[0.06em] text-[#66717e] tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Flex Carousel stage with invisible curved liquid-lens edge bend */}
      <div
        ref={cardStageRef}
        data-scroll-center
        className="relative w-full py-4"
        style={{ perspective: '1600px' }}
      >
        {/* Invisible edge liquid-lens fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-10 sm:w-20 lg:w-32 bg-gradient-to-r from-[#f1f6f9] via-[#f1f6f9]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-10 sm:w-20 lg:w-32 bg-gradient-to-l from-[#f1f6f9] via-[#f1f6f9]/65 to-transparent"
        />

        {/* Track anchored at viewport center; active card matches exact container-shell width */}
        <div
          className="relative w-full flex items-stretch"
          style={{
            minHeight: 'var(--skill-card-min-h, 440px)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Spacer keeping vertical height consistent for absolute-positioned flex cards */}
          <div
            aria-hidden="true"
            className="invisible pointer-events-none mx-auto min-h-[440px] sm:min-h-[520px] lg:min-h-[560px]"
            style={{ width: cardWidth ? `${cardWidth}px` : '100%' }}
          />

          {SKILL_CATEGORIES.map((category, i) => {
            const offset = i - index;
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const mountRipple = absOffset <= 1;

            // Curved liquid-lens geometry inspired by React Bits Flex Carousel
            const xOffset = offset * stepPx;
            const rotateY = Math.max(-24, Math.min(24, -offset * 13));
            const skewY = Math.max(-3.2, Math.min(3.2, offset * 1.45));
            const scale = isActive ? 1 : Math.max(0.84, 1 - absOffset * 0.075);
            const translateY = Math.min(28, absOffset * 12);
            const opacity = isActive ? 1 : absOffset === 1 ? 0.72 : absOffset === 2 ? 0.34 : 0;
            const blur = isActive ? 0 : absOffset === 1 ? 1.2 : 3.5;

            const [r, g, b] = category.waveHue.map((v) => Math.round(v * 255));

            return (
              <div
                key={category.id}
                aria-hidden={!isActive}
                style={{
                  width: cardWidth ? `${cardWidth}px` : 'calc(100% - 2 * var(--box-edge))',
                  left: '50%',
                  top: 0,
                  zIndex: 20 - absOffset,
                  opacity,
                  filter: blur > 0 ? `blur(${blur}px)` : 'none',
                  transform: `translate3d(calc(-50% + ${xOffset}px), ${translateY}px, 0) scale(${scale}) rotateY(${rotateY}deg) skewY(${skewY}deg)`,
                  transformOrigin: offset > 0 ? 'left center' : offset < 0 ? 'right center' : 'center center',
                  transition:
                    'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), filter 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                  pointerEvents: isActive ? 'auto' : 'none',
                }}
                className="absolute rounded-[24px] sm:rounded-[32px] bg-white shadow-[0_28px_72px_-28px_rgba(12,26,48,0.16)] border border-black/[0.05]"
              >
                <div className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-between select-none">
                  {/* Upper area: bars extend edge-to-edge to the top corners and right down to the button zone */}
                  <div className="relative w-full flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-[420px]">
                    <div className="absolute inset-0 rounded-t-[24px] sm:rounded-t-[32px] overflow-hidden cursor-crosshair">
                      {mountRipple ? (
                        <WaterRippleBars color={category.waveHue} />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background: `radial-gradient(ellipse 80% 55% at 50% 62%, rgba(${r},${g},${b},0.16), transparent 72%)`,
                          }}
                        />
                      )}
                    </div>

                    {/* Heading sitting cleanly over the upper white zone */}
                    <div className="relative z-10 w-full px-5 pt-6 sm:px-10 sm:pt-10 lg:px-14 lg:pt-12 pointer-events-none">
                      <h3 className="text-[clamp(1.85rem,1.2rem+3vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318] max-w-[22ch]">
                        {category.title}
                      </h3>
                    </div>
                  </div>

                  {/* Bottom: Libraries / Skills as Liquid Glass Pills on clean white */}
                  <div className="relative z-10 w-full px-5 pb-6 pt-4 sm:px-10 sm:pb-9 sm:pt-5 lg:px-14 lg:pb-11 flex flex-wrap gap-2 sm:gap-3">
                    {category.skills.map((skill, skillIdx) => (
                      <GlassButton
                        key={`${category.id}-${skillIdx}`}
                        type="button"
                        className="glass-chip-btn max-w-full px-4 py-2 sm:px-5 sm:py-2.5 rounded-full inline-flex items-center justify-center text-[#0f1318] text-[13px] sm:text-[15px] font-semibold tracking-[-0.01em] transition-transform duration-200 hover:-translate-y-[2px] active:scale-95"
                        options={{ radius: 22, rim: 1.0, blur: 1.5, reflect: false }}
                      >
                        <span className="inline-block text-center sm:whitespace-nowrap">
                          {skill}
                        </span>
                      </GlassButton>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
