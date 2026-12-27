import { useEffect, useRef, useState } from 'react';
import { Github, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import { GlassButton, GlassLink, GlassSurface } from './GlassSurface';
import GradualBlur from './GradualBlur';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        triggerRef.current?.focus();
        wasOpenRef.current = false;
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (e.key === 'Tab' && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey && (active === first || !menuRef.current.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !menuRef.current.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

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
        tint="rgba(241, 246, 249, 0.72)"
        autoHide
        opacity={1}
        saturation={1}
        hoverIntensity={1}
        zIndex={0}
      />
      <div className="container-shell relative z-10 pt-[max(0.85rem,env(safe-area-inset-top,0px))] sm:pt-[max(1.25rem,env(safe-area-inset-top,0px))] flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Plain "Portfolio" text in black — NO logo */}
        <a
          href="#start"
          className="pointer-events-auto inline-flex min-h-[44px] items-center px-1.5 py-2 text-[19px] sm:text-[22px] font-bold tracking-[-0.03em] text-black transition-opacity hover:opacity-70 shrink-0 rounded-full"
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
            className="glass-btn-light hidden min-[370px]:inline-flex h-[44px] px-3.5 sm:px-4 rounded-full text-black text-[10.5px] sm:text-[11px] font-semibold tracking-[0.06em] items-center gap-2 whitespace-nowrap"
            options={{ radius: 22, rim: 1.05, blur: 2, reflect: true }}
          >
            <span>LET&apos;S CONNECT</span>
            <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
          </GlassLink>
          <GlassButton
            ref={triggerRef}
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="nav-glass-circle w-[44px] h-[44px] rounded-full flex items-center justify-center text-black shrink-0"
            options={{ radius: 22, rim: 1.05, blur: 2, reflect: true }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </GlassButton>
        </div>
      </div>

      {/* Mobile & Tablet Backdrop + Accessible Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-[5] bg-[#0c1319]/20 backdrop-blur-[2px] pointer-events-auto"
            />
            <motion.div
              ref={menuRef}
              id="mobile-nav-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden relative z-20 pointer-events-auto mx-[max(1rem,env(safe-area-inset-left,0px))] sm:mx-6 mt-2.5 p-4 sm:p-5 max-h-[calc(100dvh-5.5rem-env(safe-area-inset-top,0px))] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-[0_24px_56px_rgba(12,18,26,0.18)]"
            >
              <div className="flex items-center justify-between px-3 pb-2 mb-1 border-b border-black/[0.08]">
                <span className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#535c66]">
                  Menu
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-[44px] h-[44px] -mr-2 items-center justify-center rounded-full text-black hover:bg-black/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav aria-label="Mobile navigation links" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center px-3 py-2.5 rounded-xl text-[15px] font-semibold tracking-[0.05em] text-black hover:bg-black/5 transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-between px-3 py-2.5 rounded-xl text-[15px] font-semibold tracking-[0.05em] text-black bg-[#f1f6f9] hover:bg-[#e7eff5] transition-colors mt-1"
                >
                  <span>LET&apos;S CONNECT</span>
                  <span className="w-2 h-2 rounded-full bg-[#00c88c]" />
                </a>
                <div className="h-px bg-black/10 my-2" />
                <div className="flex items-center gap-2 px-1">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[44px] items-center px-3 rounded-xl text-[14px] font-semibold text-black hover:text-[#0099ff] hover:bg-black/5 transition-colors"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[44px] items-center px-3 rounded-xl text-[14px] font-semibold text-black hover:text-[#0099ff] hover:bg-black/5 transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
