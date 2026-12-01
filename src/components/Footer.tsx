import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import LocalTime from "@/components/LocalTime";
import { useCommandMenu } from "@/components/CommandMenu";
import { useGoToSection } from "@/hooks/useGoToSection";
import { SECTIONS, SOCIALS } from "@/lib/site";

const WORDMARK = "Thormothe";

const Footer = () => {
  const goToSection = useGoToSection();
  const { setOpen } = useCommandMenu();
  const reduceMotion = useReducedMotion();
  // The wordmark rises as the page reaches its end (the footer sits under the page like a stage).
  const { scrollYProgress } = useScroll();
  const markY = useTransform(scrollYProgress, [0.9, 1], [reduceMotion ? "12%" : "60%", "12%"]);

  const heading = "mb-4 text-[13px] text-bone/40";
  const link = "text-[15px] text-bone/65 transition-colors hover:text-bone";

  return (
    <footer className="relative w-full overflow-hidden bg-ink px-5 pt-20 font-grotesk text-bone sm:px-10">
      <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="max-w-[18rem] font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-bone/85">
            Software engineer building fast, honest systems from Mumbai.
          </p>
          <button
            onClick={() => setOpen(true)}
            className="mt-6 inline-flex items-center gap-2 font-code text-[11px] text-bone/45 transition-colors hover:text-bone"
          >
            Press
            <kbd className="rounded-md border border-bone/15 bg-bone/[0.06] px-1.5 py-0.5 text-[10px]">⌘K</kbd>
            to go anywhere
          </button>
        </div>

        <nav aria-label="Footer">
          <p className={heading}>Index</p>
          <ul className="space-y-2">
            {SECTIONS.slice(1).map((section) => (
              <li key={section.id}>
                <button onClick={() => goToSection(section.id)} className={link}>
                  {section.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className={heading}>Elsewhere</p>
          <ul className="space-y-2">
            {SOCIALS.map((social) => (
              <li key={social.name}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-1 ${link}`}>
                  {social.name}
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
              </li>
            ))}
            <li>
              <a href="/resume" target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-1 ${link}`}>
                Résumé
                <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-2 flex flex-col justify-between gap-6 md:col-span-1 md:items-end md:text-right">
          <div>
            <p className={heading}>Currently</p>
            <p className="flex items-center gap-2 text-[15px] text-bone/80 md:justify-end">
              <span className="h-1.5 w-1.5 rounded-full bg-persimmon" />
              Open to full-time SWE roles
            </p>
            <button
              onClick={() => goToSection("contact")}
              className="group mt-2 inline-flex items-center gap-1 text-[15px] text-bone/50 underline decoration-bone/20 underline-offset-4 transition-colors hover:text-bone hover:decoration-bone/60"
            >
              Get in touch
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
          <button
            onClick={() => goToSection("home")}
            className="group inline-flex w-fit items-center gap-2 rounded-full bg-bone px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-butter"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      <div className="mt-16 flex flex-col gap-2 border-t border-bone/10 pt-5 font-code text-[10px] text-bone/40 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} Abhishek Thormothe</span>
        <span>
          Mumbai, IN · <LocalTime /> IST
        </span>
      </div>

      {/* Wordmark bleeding off the bottom edge */}
      <div aria-hidden className="pointer-events-none mt-4 select-none overflow-hidden">
        <motion.p
          style={{ y: markY }}
          className="flex justify-center whitespace-nowrap font-display text-[19vw] font-bold leading-[0.8] tracking-[-0.07em] text-bone/[0.08]"
        >
          {WORDMARK}
          <span className="text-persimmon/60">.</span>
        </motion.p>
      </div>
    </footer>
  );
};

export default Footer;
