import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Sheet, Eyebrow } from "@/components/revamp/Sheet";

const capabilities = [
  {
    title: "Full-stack architecture",
    short: "Full-stack",
    desc: "Resilient, production-ready platforms, from the database schema to a fast React front end.",
    stack: ["Postgres", "Django", "Node", "React"],
  },
  {
    title: "APIs & backend systems",
    short: "Backends",
    desc: "High-throughput REST services, async worker queues and secure third-party integrations.",
    stack: ["FastAPI", "Redis", "Queues"],
  },
  {
    title: "Frontend & performance",
    short: "Frontend",
    desc: "Accessible interfaces with fast page loads and interactions that hold 60fps.",
    stack: ["TypeScript", "Next.js", "Motion"],
  },
  {
    title: "Cloud & delivery",
    short: "Delivery",
    desc: "Containerised deploys, CI/CD pipelines and infrastructure that scales without drama.",
    stack: ["AWS", "Docker", "Actions"],
  },
];

const Row = ({ item, index }: { item: (typeof capabilities)[number]; index: number }) => {
  const ref = useRef<HTMLLIElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 60%"] });
  // Phones get a gentler drift so titles never slide over their numbers.
  const reach = typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches ? 140 : 36;
  const from = index % 2 ? reach : -reach;
  const x = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : from, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  return (
    <li ref={ref} className="group relative overflow-hidden border-t border-ink/15 last:border-b">
      {/* Cobalt flood on hover */}
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-cobalt transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:scale-y-100" />

      <div className="relative grid grid-cols-[1.5rem_1fr] gap-x-4 px-1 py-8 transition-colors duration-500 md:grid-cols-[2rem_1fr_minmax(0,22rem)] md:items-center md:gap-x-8 md:px-4 md:py-10 md:group-hover:text-bone">
        <span aria-hidden className="mt-[0.6em] h-2.5 w-2.5 rounded-full bg-ink/15 transition-colors md:mt-0 md:group-hover:bg-butter" />

        <motion.h3
          style={{ x, opacity }}
          className="font-display text-[clamp(2.2rem,6.4vw,6.2rem)] font-medium leading-[0.95] tracking-[-0.04em]"
        >
          <span className="md:hidden">{item.title}</span>
          <span className="hidden md:inline">
            {item.short}
            <span className="ml-3 inline-block translate-y-2 font-light opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              ↗
            </span>
          </span>
        </motion.h3>

        <div className="col-start-2 mt-4 md:col-start-3 md:mt-0">
          <p className="text-[15px] leading-relaxed text-ink/65 transition-colors md:group-hover:text-bone/80">{item.desc}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {item.stack.map((s) => (
              <li
                key={s}
                className="rounded-full border border-ink/15 px-2.5 py-0.5 font-code text-[10.5px] text-ink/60 transition-colors md:group-hover:border-bone/30 md:group-hover:text-bone/80"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
};

const Services = () => (
  <Sheet id="services" tone="bone">
    <div className="px-5 pb-36 pt-24 sm:px-10 md:pb-48 md:pt-36">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow note="what I own on a team">Capabilities</Eyebrow>
          <h2 className="mt-8 max-w-4xl font-display text-[clamp(2.6rem,5.6vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.035em]">
            What I bring to an engineering team on day one.
          </h2>
        </div>
        <p className="max-w-[16rem] text-[15px] leading-relaxed text-ink/55 md:pb-2 md:text-right">
          Four things I'm reliably good at, and happy to be handed the hard parts of.
        </p>
      </div>

      <ul className="mt-16 md:mt-24">
        {capabilities.map((item, i) => (
          <Row key={item.title} item={item} index={i} />
        ))}
      </ul>
    </div>
  </Sheet>
);

export default Services;
