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
