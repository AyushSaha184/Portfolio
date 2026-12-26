import { useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { GlassButton } from './GlassSurface';
import { ScrollBlueTube } from './ScrollBlueTube';

export function ResumeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = PROFILE.resumeReleaseUrl;
    a.download = 'Ayush_Saha_Resume.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // Continuation 3D blue tube starting after Skills and exiting dead-center bottom (x = 720) to meet Projects
  const resumeTubeD =
    'M 720 -40 C 710 110, 1180 120, 1265 280 C 1365 470, 1295 720, 1085 810 C 865 905, 320 790, 175 940 C 75 1045, 220 1200, 480 1260 C 660 1300, 720 1340, 720 1460 L 720 1660';

  return (
    <section
      id="resume"
      ref={sectionRef}
      className="relative bg-[#f1f6f9] py-20 sm:py-28 overflow-x-clip border-t border-black/[0.06]"
    >
      {/* Continuation 3D Scroll-Drawn Blue Tube */}
      <ScrollBlueTube
        d={resumeTubeD}
        viewBox="0 0 1440 1600"
        triggerRef={sectionRef}
        start="top 82%"
        end="bottom 72%"
        scrub={0.55}
      />

      <div className="container-shell relative z-10">
        {/* Clean Header Row: Heading + Download PDF Liquid Glass Button only */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-12">
          <h2 className="text-[clamp(2rem,1.2rem+3.8vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318]">
            My{' '}
            <span className="font-script text-[#00c88c] font-normal text-[1.12em]">
              Resume
            </span>
          </h2>

          <div className="shrink-0 sm:ml-auto">
            <GlassButton
              type="button"
              onClick={handleDownload}
              className="glass-btn-light px-6 py-3.5 rounded-full inline-flex items-center text-[14px] font-semibold text-[#0f1318] transition-transform duration-300 hover:-translate-y-[2px]"
              options={{ radius: 24, rim: 1.1, blur: 2, reflect: true }}
            >
              <span>Download PDF</span>
            </GlassButton>
          </div>
        </div>

        {/* Clean PDF Viewer Card */}
        <div className="rounded-[24px] sm:rounded-[32px] bg-white p-2.5 sm:p-5 shadow-[0_26px_68px_-26px_rgba(12,26,48,0.14)] border border-black/[0.06]">
          <div className="rounded-[18px] sm:rounded-[20px] overflow-hidden bg-[#e9eff5]">
            <object
              data={`${PROFILE.resumeLocalUrl}#toolbar=1&navpanes=0&view=FitH`}
              type="application/pdf"
              aria-label="Ayush Saha Resume PDF"
              className="w-full h-[800px] sm:h-[1200px] lg:h-[1550px] block"
            >
              <div className="flex flex-col items-center justify-center py-24 px-6 text-center gap-4">
                <GlassButton
                  type="button"
                  onClick={handleDownload}
                  className="glass-btn-light inline-flex items-center px-6 py-3 rounded-full text-[#0f1318] text-[14px] font-semibold"
                  options={{ radius: 24, rim: 1.05, blur: 2, reflect: true }}
                >
                  <span>Download PDF</span>
                </GlassButton>
              </div>
            </object>
          </div>
        </div>
      </div>
    </section>
  );
}
