import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";

/** Opening block for sub-pages: back link, label, a two-line title (second line lighter), intro and a slot for controls. */
const PageHero = ({
  id,
  label,
  note,
  title,
  second,
  intro,
  children,
}: {
  id: string;
  label: string;
  note?: string;
  title: string;
  second: string;
  intro: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <Sheet id={id} tone="bone" first flatTop>
    <div className="px-5 pb-16 pt-28 sm:px-10 md:pb-24 md:pt-36">
      <div className="flex items-center justify-between gap-6">
        <Eyebrow note={note}>{label}</Eyebrow>
        <Link
          to="/"
          className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-ink/60 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Home
        </Link>
      </div>

      <h1 className="mt-10 font-display text-[clamp(3.2rem,10.5vw,10.5rem)] leading-[0.86] tracking-[-0.06em] md:mt-14">
        {[title, second].map((line, i) => (
          <span key={line} className="-mb-[0.1em] block overflow-hidden pb-[0.14em]">
            <motion.span
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1, ease, delay: 0.1 + i * 0.1 }}
              className={`block ${i === 0 ? "font-semibold" : "font-light text-ink/45"}`}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease, delay: 0.4 }}
        className="mt-12 flex flex-col gap-10 md:mt-16 md:flex-row md:items-end md:justify-between"
      >
        <p className="max-w-lg text-[17px] leading-relaxed text-ink/65">{intro}</p>
        {children}
      </motion.div>
    </div>
  </Sheet>
);

/** Segmented filter control shared by the sub-pages. */
export const Segmented = <T extends string>({
  options,
  value,
  onChange,
  layoutId,
  tone = "ink",
}: {
  options: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  layoutId: string;
  tone?: "ink" | "bone";
}) => (
  <div
    role="tablist"
    className={`flex flex-wrap gap-1 rounded-[22px] p-1 ${tone === "ink" ? "bg-ink/[0.06]" : "bg-bone/[0.08]"}`}
  >
    {options.map((o) => {
      const active = o.id === value;
      return (
        <button
          key={o.id}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(o.id)}
          className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
            active ? (tone === "ink" ? "text-bone" : "text-ink") : tone === "ink" ? "text-ink/60 hover:text-ink" : "text-bone/60 hover:text-bone"
          }`}
        >
          {active && (
            <motion.span
              layoutId={layoutId}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className={`absolute inset-0 rounded-full ${tone === "ink" ? "bg-ink" : "bg-bone"}`}
            />
          )}
          <span className="relative">
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 font-code text-[10px] opacity-50">{o.count}</span>}
          </span>
        </button>
      );
    })}
  </div>
);

export default PageHero;
