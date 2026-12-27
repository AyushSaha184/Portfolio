import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { PROFILE } from '../data/portfolio';
import LightTunnel from './LightTunnel';
import { GlassLink } from './GlassSurface';

export function HeroSection() {
  return (
    <section
      id="start"
      className="relative bg-white overflow-hidden min-h-[100svh] max-h-[1100px] pt-[calc(5.5rem+env(safe-area-inset-top,0px))] pb-24 sm:pt-28 sm:pb-28 lg:pt-32 lg:pb-32 flex items-center"
    >
      {/* React Bits Light Tunnel Background — procedural WebGL2 adapts to any aspect ratio */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <LightTunnel
          cableColor="#0099ff"
          pulseColor="#a97cf8"
          tunnelColor="#ffffff"
          lightMode
        />
      </div>

      <div className="container-shell relative z-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(2rem,1.2rem+3.4vw,4.25rem)] font-medium leading-[1.06] tracking-[-0.032em] text-[#0f1318] max-w-[16ch]"
          >
            {PROFILE.heroHeadline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="hidden sm:block mt-6 sm:mt-7 text-[clamp(0.98rem,0.9rem+0.45vw,1.18rem)] leading-[1.6] text-[#59626d] max-w-[46ch]"
          >
            {PROFILE.heroSubtitle}
          </motion.p>

          <div className="mt-8 sm:mt-10 flex w-full sm:w-auto flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-[16rem] sm:max-w-none">
            <GlassLink
              href="#contact"
              className="glass-btn-light group inline-flex min-h-[48px] items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-[#0f1318] text-[15px] font-semibold tracking-[-0.01em] transition-transform duration-300 hover:-translate-y-[2px]"
              options={{ radius: 26, rim: 1.1, blur: 2, reflect: true }}
            >
              <span>Start a conversation</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#0f1318] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </GlassLink>

            <GlassLink
              href="#projects"
              className="glass-btn-light hidden sm:inline-flex min-h-[48px] items-center justify-center px-6 py-3.5 rounded-full text-[#0f1318] text-[15px] font-semibold tracking-[-0.01em] transition-transform duration-300 hover:-translate-y-[2px]"
              options={{ radius: 26, rim: 1.1, blur: 2, reflect: true }}
            >
              <span>What I build</span>
            </GlassLink>
          </div>
        </div>
      </div>

      {/* Subtle scroll cue */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-[max(3rem,calc(env(safe-area-inset-bottom,0px)+2.75rem))] sm:bottom-14 left-1/2 -translate-x-1/2 z-10 inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 text-[#535c66] hover:text-[#0f1318] transition-colors rounded-full"
      >
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">
          Scroll
        </span>
        <ChevronDown className="w-4 h-4 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
