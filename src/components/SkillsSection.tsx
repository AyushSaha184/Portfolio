import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolio';
import { WaterRippleBars } from './WaterRippleBars';
import { GlassButton } from './GlassSurface';

export function SkillsSection() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const count = SKILL_CATEGORIES.length;
  const active = SKILL_CATEGORIES[index];

  const goPrev = useCallback(() => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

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

          {/* Stationary Card Viewport: keeps overflow-hidden strictly on the canvas layer
              above the button row so liquid-glass pills stay on pure white with zero lines behind them */}
          <div className="relative rounded-[24px] sm:rounded-[32px] bg-white shadow-[0_28px_72px_-28px_rgba(12,26,48,0.16)] border border-black/[0.05]">
            <div className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-between select-none">
              {/* Upper area: bars extend edge-to-edge to the top corners and right down to the button zone */}
              <div className="relative w-full flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-[420px]">
                <div className="absolute inset-0 rounded-t-[24px] sm:rounded-t-[32px] overflow-hidden cursor-crosshair">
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

              {/* Bottom: Libraries / Skills as Liquid Glass Pills on clean white */}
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
