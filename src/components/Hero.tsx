import { useRef, useState } from "react";
import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Magnetic from "@/components/Magnetic";
import { useGoToSection } from "@/hooks/useGoToSection";

const NAME = "ABHISHEK";
const ease = [0.16, 1, 0.3, 1] as const;

const useDepth = (sx: MotionValue<number>, sy: MotionValue<number>, amount: number) => ({
  x: useTransform(sx, (v) => v * amount),
  y: useTransform(sy, (v) => v * amount),
});

const HEAVY = 800;
const LIGHT = 340;

/** One letter of the name; its weight is driven by how close the cursor is. */
const Letter = ({
  letter,
  index,
  weight,
  register,
}: {
  letter: string;
  index: number;
  weight: MotionValue<number>;
  register: (el: HTMLSpanElement | null) => void;
}) => (
  <span className="inline-block overflow-hidden pb-[0.04em]">
    <motion.span
      ref={register}
      className="inline-block"
      style={{ fontWeight: weight }}
      initial={{ y: "105%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 1.1, ease, delay: 0.25 + index * 0.05 }}
    >
      {letter}
    </motion.span>
  </span>
);

const useLetterWeights = (count: number) => {
  const springs = Array.from({ length: count }, () =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- count is a constant
    useSpring(HEAVY, { stiffness: 120, damping: 20, mass: 0.6 })
  );
  return springs;
};

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const goToSection = useGoToSection();
  const [loaded, setLoaded] = useState({ bg: false, fg: false });

  // Pointer parallax: each layer drifts by a different depth, faking a 3D room.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 });
  const sy = useSpring(py, { stiffness: 60, damping: 18 });
  const bgPointer = useDepth(sx, sy, -14);
  const namePointer = useDepth(sx, sy, 10);
  const fgPointer = useDepth(sx, sy, 26);

  // Letters near the cursor ease from heavy to light, as if the name gives way under it.
  const weights = useLetterWeights(NAME.length);
  const letterEls = useRef<(HTMLSpanElement | null)[]>([]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    px.set(e.clientX / window.innerWidth - 0.5);
    py.set(e.clientY / window.innerHeight - 0.5);
    const radius = window.innerWidth * 0.2;
    letterEls.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), (e.clientY - (r.top + r.height / 2)) * 0.6);
      const t = Math.max(0, 1 - d / radius);
      weights[i].set(HEAVY - (HEAVY - LIGHT) * t * t * (3 - 2 * t));
    });
  };

  const onPointerLeave = () => weights.forEach((w) => w.set(HEAVY));

  // Scroll: the name sinks behind the person while the room pulls away.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bgScrollY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 160]);
  const nameScrollY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 260]);
  const nameScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 0.86]);
  const fgScrollY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 60]);
  const uiOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  const imgClass = "h-full w-full select-none object-cover object-[50%_18%] sm:object-[center_25%] md:object-[center_30%]";

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink font-grotesk"
    >
      {/* Layer 1 — the room */}
      <motion.div style={{ y: bgScrollY }} className="absolute -inset-6 z-0">
        <motion.div style={bgPointer} className="h-full w-full translate-y-[11%] md:translate-y-0">
          <motion.picture
            initial={{ scale: 1.12, opacity: 0 }}
            animate={loaded.bg ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 1.8, ease }}
            className="block h-full w-full"
          >
            <source media="(max-width: 768px)" srcSet="/portfolio-mobile.webp" type="image/webp" />
            <source srcSet="/portfolio.webp" type="image/webp" />
            <img
              src="/portfolio.webp"
              alt=""
              fetchPriority="high"
              decoding="async"
              onLoad={() => setLoaded((l) => ({ ...l, bg: true }))}
              className={`${imgClass} brightness-[0.55] contrast-[1.05] saturate-[0.85]`}
            />
          </motion.picture>
        </motion.div>
      </motion.div>

      {/* Layer 2 — the name, sitting between the room and the person */}
      <motion.div
        style={{ y: nameScrollY, scale: nameScale }}
        className="pointer-events-none absolute inset-x-0 top-[10%] z-10 flex justify-center md:top-[13%]"
      >
        <motion.h1 style={namePointer} className="select-none">
          <span className="sr-only">Abhishek Thormothe — Full Stack Software Engineer in Mumbai</span>
          <span
            aria-hidden
            className="flex font-display text-[18.5vw] leading-[0.8] tracking-[-0.06em] text-bone md:text-[16.5vw]"
          >
            {NAME.split("").map((letter, i) => (
              <Letter
                key={i}
                letter={letter}
                index={i}
                weight={weights[i]}
                register={(el) => (letterEls.current[i] = el)}
              />
            ))}
          </span>
        </motion.h1>
      </motion.div>

      {/* Layer 3 — the person (transparent cutout) */}
      <motion.div style={{ y: fgScrollY }} className="pointer-events-none absolute -inset-6 z-20">
        <motion.div style={fgPointer} className="h-full w-full translate-y-[11%] md:translate-y-0">
          <motion.picture
            initial={{ y: 60, opacity: 0 }}
            animate={loaded.fg ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 1.4, ease, delay: 0.35 }}
            className="block h-full w-full"
          >
            <source media="(max-width: 768px)" srcSet="/portfolio-f-mobile.webp" type="image/webp" />
            <source srcSet="/portfolio-f.webp" type="image/webp" />
            <img
              src="/portfolio-f.webp"
              alt="Abhishek Thormothe seated at a desk"
              fetchPriority="high"
              decoding="async"
              onLoad={() => setLoaded((l) => ({ ...l, fg: true }))}
              className={`${imgClass} brightness-[0.92]`}
            />
          </motion.picture>
        </motion.div>
      </motion.div>

      {/* Grounding gradient + vignette */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(120%_80%_at_50%_30%,transparent_40%,rgba(4,4,4,0.65)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[45%] bg-gradient-to-t from-ink via-ink/75 to-transparent" />

      {/* Layer 4 — interface */}
      <motion.div
        style={{ opacity: uiOpacity }}
        className="absolute inset-x-0 bottom-0 z-30 flex flex-col gap-7 px-5 pb-8 sm:px-10 md:flex-row md:items-end md:justify-between md:pb-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.9 }}
          className="max-w-[30rem]"
        >
          <p className="text-[13px] text-bone/55">Open to full-time engineering roles</p>
          <p className="mt-2 text-[19px] font-medium leading-snug tracking-[-0.015em] text-bone sm:text-[22px]">
            Software engineer in Mumbai. I build full-stack platforms, data systems and applied-AI products.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 1.05 }}
          className="flex items-center gap-6"
        >
          <Magnetic>
            <button
              onClick={() => goToSection("contact")}
              className="group flex h-12 items-center gap-3 whitespace-nowrap rounded-full bg-bone pl-5 pr-1.5 text-[15px] font-semibold text-ink transition-colors hover:bg-butter"
            >
              Start a conversation
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-bone">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </button>
          </Magnetic>
          <button
            onClick={() => goToSection("projects")}
            className="group flex items-center gap-1.5 whitespace-nowrap text-[15px] font-medium text-bone/75 underline decoration-bone/25 underline-offset-[6px] transition-colors hover:text-bone hover:decoration-bone"
          >
            See the work
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
