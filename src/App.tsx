import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BioSection } from './components/BioSection';
import { SkillsSection } from './components/SkillsSection';
import { ResumeSection } from './components/ResumeSection';
import { ProjectsSection } from './components/ProjectsSection';
import { StarWaveContact } from './components/StarWaveContact';
import { Footer } from './components/Footer';
import { MonogramLoader } from './components/MonogramLoader';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = 'ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches;

    if (prefersReduced || isTouch) return;

    const lenis = new Lenis({
      smoothWheel: true,
      duration: 1.15,
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCb);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const section = document.getElementById(href.slice(1));
      if (!section) return;

      e.preventDefault();

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      let targetY: number;

      if (section.id === 'start') {
        targetY = 0;
      } else if (section.dataset.scrollAlign === 'end') {
        const rect = section.getBoundingClientRect();
        targetY = rect.top + window.scrollY + rect.height - window.innerHeight;
      } else {
        const focusEl = section.querySelector<HTMLElement>('[data-scroll-center]') ?? section;
        const rect = focusEl.getBoundingClientRect();
        const elTop = rect.top + window.scrollY;
        const navOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 84;

        if (focusEl !== section || rect.height < window.innerHeight) {
          targetY = elTop + rect.height / 2 - window.innerHeight / 2;
        } else {
          targetY = elTop - navOffset;
        }
      }

      targetY = Math.max(0, Math.min(maxScroll, Math.round(targetY)));

      const win = window as unknown as {
        __lenis?: Lenis;
        __skillsGateBypassUntil?: number;
      };
      win.__skillsGateBypassUntil = performance.now() + 300;
      window.dispatchEvent(
        new CustomEvent('skills:anchor-jump', { detail: { targetY, sectionId: section.id } })
      );

      if (win.__lenis) {
        win.__lenis.scrollTo(targetY, { immediate: true, force: true });
      }
      window.scrollTo({ top: targetY, behavior: 'auto' });
      window.history.replaceState(null, '', href);
    };

    document.addEventListener('click', onAnchorClick);
    return () => document.removeEventListener('click', onAnchorClick);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#f1f6f9]">
      <MonogramLoader />
      <Navbar />
      <main>
        <HeroSection />
        <BioSection />
        <SkillsSection />
        <ResumeSection />
        <ProjectsSection />
        <StarWaveContact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
