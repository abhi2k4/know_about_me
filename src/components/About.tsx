import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { useGoToSection } from "@/hooks/useGoToSection";

const PHOTOS = [
  { src: "https://res.cloudinary.com/ds2uw5gcw/image/upload/v1782987796/know%20me/photos/ms_qkhpiq.jpg", label: "Microsoft GitTogether", where: "Mumbai, 2025" },
  { src: "https://res.cloudinary.com/ds2uw5gcw/image/upload/v1782987796/know%20me/photos/aws_fikp28.jpg", label: "AWS Summit", where: "Mumbai, 2025" },
  { src: "https://res.cloudinary.com/ds2uw5gcw/image/upload/v1782987796/know%20me/photos/ccd25_xji8tt.jpg", label: "Google Cloud Community Days", where: "Mumbai, 2025" },
  { src: "https://res.cloudinary.com/ds2uw5gcw/image/upload/v1782987796/know%20me/photos/next_j02zzm.jpg", label: ".next Summit", where: "Mumbai, 2024" },
  { src: "https://res.cloudinary.com/ds2uw5gcw/image/upload/v1782987796/know%20me/photos/dsaclub_fzgcjx.jpg", label: "Teaching at DSA Club", where: "Worli , 2024" },
];

// One idea per screen. [brackets] mark the phrase that carries the colour.
const BEATS = [
  "Hi, I'm Abhishek. I write software in [Mumbai.]",
  "I treat [performance as a feature,] down to the last ten percent.",
  "Lately: [distributed systems] and applied AI, with a careful UI on top.",
];

const Line = ({ text }: { text: string }) => {
  const words = text.split(/(\[[^\]]+\])/).flatMap((chunk) =>
    chunk.startsWith("[")
      ? chunk.slice(1, -1).split(" ").map((w) => ({ w, hot: true }))
      : chunk.split(" ").filter(Boolean).map((w) => ({ w, hot: false }))
  );
  return (
    <p className="font-display text-[clamp(2.3rem,5.2vw,5.4rem)] font-medium leading-[1.02] tracking-[-0.035em]">
      {words.map(({ w, hot }, i) => (
        <span key={i} className="-mb-[0.08em] inline-block overflow-hidden pb-[0.16em] align-bottom">
          <motion.span
            className={`inline-block ${hot ? "text-cobalt" : ""}`}
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-110%" }}
            transition={{ duration: 0.75, ease, delay: i * 0.03 }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </p>
  );
};

/** A loose deck: the current photo on top, the next ones peeking out, past ones tossed aside. */
const Deck = ({ active }: { active: number }) => (
  <div className="relative mx-auto aspect-[4/5] w-full max-w-[min(420px,62vw)] md:max-w-[440px]">
    {PHOTOS.map((p, i) => {
      const offset = i - active;
      const gone = offset < 0;
      return (
        <motion.figure
          key={p.label}
          initial={false}
          animate={
            gone
              ? { x: "-75%", y: "-8%", rotate: -16 - i * 3, opacity: 0, scale: 0.9 }
              : { x: `${offset * 5}%`, y: `${offset * 3}%`, rotate: [-2, 5, -4, 3, -6][offset] ?? 0, opacity: offset > 2 ? 0 : 1, scale: 1 - offset * 0.05 }
          }
          transition={{ type: "spring", stiffness: 140, damping: 20 }}
          style={{ zIndex: PHOTOS.length - offset }}
          className="absolute inset-0 rounded-[20px] bg-white p-2.5 pb-14 shadow-[0_30px_60px_-30px_rgba(20,18,16,0.55)]"
        >
          <img
            src={getOptimizedImageUrl(p.src, 900)}
            alt={p.label}
            loading="lazy"
            draggable={false}
            className="h-full w-full rounded-[12px] object-cover"
          />
          <figcaption className="absolute inset-x-4 bottom-3.5 flex items-baseline justify-between gap-3 text-ink">
            <span className="truncate text-[15px] font-medium">{p.label}</span>
            <span className="shrink-0 font-code text-[10px] text-ink/50">{p.where}</span>
          </figcaption>
        </motion.figure>
      );
    })}
  </div>
);

/** One segment of the beat progress bar, driven straight from scroll without re-rendering. */
const BeatBar = ({ progress, index }: { progress: MotionValue<number>; index: number }) => {
  const scaleX = useTransform(progress, (v) => Math.max(0, Math.min(1, v * BEATS.length - index)));
  return (
    <span className="relative h-1 w-10 overflow-hidden rounded-full bg-ink/10 sm:w-16">
      <motion.span className="absolute inset-0 origin-left rounded-full bg-ink" style={{ scaleX }} />
    </span>
  );
};

const About = () => {
  const wrap = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const goToSection = useGoToSection();
  const [beat, setBeat] = useState(0);
  const [photo, setPhoto] = useState(0);

  // Only commit state when the beat or photo index changes; React skips renders for identical values.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setBeat(Math.min(BEATS.length - 1, Math.floor(v * BEATS.length)));
    // Photos advance a little faster than the lines, so the deck keeps moving within a beat.
    setPhoto(Math.min(PHOTOS.length - 1, Math.floor(v * PHOTOS.length)));
  });

  return (
    <Sheet id="about" tone="bone" first>
      <div ref={wrap} className="relative" style={{ height: reduceMotion ? "auto" : `${BEATS.length * 100}svh` }}>
        <div className={`${reduceMotion ? "" : "sticky top-0 h-[100svh]"} flex flex-col px-5 pb-8 pt-24 sm:px-10 md:pt-28`}>
          <Eyebrow note="the short version">About</Eyebrow>

          <div className="grid flex-1 grid-rows-[minmax(0,1fr)_auto] items-center gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:grid-rows-1 md:gap-16">
            <div className="order-2 min-h-[9.5em] md:order-1 md:min-h-0">
              <AnimatePresence mode="wait">
                <motion.div key={beat} exit={{ opacity: 1 }} transition={{ duration: 0.45 }}>
                  <Line text={BEATS[beat]} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="order-1 flex h-full items-center md:order-2">
              <Deck active={photo} />
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="flex gap-1.5" aria-hidden>
              {BEATS.map((_, i) => (
                <BeatBar key={i} progress={scrollYProgress} index={i} />
              ))}
            </div>
            <button
              onClick={() => goToSection("contact")}
              className="text-[15px] font-medium text-ink underline decoration-ink/25 underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              <span className="hidden sm:inline">Open to full-time roles. </span>Say hello →
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
};

export default About;
