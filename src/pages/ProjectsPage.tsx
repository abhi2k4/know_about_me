import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero, { Segmented } from "@/components/PageHero";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";
import CaseStudyDialog from "@/components/CaseStudyDialog";
import { useProjects, type Project } from "@/hooks/useProjects";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { splitTitle } from "@/lib/site";

/* ─── Community Contribution Data ───────────────────── */
interface CommunityItem {
  id: number;
  name: string;
  type: string;
  description: string;
  tags: string[];
  link?: string;
  linkLabel?: string;
  stats?: { label: string; value: string }[];
}

const communityContributions: CommunityItem[] = [
  {
    id: 1,
    name: "Coders Club - APSIT",
    type: "Founded",
    description:
      "Co-founded the official coding community at APSIT. Designed and deployed the full club platform (codersclub.apsit.edu.in) serving 600+ members with curated notes, newsletters, event management, and attendance tracking.",
    tags: ["React", "Node.js", "MongoDB", "Community", "Education"],
    link: "https://codersclub.apsit.edu.in",
    linkLabel: "Visit Site",
    stats: [
      { label: "Members", value: "600+" },
      { label: "Events", value: "10+" },
    ],
  },
  {
    id: 2,
    name: "HackScript 4.0 - Dev Lead",
    type: "Organised",
    description:
      "Led engineering for an inter-college hackathon with 200+ participants. Built the judge portal and live leaderboard from scratch. Managed end-to-end logistics, sponsor communication and participant onboarding.",
    tags: ["Event Tech", "Leadership", "Full Stack", "Django"],
    link: "https://hackscript.apsit.edu.in/",
    linkLabel: "Visit Site",
    stats: [
      { label: "Participants", value: "200+" },
      { label: "Teams", value: "40+" },
    ],
  },
  {
    id: 3,
    name: "DataWeb Hackathon - Organiser",
    type: "Organised",
    description:
      "Coordinated end-to-end logistics for 150+ registrants. Handled sponsor communications, participant onboarding, and built registration infrastructure with real-time verification status.",
    tags: ["Event Management", "Community", "Data"],
    link: "https://dataweb2026.vercel.app/",
    linkLabel: "Visit Site",
    stats: [
      { label: "Registrants", value: "150+" },
    ],
  },
  {
    id: 4,
    name: "OJUS - Radiance of Euphoria",
    type: "Tech co-lead",
    description:
      "Technical Co-Lead for APSIT's annual cultural fest. Managed tech infrastructure for 1,000+ attendee event including live stage controls, registration systems, and real-time crowd management tools.",
    tags: ["Event Tech", "Leadership", "Infrastructure"],
    stats: [
      { label: "Attendees", value: "1000+" },
    ],
  },
];

/* ─── Filters ────────────────────────────────────────── */
type FilterId = "all" | "live" | "source";
const FILTERS: { id: FilterId; label: string; match: (p: Project) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "live", label: "Live", match: (p) => !!p.demo_url },
  { id: "source", label: "Open source", match: (p) => !!p.code_url },
];

// "Opscend: know why the deploy broke" and "QuantFin - Smart Investing" both split into name + tagline.
const nameOf = (title: string) => {
  const [name, sub] = splitTitle(title);
  if (sub) return [name, sub] as const;
  const i = title.indexOf(": ");
  return i > 0 ? ([title.slice(0, i), title.slice(i + 2)] as const) : ([title, ""] as const);
};

const imagesOf = (p: Project) => (p.images ?? []).filter((img) => img?.trim());

/* ─── Projects Page ──────────────────────────────────── */
const ProjectsPage = () => {
  const { data: projects = [], isLoading } = useProjects();
  const [filter, setFilter] = useState<FilterId>("all");
  const [selected, setSelected] = useState<Project | null>(null);

  const visible = projects.filter(FILTERS.find((f) => f.id === filter)!.match);

  return (
    <div className="revamp min-h-screen bg-ink font-grotesk text-ink">
      <Header />

      <PageHero
        id="archive"
        label="Archive"
        note="every project, in one place"
        title="Everything"
        second="I've built."
        intro="Production platforms, hackathon builds and side projects, shipped to real users. Point at one to flip through its screens; click for the full case study."
      >
        <Segmented<FilterId>
          layoutId="archive-filter"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({ id: f.id, label: f.label, count: isLoading ? undefined : projects.filter(f.match).length }))}
        />
      </PageHero>

      <Sheet id="work" tone="ink">
        <div className="px-5 pb-32 pt-20 sm:px-10 md:pb-44 md:pt-28">
          {isLoading ? (
            <div className="grid gap-10 md:grid-cols-2">
              <div className="space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-14 w-2/3 animate-pulse rounded-xl bg-white/[0.05]" />
                ))}
              </div>
              <div className="hidden aspect-[16/10] animate-pulse rounded-[24px] bg-white/[0.05] md:block" />
            </div>
          ) : (
            <LightTable projects={visible} onOpen={setSelected} />
          )}
        </div>
      </Sheet>

      <CommunitySection />

      <Footer />

      <CaseStudyDialog project={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

/* ─── Light table: list on the left, a sticky viewer on the right ─── */
const LightTable = ({ projects, onOpen }: { projects: Project[]; onOpen: (p: Project) => void }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [frame, setFrame] = useState(0);
  const active = projects.find((p) => p.id === activeId) ?? projects[0];

  const pick = (p: Project) => {
    if (p.id === active?.id) return;
    setActiveId(p.id);
    setFrame(0);
  };

  if (!active) return <p className="text-bone/50">Nothing matches that filter yet.</p>;

  const images = imagesOf(active);
  const [activeName, activeSub] = nameOf(active.title);

  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
      <ol className="border-t border-bone/10">
        {projects.map((p) => {
          const [name, sub] = nameOf(p.title);
          const isActive = p.id === active.id;
          const cover = imagesOf(p)[0];
          return (
            <li key={p.id} className="border-b border-bone/10">
              <button
                onClick={() => onOpen(p)}
                onPointerEnter={(e) => e.pointerType === "mouse" && pick(p)}
                onFocus={() => pick(p)}
                className="group block w-full py-6 text-left md:py-7"
              >
                <span
                  className={`flex items-baseline justify-between gap-4 transition-colors duration-300 ${
                    isActive ? "text-bone" : "text-bone md:text-bone/35"
                  }`}
                >
                  <span className="font-display text-[clamp(2rem,3.4vw,3.2rem)] font-semibold leading-none tracking-[-0.045em]">{name}</span>
                  <span className="shrink-0 font-code text-[11px] text-bone/45">
                    {p.demo_url ? "live" : p.code_url ? "source" : ""}
                  </span>
                </span>
                {sub && <span className="mt-2 block text-[15px] text-bone/55">{sub}</span>}
                <span className="mt-3 block font-code text-[11px] text-bone/35">{p.tags.slice(0, 4).join(" · ")}</span>
                {/* Phones have no hover viewer, so each row carries its cover */}
                {cover && (
                  <span className="mt-5 block aspect-[16/10] overflow-hidden rounded-2xl bg-graphite md:hidden">
                    <img src={getOptimizedImageUrl(cover, 800)} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      {/* Viewer (desktop) */}
      <div className="hidden md:block">
        <div className="sticky top-24">
          <button
            onClick={() => onOpen(active)}
            className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[24px] bg-graphite text-left"
            aria-label={`Open case study: ${active.title}`}
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={`${active.id}-${frame}`}
                src={getOptimizedImageUrl(images[frame] ?? "", 1600)}
                alt={`${activeName} screen ${frame + 1}`}
                initial={{ clipPath: "inset(0 0 0 100%)", scale: 1.04 }}
                animate={{ clipPath: "inset(0 0 0 0%)", scale: 1 }}
                exit={{ opacity: 0.6 }}
                transition={{ duration: 0.7, ease }}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </AnimatePresence>
            {!images.length && (
              <span className="absolute inset-0 flex items-center justify-center font-code text-xs text-bone/30">No screens yet</span>
            )}
            <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-bone py-1.5 pl-4 pr-1.5 text-[14px] font-medium text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              Case study
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-bone">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </span>
          </button>

          {/* Filmstrip */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  onPointerEnter={() => setFrame(i)}
                  onFocus={() => setFrame(i)}
                  onClick={() => setFrame(i)}
                  aria-label={`Show screen ${i + 1}`}
                  className={`relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg transition-all duration-300 ${
                    i === frame ? "ring-2 ring-butter ring-offset-2 ring-offset-ink" : "opacity-45 hover:opacity-90"
                  }`}
                >
                  <img src={getOptimizedImageUrl(src, 240)} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-start justify-between gap-8 text-bone">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold">
                {activeName}
                <span className="ml-2 font-code text-[11px] font-normal text-bone/40">
                  {images.length ? `${frame + 1}/${images.length}` : ""}
                </span>
              </p>
              <p className="mt-2 line-clamp-2 max-w-xl text-[14px] leading-relaxed text-bone/55">{activeSub ? `${activeSub}. ` : ""}{active.description}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {active.code_url && (
                <a
                  href={active.code_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${activeName} source code`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-bone/15 text-bone/70 transition-colors hover:border-bone/50 hover:text-bone"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {active.demo_url && (
                <a
                  href={active.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center gap-1 rounded-full border border-bone/15 px-4 text-[14px] font-medium text-bone/80 transition-colors hover:border-bone/50 hover:text-bone"
                >
                  Visit <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Community Contributions ───────────────────────── */
const CommunitySection = () => (
  <Sheet id="community" tone="bone">
    <div className="px-5 pb-32 pt-24 sm:px-10 md:pb-44 md:pt-32">
      <Eyebrow note="communities, hackathons, events">Beyond the repo</Eyebrow>
      <h2 className="mt-8 max-w-4xl font-display text-[clamp(2.6rem,6vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
        Things I helped other people build.
      </h2>

      <ul className="mt-16 border-t border-ink/15 md:mt-24">
        {communityContributions.map((item, i) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease, delay: i * 0.04 }}
            className="grid gap-5 border-b border-ink/15 py-10 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:gap-10 md:py-12"
          >
            <span className="text-[14px] font-medium text-cobalt md:pt-2">{item.type}</span>

            <div>
              <h3 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]">
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2">
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
                      {item.name}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-ink/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </a>
                ) : (
                  item.name
                )}
              </h3>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/65">{item.description}</p>
              <p className="mt-4 font-code text-[11px] text-ink/45">{item.tags.join(" · ")}</p>
            </div>

            {item.stats && (
              <dl className="flex gap-8 md:justify-end md:text-right">
                {item.stats.map((s) => (
                  <div key={s.label}>
                    <dd className="font-display text-5xl font-light leading-none tracking-[-0.05em] md:text-6xl">{s.value}</dd>
                    <dt className="mt-2 text-[13px] text-ink/50">{s.label}</dt>
                  </div>
                ))}
              </dl>
            )}
          </motion.li>
        ))}
      </ul>
    </div>
  </Sheet>
);

export default ProjectsPage;
