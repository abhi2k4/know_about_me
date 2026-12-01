import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import TechStack from "@/components/TechStack";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { useGoToSection } from "@/hooks/useGoToSection";
import { useProjects } from "@/hooks/useProjects";
import { useExperiences } from "@/hooks/useExperiences";

/**
 * The footer sits fixed beneath the page; the page carries a bottom margin of the
 * footer's height, so the last section lifts away like a curtain to reveal it.
 * Falls back to a normal footer when it is taller than the viewport.
 */
const useCurtain = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [fits, setFits] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      setHeight(el.offsetHeight);
      setFits(el.offsetHeight < window.innerHeight * 0.95);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return { ref, height, fits };
};

const Index = () => {
  const { hash } = useLocation();
  const goToSection = useGoToSection();
  // Same cached queries the sections use; their content shifts layout once loaded.
  const { isLoading: projectsLoading } = useProjects();
  const { isLoading: experiencesLoading } = useExperiences();
  const layoutReady = !projectsLoading && !experiencesLoading;
  const curtain = useCurtain();

  // Deep links like /#contact arrive from other pages; scroll once async sections have rendered.
  useEffect(() => {
    if (!hash || !layoutReady) return;
    const id = setTimeout(() => goToSection(hash.slice(1)), 150);
    return () => clearTimeout(id);
  }, [hash, layoutReady, goToSection]);

  return (
    <div className="relative min-h-screen bg-[#040404]">
      <Header />
      <main
        className="relative z-10 bg-ink"
        style={{ marginBottom: curtain.fits ? curtain.height : 0 }}
      >
        <Hero />
        <div className="revamp font-grotesk">
          <About />
          <Projects />
          <Experience />
          <TechStack />
          <Services />
          <Contact />
        </div>
      </main>
      <div ref={curtain.ref} className={curtain.fits ? "fixed inset-x-0 bottom-0 z-0" : "relative"}>
        <Footer />
      </div>
    </div>
  );
};

export default Index;
