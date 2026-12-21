import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { GlassLink } from './GlassSurface';
import { ScrollBlueTube } from './ScrollBlueTube';

export function BioSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // Winding Nordify-inspired curved tube sweeping behind headline, around portrait, and terminating cleanly
  const tubeD =
    'M 420 -40 C 460 190, 620 265, 810 195 C 995 128, 1210 120, 1280 245 C 1345 360, 1185 455, 1085 565 C 975 685, 880 795, 620 795 C 360 795, 115 700, 165 555 C 215 410, 425 495, 390 660 C 350 845, 220 960, 410 1055 C 535 1118, 690 1080, 770 1155';

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#f1f6f9] overflow-x-clip pt-20 pb-24 sm:pt-28 sm:pb-32"
    >
      {/* Subtle rounded top transition from white hero */}
      <div className="pointer-events-none absolute -top-10 left-0 right-0 h-16 bg-[#f1f6f9] rounded-t-[36px] sm:rounded-t-[44px]" />

      {/* Subtle iridescent fluid sheen drifting behind lower split */}
      <div
        aria-hidden="true"
        className="iridescent-ribbon pointer-events-none absolute top-[52%] -left-[10%] w-[120%] h-[340px] opacity-65"
        style={{
          background:
            'radial-gradient(ellipse 46% 36% at 32% 50%, rgba(110, 210, 255, 0.28), transparent 72%), radial-gradient(ellipse 40% 30% at 62% 45%, rgba(190, 145, 255, 0.22), transparent 70%), radial-gradient(ellipse 38% 26% at 48% 58%, rgba(120, 255, 220, 0.16), transparent 70%)',
          filter: 'blur(38px)',
        }}
      />

      {/* Scroll-Drawn 3D Blue Tube Line */}
      <ScrollBlueTube
        d={tubeD}
        viewBox="0 0 1440 1240"
        triggerRef={sectionRef}
        start="top 82%"
        end="bottom 58%"
        scrub={0.55}
      />

      {/* Content Layer */}
      <div className="container-shell relative z-10">
        {/* Giant Split Statement Headline (Right-aligned like Nordify's "Ideas forms, Future build.") */}
        <div className="flex justify-end mb-14 sm:mb-24 lg:mb-28">
          <h2 className="text-[clamp(2.25rem,1.25rem+5vw,5.5rem)] font-medium leading-[1.03] tracking-[-0.038em] text-[#0f1318] text-right max-w-[11ch]">
            Ideas form,{' '}
            <span className="font-script text-[#00c88c] inline-block text-[1.12em] font-normal tracking-normal pr-1">
              Future
            </span>{' '}
            build.
          </h2>
        </div>

        {/* Left Bio + Right Portrait Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Bio */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[clamp(1.15rem,1.65vw,1.48rem)] leading-[1.52] text-[#4e5863] max-w-[38ch]">
              {PROFILE.bioLead}
            </p>
            <p className="text-[15px] leading-[1.65] text-[#64707d] max-w-[46ch]">
              B.Tech Computer Science (4th Year) at{' '}
              <a
                href={PROFILE.collegeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0f1318] font-semibold underline decoration-[#0099ff]/50 underline-offset-4 hover:decoration-[#0099ff]"
              >
                {PROFILE.college}
              </a>
              .
            </p>

            <div className="pt-2">
              <GlassLink
                href="#skills"
                className="glass-btn-light group inline-flex items-center gap-2 px-6 py-3 rounded-full text-[#0f1318] text-[14px] font-semibold transition-transform duration-300 hover:-translate-y-[2px]"
                options={{ radius: 24, rim: 1.1, blur: 2, reflect: true }}
              >
                <span>What I do</span>
                <ArrowUpRight className="w-4 h-4 text-[#0f1318] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </GlassLink>
            </div>
          </div>

          {/* Right: Portrait on Blue Halftone Card + Curved Arrow Caption */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-[440px]">
              <div className="relative rounded-[24px] sm:rounded-[28px] halftone-blue p-2.5 sm:p-3.5 shadow-[0_26px_60px_-20px_rgba(0,102,204,0.38)]">
                <div className="rounded-[18px] sm:rounded-[20px] overflow-hidden border-[4px] sm:border-[5px] border-white shadow-[0_12px_30px_rgba(0,40,90,0.22)] bg-white">
                  <img
                    src={PROFILE.headshot}
                    alt={`${PROFILE.name} portrait`}
                    className="w-full aspect-[4/3.1] object-cover object-top"
                    loading="lazy"
                  />
                </div>
              </div>

              {/* Curved arrow + "This is me" caption positioned to the right of the blue line */}
              <div className="mt-4 mr-4 sm:mr-8 flex items-center justify-end gap-3 text-[#0f1318]">
                <span className="text-[17px] font-medium tracking-[-0.015em]">
                  This is me
                </span>
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                  className="-mt-3 shrink-0 -scale-x-100"
                >
                  <path
                    d="M24 24 C10 24, 7 16, 10 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M5.5 9.5 L10 4.5 L14.5 9.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Goal Banner */}
        <div className="mt-20 sm:mt-28 lg:mt-36 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end">
            <div className="lg:col-span-7">
              <h3 className="text-[clamp(2.15rem,1.25rem+4.2vw,4.8rem)] font-medium leading-[1.04] tracking-[-0.036em] text-[#0f1318]">
                Together,
                <br />
                until the{' '}
                <span className="font-script goal-gradient font-normal text-[1.14em] pr-1">
                  Goal.
                </span>
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#55606c] max-w-[42ch]">
                {PROFILE.bioGoal}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
