import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";
import CaseStudyDialog from "@/components/CaseStudyDialog";
import { useProjects, type Project } from "@/hooks/useProjects";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { splitTitle } from "@/lib/site";

// Each card gets its own paper stock; they read as a set, not a rainbow.
const THEMES = [
  { tone: "light", card: "bg-bone text-ink", muted: "text-ink/55", chip: "border-ink/15", accent: "text-cobalt", frame: "bg-ink" },
  { tone: "dark", card: "bg-cobalt text-bone", muted: "text-bone/65", chip: "border-bone/25", accent: "text-butter", frame: "bg-ink" },
  { tone: "light", card: "bg-sand text-ink", muted: "text-ink/55", chip: "border-ink/15", accent: "text-persimmon", frame: "bg-ink" },
  { tone: "dark", card: "bg-graphite text-bone ring-1 ring-inset ring-white/10", muted: "text-bone/55", chip: "border-bone/20", accent: "text-persimmon", frame: "bg-black" },
  { tone: "light", card: "bg-butter text-ink", muted: "text-ink/60", chip: "border-ink/20", accent: "text-cobalt", frame: "bg-ink" },
];

// "Opscend: know why the deploy broke" also splits into a name and a tagline.
const splitName = (title: string) => {
  const [name, sub] = splitTitle(title);
  if (sub) return [name, sub] as const;
  const i = title.indexOf(": ");
  return i > 0 ? ([title.slice(0, i), title.slice(i + 2)] as const) : ([title, ""] as const);
};

const Card = ({
  project,
  index,
  total,
  progress,
  onOpen,
  onHover,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  onOpen: () => void;
  onHover: (on: boolean) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const theme = THEMES[index % THEMES.length];
  const [name, subtitle] = splitName(project.title);

  // As later cards arrive, earlier ones shrink back into the stack and dim.
  const targetScale = 1 - (total - 1 - index) * 0.045;
  const scale = useTransform(progress, [index / total, 1], [1, reduceMotion ? 1 : targetScale]);
  const dim = useTransform(progress, [index / total, Math.min(1, (index + 1) / total)], [0, index === total - 1 ? 0 : 0.35]);

  // The screenshot drifts inside its frame for depth.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-12%", "0%"]);
  const frameRotate = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [6, 0]);

  return (
    <div ref={ref} className="sticky top-0 flex h-[100svh] items-start justify-center px-3 pt-[11svh] sm:px-6">
      <motion.article
        data-tone={theme.tone}
        style={{ scale, top: index * 22 }}
        onClick={onOpen}
        onPointerEnter={(e) => e.pointerType === "mouse" && onHover(true)}
        onPointerLeave={() => onHover(false)}
        className={`relative grid h-[80svh] grid-rows-[auto_minmax(0,1fr)] md:grid-rows-1 w-full max-w-[1400px] origin-top cursor-pointer will-change-transform overflow-hidden rounded-[28px] md:cursor-none md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:rounded-[36px] ${theme.card}`}
      >
        {/* Copy */}
        <div className="relative z-10 flex flex-col p-6 sm:p-9 md:p-12">
          <div className={`flex items-center justify-between font-code text-[11px] ${theme.muted}`}>
            <span>{project.tags.slice(0, 2).join(" + ")}</span>
            {project.demo_url && <span>live ↗</span>}
          </div>

          <h3 className="mt-6 font-display text-[clamp(2.4rem,5.6vw,5.6rem)] font-semibold leading-[0.92] tracking-[-0.045em] md:mt-auto">{name}</h3>
          {subtitle && <p className={`mt-3 font-display text-xl font-light tracking-[-0.01em] md:text-[1.7rem] md:leading-tight ${theme.accent}`}>{subtitle}</p>}
          <p className={`mt-5 line-clamp-3 max-w-md text-[15px] leading-relaxed ${theme.muted}`}>{project.description}</p>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <span key={tag} className={`rounded-full border px-3 py-1 font-code text-[10.5px] ${theme.chip}`}>
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 md:mt-8">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              className="group flex h-11 items-center gap-2 rounded-full bg-current pl-5 pr-1.5 text-sm font-medium"
            >
              <span className={theme.card.includes("text-ink") ? "text-bone" : "text-ink"}>Case study</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${theme.card.split(" ")[0]}`}>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </button>
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`flex h-11 items-center rounded-full border px-4 text-sm font-medium transition-opacity hover:opacity-70 ${theme.chip}`}
              >
                Visit
              </a>
            )}
            {project.code_url && (
              <a
                href={project.code_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`${name} source code`}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition-opacity hover:opacity-70 ${theme.chip}`}
              >
                <Github className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Screenshot in a tilted window frame */}
        <div className="relative min-h-0 px-4 pb-4 sm:px-6 md:p-8 md:pl-0">
          <motion.div
            style={{ rotate: frameRotate }}
            className={`relative h-full will-change-transform min-h-[180px] origin-bottom-left overflow-hidden rounded-[18px] p-1.5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.45)] ${theme.frame}`}
          >
            <div className="flex h-6 items-center gap-1.5 px-2.5">
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
            </div>
            <div className="relative h-[calc(100%-1.5rem)] overflow-hidden rounded-[12px] bg-graphite">
              {!project.images?.[0] && (
                <div className="absolute inset-0 flex flex-col justify-end bg-[radial-gradient(120%_90%_at_80%_10%,rgba(47,60,245,0.55),transparent_60%)] p-6 font-code text-[12px] leading-relaxed text-bone/70 md:p-8">
                  <p className="text-bone/40">$ {name.toLowerCase().replace(/\s+/g, "-")} --about</p>
                  <p className="mt-2 max-w-md">{project.description}</p>
                  <p className="mt-3 text-butter">
                    ready<span className="animate-blink">_</span>
                  </p>
                </div>
              )}
              {project.images?.[0] && (
                <motion.img
                  style={{ y: imgY }}
                  src={getOptimizedImageUrl(project.images[0], 1400)}
                  srcSet={`${getOptimizedImageUrl(project.images[0], 700)} 700w, ${getOptimizedImageUrl(project.images[0], 1400)} 1400w`}
                  sizes="(max-width: 767px) 100vw, 55vw"
                  decoding="async"
                  alt={`${name} screenshot`}
                  loading="lazy"
                  className="absolute inset-x-0 top-0 h-[115%] w-full object-cover object-top"
                />
              )}
            </div>
          </motion.div>
        </div>

        <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-black" />
      </motion.article>
    </div>
  );
};

/** Mounted only once data exists, so the scroll target is real when useScroll binds. */
const Stack = ({
  projects,
  onOpen,
  onHover,
}: {
  projects: Project[];
  onOpen: (p: Project) => void;
  onHover: (on: boolean) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="relative mt-8">
      {projects.map((project, i) => (
        <Card
          key={project.id}
          project={project}
          index={i}
          total={projects.length}
          progress={scrollYProgress}
          onOpen={() => onOpen(project)}
          onHover={onHover}
        />
      ))}
    </div>
  );
};

/** A soft bubble that replaces the cursor over project cards. */
const CursorBubble = ({ show, x, y }: { show: boolean; x: MotionValue<number>; y: MotionValue<number> }) =>
  createPortal(
    <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[70] hidden md:block">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 30 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="-ml-12 -mt-12 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-persimmon text-ink shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)]"
          >
            <span className="font-display text-lg font-semibold leading-none">Open</span>
            <ArrowUpRight className="mt-1 h-4 w-4" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );

const Projects = () => {
  const { data: projects = [], isLoading } = useProjects();
  const [selected, setSelected] = useState<Project | null>(null);
  const [hovering, setHovering] = useState(false);
  const featured = projects.slice(0, 5);

  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const x = useSpring(mx, { stiffness: 500, damping: 40, mass: 0.4 });
  const y = useSpring(my, { stiffness: 500, damping: 40, mass: 0.4 });

  return (
    <Sheet id="projects" tone="ink">
      <div
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
      >
        <div className="px-5 pt-24 sm:px-10 md:pt-36">
          <Eyebrow tone="bone" note="the ones I'd show first">
            Selected work
          </Eyebrow>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-[clamp(3.2rem,11vw,11rem)] font-semibold leading-[0.86] tracking-[-0.055em]">
              <motion.span
                initial={{ y: "40%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease }}
                className="block"
              >
                Things I've
              </motion.span>
              <motion.span
                initial={{ y: "40%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease, delay: 0.1 }}
                className="block font-light text-persimmon"
              >
                shipped.
              </motion.span>
            </h2>
            <p className="max-w-xs text-[15px] leading-relaxed text-bone/55 md:pb-4 md:text-right">
              Production platforms, distributed systems and AI products. Tap any card for the full case study.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-3 py-16 sm:px-6">
            <div className="h-[70svh] animate-pulse rounded-[36px] bg-white/[0.04]" />
          </div>
        ) : (
          <Stack
            projects={featured}
            onOpen={(project) => {
              setHovering(false);
              setSelected(project);
            }}
            onHover={setHovering}
          />
        )}

        <div className="flex flex-col items-center gap-6 px-5 pb-36 pt-10 text-center sm:px-10 md:pb-44">
          <p className="font-display text-2xl font-light text-bone/60 md:text-3xl">There's more where that came from.</p>
          <Link
            to="/projects"
            className="group inline-flex h-14 items-center gap-3 rounded-full bg-bone pl-6 pr-2 text-[15px] font-medium text-ink transition-colors hover:bg-white"
          >
            Browse the full archive
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bone">
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>

      <CursorBubble show={hovering && !selected} x={x} y={y} />
      <CaseStudyDialog project={selected} onClose={() => setSelected(null)} />
    </Sheet>
  );
};

export default Projects;
