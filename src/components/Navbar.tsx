import { useState } from 'react';
import { Github, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import { GlassButton, GlassLink, GlassSurface } from './GlassSurface';
import GradualBlur from './GradualBlur';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] pointer-events-none">
      <GradualBlur
        position="top"
        target="page"
        height="6rem"
        strength={2}
        layers={8}
        curve="linear"
        exponential
        tint="rgba(241, 246, 249, 0.6)"
        autoHide
        opacity={1}
        saturation={1}
        hoverIntensity={1}
        zIndex={0}
      />
      <div className="container-shell relative z-10 pt-[max(1rem,env(safe-area-inset-top,0px))] sm:pt-[max(1.25rem,env(safe-area-inset-top,0px))] flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Plain "Portfolio" text in black — NO logo */}
        <a
          href="#start"
          className="pointer-events-auto inline-flex min-h-[44px] items-center px-1 py-2 text-[19px] sm:text-[22px] font-bold tracking-[-0.03em] text-black transition-opacity hover:opacity-70 shrink-0"
        >
          {PROFILE.brand}
        </a>

        {/* Right: Desktop Liquid Glass Navbar */}
        <div className="hidden lg:flex items-center gap-2.5 pointer-events-auto">
          <GlassSurface
            className="nav-glass-pill rounded-full px-5 xl:px-6 py-3 flex items-center gap-5 xl:gap-7"
            options={{ radius: 24, rim: 1.1, blur: 2, reflect: true }}
          >
            <nav aria-label="Main navigation" className="flex items-center gap-5 xl:gap-7">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[12px] font-semibold tracking-[0.07em] text-black transition-opacity hover:opacity-55 whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </GlassSurface>

          <GlassLink
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
            className="nav-glass-circle w-[44px] h-[44px] rounded-full flex items-center justify-center text-black transition-transform hover:scale-105 shrink-0"
            options={{ radius: 22, rim: 1.1, blur: 2, reflect: true }}
          >
            <Github className="w-[17px] h-[17px] text-black" strokeWidth={2} />
          </GlassLink>

          <GlassLink
            href="#contact"
            className="glass-btn-light h-[44px] px-5 xl:px-6 rounded-full text-black text-[12px] font-semibold tracking-[0.06em] inline-flex items-center gap-2.5 transition-transform duration-300 hover:-translate-y-[1px] whitespace-nowrap shrink-0"
            options={{ radius: 22, rim: 1.1, blur: 2, reflect: true }}
          >
            <span>LET&apos;S CONNECT</span>
            <span className="w-1.5 h-1.5 rounded-full bg-black" />
          </GlassLink>
        </div>

        {/* Mobile & Tablet menu controls */}
        <div className="flex lg:hidden items-center gap-2 pointer-events-auto shrink-0">
          <GlassLink
            href="#contact"
            className="glass-btn-light h-[44px] px-3.5 sm:px-4 rounded-full text-black text-[10.5px] sm:text-[11px] font-semibold tracking-[0.06em] inline-flex items-center gap-2 whitespace-nowrap"
            options={{ radius: 22, rim: 1.05, blur: 2, reflect: true }}
          >
            <span>LET&apos;S CONNECT</span>
            <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
          </GlassLink>
          <GlassButton
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="nav-glass-circle w-[44px] h-[44px] rounded-full flex items-center justify-center text-black shrink-0"
            options={{ radius: 22, rim: 1.05, blur: 2, reflect: true }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </GlassButton>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden relative z-10 pointer-events-auto mx-4 sm:mx-6 mt-3 p-4 sm:p-5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-[0_24px_56px_rgba(12,18,26,0.16)]"
          >
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-3 rounded-xl text-[14px] font-semibold tracking-[0.05em] text-black hover:bg-black/5 transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <div className="h-px bg-black/10 my-2" />
              <div className="flex items-center gap-3 px-3 pt-1">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-semibold text-black hover:text-[#0099ff]"
                >
                  GitHub ↗
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-semibold text-black hover:text-[#0099ff]"
                >
                  LinkedIn ↗
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
