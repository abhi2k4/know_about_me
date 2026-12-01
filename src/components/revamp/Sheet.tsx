import { forwardRef, useRef } from "react";
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";

export type Tone = "bone" | "ink" | "cobalt";

const TONES: Record<Tone, string> = {
  bone: "bg-bone text-ink",
  ink: "bg-ink text-bone",
  cobalt: "bg-cobalt text-bone",
};

/**
 * A full-bleed section that slides up over the previous one like a sheet of paper:
 * it overlaps by a rounded lip and its side insets close as it reaches the top.
 */
export const Sheet = forwardRef<
  HTMLElement,
  { id: string; tone: Tone; className?: string; children: React.ReactNode; first?: boolean; flatTop?: boolean; roundBottom?: boolean }
>(({ id, tone, className = "", children, first, flatTop, roundBottom }, ref) => {
  const inner = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // Animating clip-path repaints the whole section every frame; phones get plain rounded corners instead.
  const coarse = useCoarsePointer();
  const { scrollYProgress } = useScroll({ target: inner, offset: ["start end", "start 15%"] });
  const inset = useTransform(scrollYProgress, [0, 1], [reduceMotion || flatTop ? 0 : 3.5, 0]);
  const clipPath = useMotionTemplate`inset(0 ${inset}% 0 ${inset}% round ${flatTop ? "0 0" : "3rem 3rem"} ${roundBottom ? "3rem 3rem" : "0 0"})`;

  return (
    <section id={id} ref={ref} data-tone={tone === "bone" ? "light" : "dark"} className={`relative isolate ${first ? "" : "-mt-12"}`}>
      <motion.div
        ref={inner}
        style={coarse ? undefined : { clipPath }}
        className={`relative overflow-x-clip ${TONES[tone]} ${
          coarse ? `${flatTop ? "" : "rounded-t-[2rem]"} ${roundBottom ? "rounded-b-[2rem]" : ""}` : ""
        } ${className}`}
      >
        {children}
      </motion.div>
    </section>
  );
});
Sheet.displayName = "Sheet";

/** Section label: a plain sentence-case title with an optional aside. */
export const Eyebrow = ({ children, note, tone = "ink" }: { children: React.ReactNode; note?: string; tone?: "ink" | "bone" }) => (
  <p className={`flex items-baseline gap-2 text-[15px] ${tone === "ink" ? "text-ink" : "text-bone"}`}>
    <span className="font-semibold">{children}</span>
    {note && <span className={tone === "ink" ? "text-ink/45" : "text-bone/45"}>{note}</span>}
  </p>
);

export const ease = [0.16, 1, 0.3, 1] as const;
