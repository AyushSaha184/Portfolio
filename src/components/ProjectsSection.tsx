import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Github } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE, PROJECTS } from '../data/portfolio';
import { GlassButton, GlassLink, GlassSurface } from './GlassSurface';
import { ScrollBlueTube } from './ScrollBlueTube';

gsap.registerPlugin(ScrollTrigger);

export function ProjectsSection() {
  const introRef = useRef<HTMLDivElement>(null);
  const expandTrackRef = useRef<HTMLDivElement>(null);
  const contactCardRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sendStage, setSendStage] = useState<'idle' | 'folding' | 'flying' | 'sent'>('idle');
  const sendTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      sendTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    const track = expandTrackRef.current;
    const card = contactCardRef.current;
    if (!track || !card) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set(card, {
        scale: 1,
        borderTopLeftRadius: '28px',
        borderTopRightRadius: '28px',
        borderBottomLeftRadius: '0px',
        borderBottomRightRadius: '0px',
        transformOrigin: '50% 0%',
      });
      return;
    }

    const getInitialScale = () => {
      const w = window.innerWidth;
      const edge = Math.max(20, Math.min(64, w * 0.06));
      const deckW = Math.min(1240, w - edge);
      // Match stacked card deck width on desktop while ensuring a clear zoom-in effect
      return Math.max(0.74, Math.min(0.92, deckW / w));
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        {
          scale: getInitialScale,
          borderTopLeftRadius: '38px',
          borderTopRightRadius: '38px',
          borderBottomLeftRadius: '28px',
          borderBottomRightRadius: '28px',
          transformOrigin: '50% 0%',
        },
        {
          scale: 1,
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
          borderBottomLeftRadius: '0px',
          borderBottomRightRadius: '0px',
          transformOrigin: '50% 0%',
          ease: 'none',
          scrollTrigger: {
            trigger: track,
            start: 'top 62%',
            end: 'bottom 100%',
            // Direct 1:1 scroll coupling: whole sheet (heading, inputs, button) scales together
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, track);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sendStage === 'folding' || sendStage === 'flying') return;

    sendTimersRef.current.forEach((id) => window.clearTimeout(id));
    sendTimersRef.current = [];

    const subject = encodeURIComponent(`Portfolio inquiry from ${name || 'visitor'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    const mailtoHref = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      window.location.href = mailtoHref;
      setSendStage('sent');
      sendTimersRef.current.push(window.setTimeout(() => setSendStage('idle'), 4500));
      return;
    }

    // Fold button -> launch paper plane -> confirm & open email client
    setSendStage('folding');
    sendTimersRef.current.push(
      window.setTimeout(() => setSendStage('flying'), 340),
      window.setTimeout(() => {
        setSendStage('sent');
        window.location.href = mailtoHref;
      }, 880),
      window.setTimeout(() => setSendStage('idle'), 5200)
    );
  };

  // Continues seamlessly from ResumeSection's bottom-center exit (x = 720) into a fluid S-curve across Projects
  const shipTubeD =
    'M 720 -60 L 720 55 C 720 205, 415 170, 245 275 C 75 380, 25 535, 165 555 C 305 575, 385 435, 520 445 C 660 455, 695 660, 865 655 C 1020 650, 1055 515, 1195 515 C 1295 515, 1355 565, 1410 620';

  return (
    <section
      id="projects"
      className="relative bg-[#f1f6f9]"
    >
      {/* Nordify-style spacious intro with scroll-extending 3D blue curve (no image) */}
      <div
        ref={introRef}
        className="relative overflow-hidden min-h-[58svh] sm:min-h-[72svh] lg:min-h-[82vh] flex flex-col justify-between pt-20 pb-16 sm:pt-28 sm:pb-24 lg:pt-32 lg:pb-28"
      >
        {/* Subtle iridescent fluid sheen drifting across behind headline & curve */}
        <div
          aria-hidden="true"
          className="iridescent-ribbon pointer-events-none absolute top-[14%] -left-[8%] w-[116%] h-[340px] opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 46% 32% at 24% 48%, rgba(110, 210, 255, 0.3), transparent 72%), radial-gradient(ellipse 40% 28% at 54% 42%, rgba(180, 140, 255, 0.25), transparent 70%), radial-gradient(ellipse 36% 24% at 78% 58%, rgba(130, 255, 224, 0.16), transparent 70%)',
            filter: 'blur(36px)',
          }}
        />

        {/* Scroll-Drawn 3D Blue Tube Line */}
        <ScrollBlueTube
          d={shipTubeD}
          viewBox="0 0 1440 820"
          triggerRef={introRef}
          start="top 74%"
          end="bottom 35%"
          scrub={0.45}
        />

        {/* Left-aligned giant two-line heading matching the reference rhythm */}
        <div className="container-shell relative z-10">
          <h2 className="text-[clamp(2.55rem,1.25rem+6.5vw,7.5rem)] font-medium leading-[0.98] tracking-[-0.042em] text-[#0f1318]">
            Projects
            <br />
            that{' '}
            <span className="font-script text-[#a97cf8] font-normal text-[1.12em] pr-1">
              ship.
            </span>
          </h2>
        </div>

        {/* Right-aligned editorial breathing space matching the reference layout (no image) */}
        <div className="container-shell relative z-10 pt-14 sm:pt-28 lg:pt-36 flex justify-end">
          <p className="text-[clamp(1.05rem,1.55vw,1.38rem)] leading-[1.58] text-[#55606c] max-w-[38ch]">
            {PROFILE.bioGoal}
          </p>
        </div>
      </div>

      {/* Tight Alternating White / Black Stacking Cards Deck */}
      <div className="relative">
        <div className="project-stack-deck mx-auto w-[min(1240px,calc(100%-clamp(20px,6vw,64px)))]">
          {PROJECTS.map((project, idx) => {
            const isLight = project.surface === 'accent';
            return (
              <article
                key={project.id}
                className={`sticky rounded-t-[24px] sm:rounded-t-[32px] px-5 sm:px-10 lg:px-14 pt-5 sm:pt-8 pb-12 sm:pb-20 lg:pb-24 min-h-[290px] sm:min-h-[360px] lg:min-h-[390px] ${
                  isLight
                    ? 'bg-white text-[#0f1318] border-t border-black/[0.06] shadow-[0_-12px_40px_-20px_rgba(12,26,48,0.12)]'
                    : 'bg-[#0d1014] text-white shadow-[0_-12px_40px_-20px_rgba(0,0,0,0.5)]'
                }`}
                style={{
                  top: `calc(var(--stack-base) + ${idx} * var(--stack-step))`,
                  zIndex: idx + 1,
                }}
              >
                {/* Clean Stacked Header Lip */}
                <div className="pb-4 sm:pb-8">
                  <h3
                    className={`text-[clamp(1.6rem,1.1rem+2.5vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.032em] ${
                      isLight ? 'text-[#0f1318]' : 'text-white'
                    }`}
                  >
                    {project.title}
                  </h3>
                </div>

                {/* Card Body */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end pt-1 sm:pt-2">
                  <div className="lg:col-span-8 space-y-4 sm:space-y-5 min-w-0">
                    <p
                      className={`text-[15px] sm:text-[18px] lg:text-[19px] leading-[1.55] max-w-[56ch] ${
                        isLight ? 'text-[#4e5863]' : 'text-white/78'
                      }`}
                    >
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2 sm:gap-2.5 pt-1">
                      {project.techStack.map((tech) => (
                        <GlassSurface
                          key={tech}
                          dark={!isLight}
                          className={`max-w-full px-3 sm:px-3.5 py-1.5 rounded-full inline-flex items-center text-[12px] sm:text-[13px] font-semibold ${
                            isLight
                              ? 'glass-chip-btn text-[#0f1318]'
                              : 'glass-chip-dark text-white'
                          }`}
                          options={{ radius: 18, rim: 1.0, blur: 1.5, reflect: false }}
                        >
                          <span className="sm:whitespace-nowrap">{tech}</span>
                        </GlassSurface>
                      ))}
                    </div>
                  </div>

                  {/* Liquid Glass Action Buttons */}
                  <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5 sm:gap-3">
                    {project.demoUrl && (
                      <GlassLink
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        dark={!isLight}
                        className={`inline-flex min-h-[44px] items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[13.5px] sm:text-[14px] font-semibold transition-transform duration-200 hover:-translate-y-[2px] ${
                          isLight
                            ? 'glass-btn-light text-[#0f1318]'
                            : 'glass-btn-on-dark text-white'
                        }`}
                        options={{ radius: 24, rim: 1.15, blur: 2, reflect: false }}
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </GlassLink>
                    )}
                    <GlassLink
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dark={!isLight}
                      className={`inline-flex min-h-[44px] items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[13.5px] sm:text-[14px] font-semibold transition-transform duration-200 hover:-translate-y-[2px] ${
                        isLight
                          ? 'glass-btn-light text-[#0f1318]'
                          : 'glass-btn-on-dark text-white'
                      }`}
                      options={{ radius: 24, rim: 1.15, blur: 2, reflect: false }}
                    >
                      <Github className="w-4 h-4 shrink-0" />
                      <span>Source Code</span>
                    </GlassLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Expanding White Contact Form Sheet — entire sheet (heading, inputs, button) scales smoothly together */}
        <div
          id="contact"
          ref={expandTrackRef}
          data-scroll-align="end"
          className="relative z-20 -mt-10 sm:-mt-16 min-h-[150dvh] sm:min-h-[168dvh] flex flex-col overflow-x-clip"
        >
          <div className="sticky top-0 w-full min-h-[100dvh] flex justify-center items-start">
            <div
              ref={contactCardRef}
              className="w-full min-h-[100dvh] bg-white text-[#0f1318] shadow-[0_-24px_80px_-28px_rgba(12,26,48,0.22)] flex flex-col justify-center pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 will-change-transform"
            >
              <div className="mx-auto w-full max-w-[1320px] px-6 sm:px-12 lg:px-16">
                <h2 className="text-[clamp(2.2rem,1.25rem+4vw,5rem)] font-medium leading-[1.06] tracking-[-0.036em] text-[#0f1318] mb-8 sm:mb-12">
                  When should we start?
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="block space-y-2">
                      <span className="text-[13px] font-medium text-[#6c7682]">
                        name
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-[14px] bg-[#eff4f7] px-5 py-4 text-[16px] text-[#0f1318] placeholder:text-[#9aa5b1] outline-none ring-2 ring-transparent focus:ring-[#0099ff]/40 transition"
                      />
                    </label>

                    <label className="block space-y-2">
                      <span className="text-[13px] font-medium text-[#6c7682]">
                        email
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-[14px] bg-[#eff4f7] px-5 py-4 text-[16px] text-[#0f1318] placeholder:text-[#9aa5b1] outline-none ring-2 ring-transparent focus:ring-[#0099ff]/40 transition"
                      />
                    </label>
                  </div>

                  <label className="block space-y-2">
                    <span className="text-[13px] font-medium text-[#6c7682]">
                      What&apos;s this about?
                    </span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="A few sentences about the role, idea, or project."
                      className="w-full rounded-[14px] bg-[#eff4f7] px-5 py-4 text-[16px] text-[#0f1318] placeholder:text-[#9aa5b1] outline-none ring-2 ring-transparent focus:ring-[#0099ff]/40 transition resize-none"
                    />
                  </label>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <div className="relative inline-flex">
                      <GlassButton
                        type="submit"
                        data-stage={sendStage}
                        className="fold-send-btn glass-btn-light group relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-[#0f1318] text-[15px] font-semibold transition-transform duration-200 hover:-translate-y-[2px]"
                        options={{ radius: 26, rim: 1.1, blur: 2, reflect: true }}
                      >
                        <span className="fold-send-label inline-flex items-center gap-2.5">
                          <span>{sendStage === 'sent' ? 'Opening email client' : 'Send message'}</span>
                          {sendStage === 'sent' ? (
                            <Check className="fold-send-check w-4 h-4 text-[#0f1318]" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 text-[#0f1318] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          )}
                        </span>
                      </GlassButton>

                      {/* Folded paper plane + subtle dashed takeoff trail */}
                      <svg
                        aria-hidden="true"
                        data-stage={sendStage}
                        className="fold-send-trail"
                        viewBox="0 0 110 54"
                        fill="none"
                      >
                        <path
                          d="M 4 50 Q 46 34 104 4"
                          stroke="#0f1318"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeDasharray="4 5"
                        />
                      </svg>
                      <svg
                        aria-hidden="true"
                        data-stage={sendStage}
                        className="fold-send-plane w-6 h-6"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M21.5 3.5L2.5 11.2L9.8 14L21.5 3.5Z"
                          fill="#0f1318"
                        />
                        <path
                          d="M21.5 3.5L9.8 14L12.6 21.3L21.5 3.5Z"
                          fill="#0f1318"
                          fillOpacity="0.72"
                        />
                        <path
                          d="M9.8 14L12.6 21.3L14.5 16.5L9.8 14Z"
                          fill="#0b1117"
                          fillOpacity="0.45"
                        />
                      </svg>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
