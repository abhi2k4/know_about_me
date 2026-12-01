import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";
import { useExperiences, type Experience as Role } from "@/hooks/useExperiences";

// "Aug 2025 - Jan 2026" → "2025"
const yearOf = (duration?: string) => duration?.match(/\d{4}/)?.[0] ?? "—";

const RoleItem = ({ role, index, onActive, active }: { role: Role; index: number; onActive: (i: number) => void; active: boolean }) => {
  const ref = useRef<HTMLLIElement>(null);
  // "Active" while the role crosses the middle band of the screen.
  const centered = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const seen = useInView(ref, { once: true, margin: "0px 0px -30% 0px" });

  useEffect(() => {
    if (centered) onActive(index);
  }, [centered, index, onActive]);

  return (
    <li ref={ref} className="relative py-12 first:pt-0 md:py-16">
      <motion.div
        animate={{ opacity: active ? 1 : 0.32 }}
        transition={{ duration: 0.5 }}
        className="md:pl-2"
      >
        <p className="font-code text-[11px] text-ink/55">
          {role.duration}
          {index === 0 && <span className="text-persimmon"> · most recent</span>}
        </p>
        <h3 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.8rem)] font-semibold leading-[1] tracking-[-0.04em]">{role.title}</h3>
        <p className="mt-3 text-xl font-medium tracking-[-0.01em] md:text-2xl">
          at{" "}
          <span data-on={seen} className="marker px-0.5 font-display font-semibold">
            {role.company}
          </span>
        </p>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/65">{role.description}</p>
      </motion.div>
    </li>
  );
};

const Experience = () => {
  const listRef = useRef<HTMLOListElement>(null);
  const { data: experiences = [], isLoading } = useExperiences();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 50%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const current = experiences[active];

  return (
    <Sheet id="experience" tone="bone">
      <div className="px-5 pb-32 pt-24 sm:px-10 md:pb-44 md:pt-36">
        <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
          {/* Sticky rail */}
          <div className="md:sticky md:top-28 md:h-[calc(100svh-9rem)] md:self-start">
            <div className="flex h-full flex-col">
              <Eyebrow note="most recent first">Journey</Eyebrow>
              <h2 className="mt-8 font-display text-[clamp(2.8rem,6.4vw,6rem)] font-semibold leading-[0.92] tracking-[-0.05em]">
                Where I've done the work.
              </h2>

              <div className="mt-auto hidden md:block">
                <div className="flex items-end gap-5">
                  <div className="relative h-[clamp(7rem,13vw,12rem)] overflow-hidden font-display text-[clamp(7rem,13vw,12rem)] font-light leading-none tracking-[-0.06em]">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={active}
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        exit={{ y: "-100%" }}
                        transition={{ duration: 0.7, ease }}
                        className="block tabular-nums"
                      >
                        {yearOf(current?.duration)}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="pb-4">
                    <p className="font-code text-[11px] text-ink/45">started at</p>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={current?.company ?? "loading"}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35 }}
                        className="mt-1 max-w-[14rem] truncate font-display text-xl font-semibold text-cobalt"
                      >
                        {current?.company ?? "…"}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>
                <div className="mt-6 h-[3px] w-full overflow-hidden rounded-full bg-ink/10">
                  <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-ink" />
                </div>
                <Link
                  to="/journey"
                  className="group mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-ink/70 transition-colors hover:text-ink"
                >
                  Full timeline
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>

          <ol ref={listRef} className="divide-y divide-ink/10 md:pb-[28svh] md:pt-[22svh]">
            {isLoading
              ? [...Array(3)].map((_, i) => (
                  <li key={i} className="py-12">
                    <div className="h-3 w-24 animate-pulse rounded bg-ink/10" />
                    <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-ink/10" />
                    <div className="mt-4 h-4 w-full animate-pulse rounded bg-ink/10" />
                  </li>
                ))
              : experiences.map((role, i) => (
                  <RoleItem key={role.id} role={role} index={i} active={i === active} onActive={setActive} />
                ))}
          </ol>

          <Link
            to="/journey"
            className="group inline-flex items-center gap-2 text-[15px] font-medium text-ink/70 md:hidden"
          >
            Full timeline
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Sheet>
  );
};

export default Experience;
