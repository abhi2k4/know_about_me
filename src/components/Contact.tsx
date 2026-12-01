import { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { Sheet, Eyebrow } from "@/components/revamp/Sheet";
import LocalTime from "@/components/LocalTime";
import Magnetic from "@/components/Magnetic";
import { copyEmail } from "@/components/CommandMenu";
import { EMAIL, SOCIALS } from "@/lib/site";

const TOPICS = ["a full-time role", "a freelance project", "a collaboration", "just saying hi"];

type Status = "idle" | "sending" | "sent";

/** An input that sits inline in a sentence; an invisible twin of its text sizes it exactly. */
const BlankField = ({
  value,
  onChange,
  placeholder,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> & { value: string; onChange: (v: string) => void }) => (
  <span className="relative inline-block max-w-full align-baseline font-display font-semibold">
    <span aria-hidden className="invisible whitespace-pre px-0.5">
      {value || placeholder}
    </span>
    <input
      {...props}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="absolute inset-0 w-full border-b-2 border-dashed border-bone/35 bg-transparent px-0.5 text-bone outline-none transition-colors placeholder:text-bone/35 focus:border-solid focus:border-butter"
    />
  </span>
);

const Contact = () => {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: headRef, offset: ["start end", "center 45%"] });
  const lineA = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : -220, 0]);
  const lineB = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : 220, 0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    const params = {
      name,
      email,
      company,
      topic,
      message: [`Topic: ${topic}`, company && `Company: ${company}`, details].filter(Boolean).join("\n\n"),
    };
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID,
        params,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID,
        params,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      setStatus("sent");
      setName("");
      setCompany("");
      setEmail("");
      setDetails("");
      setTimeout(() => setStatus("idle"), 5000);
    } catch {
      setStatus("idle");
      toast.error("That didn't go through. Try again, or email me directly.");
    }
  };

  const onCopy = async () => {
    await copyEmail();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Sheet id="contact" tone="cobalt" roundBottom>
      <div className="relative px-5 pb-28 pt-24 sm:px-10 md:pb-36 md:pt-36">
        <Eyebrow tone="bone" note="usually replies within a day">Contact</Eyebrow>

        <h2 ref={headRef} className="mt-10 font-display text-[clamp(3.4rem,12vw,12.5rem)] font-semibold leading-[0.84] tracking-[-0.06em] md:mt-14">
          <motion.span style={{ x: lineA }} className="block">
            Let's build
          </motion.span>
          <motion.span style={{ x: lineB }} className="block md:pl-[12vw]">
            something <span className="text-butter">real.</span>
          </motion.span>
        </h2>

        <div className="mt-20 grid grid-cols-1 gap-16 lg:mt-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
          <form onSubmit={handleSubmit} className="min-w-0 max-w-3xl">
            <p className="text-[clamp(1.35rem,2.6vw,2.25rem)] font-medium leading-[1.8] tracking-[-0.02em] text-bone/60">
              Hi Abhishek, I'm{" "}
              <BlankField name="name" required value={name} onChange={setName} placeholder="your name" autoComplete="name" aria-label="Your name" />{" "}
              from{" "}
              <BlankField name="company" value={company} onChange={setCompany} placeholder="company" autoComplete="organization" aria-label="Company (optional)" />. I'd like to talk about{" "}
              <span role="radiogroup" aria-label="Topic" className="inline">
                {TOPICS.map((t, i) => (
                  <span key={t}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={topic === t}
                      onClick={() => setTopic(t)}
                      className={`rounded-md transition-colors ${
                        topic === t ? "-rotate-1 rounded-md bg-butter px-2 font-display font-semibold text-ink" : "text-bone/40 underline decoration-bone/20 underline-offset-4 hover:text-bone"
                      }`}
                    >
                      {t}
                    </button>
                    {i < TOPICS.length - 2 ? ", " : i === TOPICS.length - 2 ? " or " : ""}
                  </span>
                ))}
              </span>
              . You can reach me at{" "}
              <BlankField
                type="email"
                name="email"
                required
                value={email}
                onChange={setEmail}
                placeholder="you@company.com"
                autoComplete="email"
                aria-label="Your email"
              />
              .
            </p>

            <label className="mt-10 block">
              <span className="text-[13px] text-bone/60">Anything else? (optional)</span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                placeholder="Links, the role, the problem you're solving…"
                className="mt-3 w-full resize-none rounded-2xl border border-bone/20 bg-white/[0.06] p-4 text-[15px] text-bone outline-none transition-colors placeholder:text-bone/40 focus:border-bone/60"
              />
            </label>

            <div className="mt-8">
              <Magnetic strength={0.25}>
                <button
                  type="submit"
                  disabled={status !== "idle"}
                  className="group relative flex h-14 items-center gap-3 overflow-hidden rounded-full bg-bone pl-6 pr-2 text-[15px] font-semibold text-ink transition-colors hover:bg-butter disabled:cursor-default"
                >
                  <span className="relative h-5 overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={status}
                        initial={{ y: 24 }}
                        animate={{ y: 0 }}
                        exit={{ y: -24 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="block leading-5"
                      >
                        {status === "idle" ? "Send message" : status === "sending" ? "Sending…" : "Sent. Talk soon."}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bone">
                    {status === "sent" ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className={`h-4 w-4 transition-transform duration-500 ${status === "sending" ? "animate-spin" : "group-hover:rotate-45"}`} />
                    )}
                  </span>
                </button>
              </Magnetic>
            </div>
          </form>

          <aside className="flex min-w-0 flex-col gap-10">
            <div>
              <p className="text-[13px] text-bone/60">Or skip the form</p>
              <button
                onClick={onCopy}
                className="group mt-3 flex w-full items-center justify-between gap-4 border-b border-bone/25 pb-3 text-left transition-colors hover:border-bone"
              >
                <span className="truncate font-display text-xl font-medium sm:text-2xl">{EMAIL}</span>
                <span className="flex shrink-0 items-center gap-1.5 font-code text-[10px] text-bone/60 group-hover:text-bone">
                  {copied ? <Check className="h-3.5 w-3.5 text-butter" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>
            </div>

            <div>
              <p className="text-[13px] text-bone/60">Local time</p>
              <p className="mt-3 text-bone/75">
                It's <LocalTime seconds={false} className="font-display font-semibold text-bone" /> in Mumbai. I usually reply within a day.
              </p>
            </div>

            <ul>
              {SOCIALS.filter((s) => s.name !== "Email").map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-b border-bone/15 py-3.5 text-bone/75 transition-all hover:pl-2 hover:text-bone"
                  >
                    <span className="flex items-center gap-3">
                      <social.icon className="h-4 w-4" />
                      {social.name}
                    </span>
                    <span className="flex items-center gap-2 font-code text-[11px] text-bone/45 group-hover:text-bone/80">
                      {social.handle}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </Sheet>
  );
};

export default Contact;
