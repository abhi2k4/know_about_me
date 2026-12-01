import { Fragment, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Sheet, Eyebrow, ease } from "@/components/revamp/Sheet";
import CaseStudyDialog from "@/components/CaseStudyDialog";
import { useProjects, type Project } from "@/hooks/useProjects";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { splitTitle } from "@/lib/site";

interface Tool {
  name: string;
  note: string;
  /** Normalised tag spellings that count as evidence for this tool. */
  match: string[];
}

const GROUPS: { label: string; tools: Tool[] }[] = [
  {
    label: "Backend",
    tools: [
      { name: "Python", note: "My default for services, data work and glue.", match: ["python", "django", "fastapi"] },
      { name: "FastAPI", note: "Typed, async APIs that document themselves.", match: ["fastapi"] },
      { name: "Node.js", note: "APIs and workers when the team lives in TypeScript.", match: ["node", "nodejs", "express", "nestjs"] },
      { name: "NestJS", note: "Structured Node backends that scale past one file.", match: ["nestjs"] },
      { name: "Django", note: "Batteries-included backends with a real admin.", match: ["django"] },
      { name: "Solidity", note: "Smart contracts, tested before they hold value.", match: ["solidity", "smartcontracts"] },
    ],
  },
  {
    label: "Frontend",
    tools: [
      { name: "React", note: "Interfaces that stay fast as they grow.", match: ["react", "reactjs", "nextjs", "next"] },
      { name: "TypeScript", note: "Types first, so refactors stay boring.", match: ["typescript", "ts"] },
      { name: "Next.js", note: "Server-rendered React with good defaults.", match: ["nextjs", "next"] },
      { name: "Tailwind", note: "A design system written in the markup.", match: ["tailwind", "tailwindcss"] },
      { name: "Vite", note: "Instant dev servers for single-page apps.", match: ["vite"] },
      { name: "React Native", note: "One codebase on two phones.", match: ["reactnative"] },
    ],
  },
  {
    label: "Data",
    tools: [
      { name: "PostgreSQL", note: "The first answer to most storage questions.", match: ["postgresql", "postgres", "awsrds", "supabase", "pglite"] },
      { name: "Supabase", note: "Postgres with auth and realtime included.", match: ["supabase"] },
      { name: "Redis", note: "Caches, queues and rate limits.", match: ["redis"] },
      { name: "Graph databases", note: "When the relationships are the data.", match: ["falkordb", "graphdatabase", "neo4j", "cypher"] },
      { name: "DataHub", note: "Metadata, lineage and who owns which table.", match: ["datahub"] },
    ],
  },
  {
    label: "Infra",
    tools: [
      { name: "AWS", note: "Compute, storage and managed databases.", match: ["aws", "awsrds", "awsec2", "awss3", "awsbedrock", "awsamplify", "cloudfront"] },
      { name: "Docker", note: "Same container on my laptop and in prod.", match: ["docker", "dockercompose"] },
      { name: "Deploys & CI", note: "Pipelines and platforms that ship on every merge.", match: ["githubactions", "cicd", "devops", "vercel", "railway"] },
      { name: "Keycloak", note: "Single sign-on and roles I don't hand-roll.", match: ["keycloak"] },
    ],
  },
  {
    label: "AI",
    tools: [
      { name: "LLMs", note: "Groq, OpenAI, Gemini and local models, wired into real workflows.", match: ["llm", "ai", "aiagents", "genai", "openai", "gemini", "groq", "ollama", "awsbedrock"] },
      { name: "Voice AI", note: "Real-time speech in, structured actions out.", match: ["voiceai", "livekit"] },
      { name: "Machine learning", note: "Models and backtests for the numbers-heavy problems.", match: ["machinelearning", "backtesting"] },
    ],
  },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const evidenceFor = (tool: Tool, projects: Project[]) =>
  projects.filter((p) => {
    const terms = new Set([...p.tags, ...(p.stack ?? []).map((s) => s.name)].map(norm));
    return tool.match.some((m) => terms.has(m));
  });

const TechStack = () => {
  const { data: projects = [] } = useProjects();
  const [selected, setSelected] = useState<Project | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, Project[]>();
    GROUPS.forEach((g) => g.tools.forEach((t) => map.set(t.name, evidenceFor(t, projects))));
    return map;
  }, [projects]);

  // Start on whichever tool has the most proof behind it.
  const best = useMemo(
    () => [...counts.entries()].sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? "Python",
    [counts]
  );
  const [picked, setPicked] = useState<string | null>(null);
  const activeName = picked ?? best;
  const active = GROUPS.flatMap((g) => g.tools).find((t) => t.name === activeName)!;
  const proof = counts.get(activeName) ?? [];

  return (
    <Sheet id="techstack" tone="ink">
      <div className="px-5 pb-32 pt-24 sm:px-10 md:pb-44 md:pt-36">
        <Eyebrow tone="bone" note="and the work that backs it up">Toolkit</Eyebrow>
        <h2 className="mt-8 max-w-5xl font-display text-[clamp(2.6rem,6vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
          Tools I reach for, with receipts.
        </h2>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-bone/55">
          The small number beside each tool counts the published projects that use it. Pick one to see the proof.
        </p>

        <div className="mt-16 grid grid-cols-1 gap-12 md:mt-24 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
          {/* The index */}
          <div className="space-y-10 md:space-y-12">
            {GROUPS.map((group) => (
              <div key={group.label} className="grid gap-3 border-t border-bone/10 pt-5 md:grid-cols-[8rem_1fr] md:gap-6">
                <p className="text-[13px] text-bone/45 md:pt-3">{group.label}</p>
                <p className="font-display text-[clamp(1.9rem,3.5vw,3.3rem)] leading-[1.15] tracking-[-0.035em]">
                  {group.tools.map((tool, i) => {
                    const n = counts.get(tool.name)?.length ?? 0;
                    const isActive = tool.name === activeName;
                    return (
                      <Fragment key={tool.name}>
                      <span className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setPicked(tool.name)}
                          onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(tool.name)}
                          aria-pressed={isActive}
                          className={`relative font-medium transition-colors duration-300 ${
                            isActive ? "text-butter" : "text-bone/80 hover:text-bone"
                          }`}
                        >
                          {tool.name}
                          <span className={`relative -top-[1.15em] ml-0.5 align-baseline font-code text-[0.3em] font-normal ${isActive ? "text-butter" : "text-bone/40"}`}>
                            {n || "–"}
                          </span>
                          {isActive && (
                            <motion.span
                              layoutId="tool-underline"
                              transition={{ type: "spring", stiffness: 400, damping: 34 }}
                              className="absolute -bottom-0.5 left-0 right-[0.6em] h-[3px] rounded-full bg-butter"
                            />
                          )}
                        </button>
                        {i < group.tools.length - 1 && <span className="text-bone/20">,</span>}
                      </span>{" "}
                      </Fragment>
                    );
                  })}
                </p>
              </div>
            ))}
          </div>

          {/* Evidence panel: sticky beside the index on desktop, pinned to the bottom on phones */}
          <aside className="sticky bottom-3 z-10 self-end md:bottom-auto md:top-28 md:self-start">
            <div className="rounded-[24px] bg-bone p-5 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] md:p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-[clamp(1.8rem,3vw,2.8rem)] font-semibold leading-none tracking-[-0.04em]">{active.name}</h3>
                    <span className="shrink-0 font-code text-[11px] text-ink/50">
                      {proof.length} {proof.length === 1 ? "project" : "projects"}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/65">{active.note}</p>

                  {proof.length > 0 ? (
                    <ul className="mt-5 flex gap-2 overflow-x-auto hide-scrollbar md:mt-6 md:flex-col md:gap-0 md:overflow-visible md:border-t md:border-ink/10">
                      {proof.map((p) => (
                        <li key={p.id} className="shrink-0 md:border-b md:border-ink/10">
                          <button
                            type="button"
                            onClick={() => setSelected(p)}
                            className="group flex w-56 items-center gap-3 rounded-2xl bg-ink/[0.04] p-2 text-left md:w-full md:rounded-none md:bg-transparent md:px-0 md:py-3"
                          >
                            <span className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                              {p.images?.[0] && (
                                <img src={getOptimizedImageUrl(p.images[0], 200)} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{splitTitle(p.title)[0].split(":")[0]}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-5 border-t border-ink/10 pt-4 text-[14px] text-ink/50">
                      Not in a public project yet. Used at work and in experiments.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>
      </div>

      <CaseStudyDialog project={selected} onClose={() => setSelected(null)} />
    </Sheet>
  );
};

export default TechStack;
