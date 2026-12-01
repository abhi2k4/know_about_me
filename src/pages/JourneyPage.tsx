import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero, { Segmented } from "@/components/PageHero";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";

type EventType = "hackathon" | "collaboration" | "milestone" | "launch" | "award";

interface JourneyEvent {
  id: number;
  year: string;
  month?: string;
  title: string;
  type: EventType;
  description: string;
  tags?: string[];
  link?: string;
  linkLabel?: string;
  highlight?: boolean;
}

interface Collaboration {
  id: number;
  name: string;
  role: string;
  description: string;
  tags: string[];
  link?: string;
  logoUrl?: string;
}

const typeLabels: Record<EventType, string> = {
  milestone: "Milestone",
  hackathon: "Hackathon",
  collaboration: "Leadership",
  launch: "Launch",
  award: "Certified",
};

const journeyEvents: JourneyEvent[] = [
  {
    id: 1,
    year: "2026",
    month: "May",
    title: "B.E. Computer Engineering Graduation",
    type: "milestone",
    description: "Expected graduation from AP Shah Institute of Technology, University of Mumbai. Consistently maintaining a strong academic record with a CGPA of 7.52/10.",
    tags: ["Engineering", "Mumbai", "CS"],
    highlight: true,
  },
  {
    id: 2,
    year: "2025",
    month: "Aug",
    title: "SDE Intern at Druve Media",
    type: "milestone",
    description: "Architected a society management system and an analytics dashboard for monitoring real-time trends. Designed a reusable React component library, cutting frontend dev time by roughly 40%.",
    tags: ["React", "FastAPI", "Analytics"],
    link: "https://druvemedia.in",
    linkLabel: "Company",
  },
  {
    id: 3,
    year: "2025",
    month: "Jan",
    title: "SDE Intern at EternIQ",
    type: "milestone",
    description: "Optimized the client-side rendering pipeline of a React + Node.js web app, delivering a 40% reduction in load time. Delivered 6 end-to-end features across 5 Agile sprints with a 100% sprint completion rate.",
    tags: ["React", "Node.js", "Agile"],
    link: "https://eterniq.in",
    linkLabel: "Company",
  },
  {
    id: 4,
    year: "2024",
    month: "Nov",
    title: "Union Bank of India Hackathon",
    type: "hackathon",
    description: "Built FOMO (Fraud Observation & Monitoring Operations), an ML-based real-time fraud detection system utilizing Django and FastAPI at PSB's Series iDEA Hackathon by Union Bank of India.",
    tags: ["Django", "FastAPI", "Hackathon"],
    highlight: true,
  },
  {
    id: 5,
    year: "2024",
    month: "Oct",
    title: "Organiser, DataWeb Hackathon",
    type: "collaboration",
    description: "Led the organization and execution of the DataWeb Hackathon, managing teams, logistics, and ensuring a seamless competitive experience for all participants.",
    tags: ["Leadership", "Event Management"],
  },
  {
    id: 6,
    year: "2024",
    month: "Sep",
    title: "Design & Publicity Head, Coders Club",
    type: "collaboration",
    description: "Founding team member. Spearheaded the design and publicity efforts to build, brand, and scale the official student coding community at APSIT.",
    tags: ["Community", "Leadership", "Design"],
  },
  {
    id: 7,
    year: "2024",
    month: "Mar",
    title: "Development Head, HackScript 4.0",
    type: "collaboration",
    description: "Spearheaded the technical development and digital infrastructure for HackScript 4.0, coordinating a successful and large-scale college hackathon event.",
    tags: ["Leadership", "Web Dev"],
  },
  {
    id: 8,
    year: "2024",
    month: "Feb",
    title: "Technical Co-Lead, OJUS Cultural Fest",
    type: "collaboration",
    description: "Managed technical operations and digital infrastructure for OJUS – Radiance of Euphoria, the highly anticipated official cultural fest of APSIT.",
    tags: ["Event Tech", "Leadership"],
  },
  {
    id: 9,
    year: "2023",
    title: "Technical Certifications Achieved",
    type: "award",
    description: "Earned AWS Academy Graduate certifications in Cloud Foundations and Data Engineering. Completed HackerRank SQL (Intermediate) and finished the Google Android Developer Virtual Internship.",
    tags: ["AWS", "SQL", "Android"],
    highlight: true,
  },
  {
    id: 10,
    year: "2022",
    month: "Jul",
    title: "Started B.E. in Computer Engineering",
    type: "milestone",
    description: "Enrolled at University of Mumbai's APSIT to pursue a Bachelor's degree in Computer Engineering. The start of an incredible journey.",
    tags: ["Engineering", "Mumbai", "CS"],
  },
];

const collaborations: Collaboration[] = [
  {
    id: 1,
    name: "Coders Club",
    role: "Founding Team & Head of Design",
    description: "Built and scaled an active student community, leading all design and publicity initiatives.",
    tags: ["Community", "Leadership", "Design"],
    link: "https://codersclub.apsit.edu.in",
  },
  {
    id: 2,
    name: "OJUS Cultural Fest",
    role: "Technical Co-Lead",
    description: "Managed technical operations and digital infrastructure for APSIT's biggest cultural festival.",
    tags: ["Event Tech", "Leadership"],
  },
  {
    id: 3,
    name: "HackScript 4.0",
    role: "Development Head",
    description: "Led the development team to orchestrate digital operations for the major hackathon.",
    tags: ["Web Dev", "Leadership"],
  },
];

type FilterId = "all" | EventType;
const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "milestone", label: "Milestones" },
  { id: "collaboration", label: "Leadership" },
  { id: "hackathon", label: "Hackathons" },
  { id: "award", label: "Certifications" },
];

/* ─── Journey Page ───────────────────────────────────── */
const JourneyPage = () => (
  <div className="revamp min-h-screen bg-ink font-grotesk text-ink">
    <Header />

    <PageHero
      id="journey"
      label="Journey"
      note="newest first"
      title="Four years,"
      second="in moments."
      intro={
        <>
          Academics, internships, hackathon builds, certifications and the student communities I helped lead. So far:{" "}
          <span className="text-ink">2 internships, 4 leadership roles, 12+ hackathons and 4 certifications.</span>
        </>
      }
    />

    <Timeline />
    <Collaborations />

    <Footer />
  </div>
);

/* ─── Odometer year: each digit rolls independently ─── */
const Digit = ({ digit, direction }: { digit: string; direction: 1 | -1 }) => (
  <span className="relative inline-block overflow-hidden">
    <span className="invisible">0</span>
    <AnimatePresence initial={false} custom={direction}>
      <motion.span
        key={digit}
        custom={direction}
        variants={{
          enter: (d: number) => ({ y: d > 0 ? "100%" : "-100%" }),
          center: { y: "0%" },
          exit: (d: number) => ({ y: d > 0 ? "-100%" : "100%" }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.6, ease }}
        className="absolute inset-0"
      >
        {digit}
      </motion.span>
    </AnimatePresence>
  </span>
);

/* ─── Timeline ───────────────────────────────────────── */
const Timeline = () => {
  const [filter, setFilter] = useState<FilterId>("all");
  const [year, setYear] = useState(journeyEvents[0].year);
  const [direction, setDirection] = useState<1 | -1>(1);
  const yearRef = useRef(year);
  const listRef = useRef<HTMLOListElement>(null);

  const events = journeyEvents.filter((e) => filter === "all" || e.type === filter);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const lineProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // The sticky year follows whichever event is crossing the middle of the viewport.
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-year]");
    if (!items?.length) return;
    yearRef.current = items[0].dataset.year!;
    setYear(yearRef.current);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const next = (entry.target as HTMLElement).dataset.year!;
          if (next === yearRef.current) return;
          setDirection(Number(next) < Number(yearRef.current) ? 1 : -1);
          yearRef.current = next;
          setYear(next);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [filter]);

  const inYear = events.filter((e) => e.year === year).length;

  return (
    <Sheet id="timeline" tone="ink">
      <div className="px-5 pb-32 pt-24 sm:px-10 md:pb-44 md:pt-32">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow tone="bone" note="filter by kind">Timeline</Eyebrow>
            <h2 className="mt-8 font-display text-[clamp(2.6rem,6vw,6rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-bone">
              From first commit to production.
            </h2>
          </div>
          <Segmented<FilterId>
            tone="bone"
            layoutId="journey-filter"
            value={filter}
            onChange={setFilter}
            options={FILTERS.map((f) => ({
              id: f.id,
              label: f.label,
              count: f.id === "all" ? journeyEvents.length : journeyEvents.filter((e) => e.type === f.id).length,
            }))}
          />
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 md:mt-24 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Sticky odometer year (desktop) */}
          <div className="hidden md:block">
            <div className="sticky top-32 text-bone">
              <p
                aria-live="polite"
                aria-label={`Year ${year}`}
                className="flex font-display text-[clamp(6rem,15vw,15rem)] font-light leading-[0.85] tracking-[-0.07em]"
              >
                {year.split("").map((d, i) => (
                  <Digit key={i} digit={d} direction={direction} />
                ))}
              </p>
              <p className="mt-5 text-[15px] text-bone/50">
                {inYear} {inYear === 1 ? "moment" : "moments"} that year
              </p>
            </div>
          </div>

          <ol ref={listRef} className="relative pl-8 sm:pl-12">
            <span className="absolute bottom-2 left-[5px] top-2 w-px bg-bone/10" />
            <motion.span style={{ scaleY: lineProgress }} className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-butter" />

            <AnimatePresence mode="popLayout" initial={false}>
              {events.map((event, i) => {
                const firstOfYear = i === 0 || events[i - 1].year !== event.year;
                return (
                  <motion.li
                    key={event.id}
                    layout
                    data-year={event.year}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.6, ease }}
                    className="relative pb-16 text-bone last:pb-0"
                  >
                    {firstOfYear && (
                      <p className="mb-6 font-display text-5xl font-light tracking-[-0.06em] text-bone/90 md:hidden">{event.year}</p>
                    )}
                    <span
                      className={`absolute -left-8 h-[11px] w-[11px] rounded-full ring-4 ring-ink sm:-left-12 ${
                        firstOfYear ? "top-[4.6rem] md:top-1.5" : "top-1.5"
                      } ${event.highlight ? "bg-butter" : "bg-bone/60"}`}
                    />
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                      <span className="font-code text-[11px] text-bone/45">
                        {event.month ? `${event.month} ` : ""}
                        {event.year}
                      </span>
                      <span className="font-medium text-persimmon">{typeLabels[event.type]}</span>
                      {event.highlight && <span className="font-medium text-butter">Highlight</span>}
                    </p>
                    <h3 className="mt-3 font-display text-[clamp(1.7rem,2.8vw,2.5rem)] font-semibold leading-tight tracking-[-0.04em]">
                      {event.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-bone/60">{event.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                      {event.tags && <p className="font-code text-[11px] text-bone/35">{event.tags.join(" · ")}</p>}
                      {event.link && (
                        <a
                          href={event.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 text-[14px] font-medium text-bone/70 underline decoration-bone/25 underline-offset-4 transition-colors hover:text-bone hover:decoration-bone"
                        >
                          {event.linkLabel || "View"}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </Sheet>
  );
};

/* ─── Collaborations: full-width rows that flood with cobalt on hover ─── */
const Collaborations = () => (
  <Sheet id="collaborations" tone="bone">
    <div className="px-5 pb-32 pt-24 sm:px-10 md:pb-44 md:pt-32">
      <Eyebrow note="roles I was trusted with">Collaborations</Eyebrow>
      <h2 className="mt-8 max-w-4xl font-display text-[clamp(2.6rem,6vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
        Communities I've helped build.
      </h2>

      <ul className="mt-16 md:mt-24">
        {collaborations.map((c) => {
          const Inner = (
            <>
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-cobalt transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:scale-y-100" />
              <span className="relative grid gap-3 px-1 py-9 transition-colors duration-500 md:grid-cols-[14rem_minmax(0,1fr)_minmax(0,22rem)] md:items-center md:gap-10 md:px-4 md:py-11 md:group-hover:text-bone">
                <span className="text-[14px] font-medium text-cobalt transition-colors md:group-hover:text-butter">{c.role}</span>
                <span className="flex items-center gap-3 font-display text-[clamp(2rem,4.4vw,4rem)] font-semibold leading-none tracking-[-0.045em]">
                  {c.name}
                  {c.link && <ArrowUpRight className="h-6 w-6 opacity-30 transition-opacity group-hover:opacity-100" />}
                </span>
                <span className="text-[15px] leading-relaxed text-ink/65 transition-colors md:group-hover:text-bone/80">
                  {c.description}
                  <span className="mt-3 block font-code text-[11px] text-ink/45 md:group-hover:text-bone/55">{c.tags.join(" · ")}</span>
                </span>
              </span>
            </>
          );
          return (
            <li key={c.id} className="group relative overflow-hidden border-t border-ink/15 last:border-b">
              {c.link ? (
                <a href={c.link} target="_blank" rel="noopener noreferrer" className="block">
                  {Inner}
                </a>
              ) : (
                Inner
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </Sheet>
);

export default JourneyPage;
