import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { PERSON } from "@/data/content";
import { MaskedLines, Reveal, SectionHeading } from "@/components/Reveal";
import PhoneFold from "@/components/PhoneFold";

export const LINKS = [
  { label: "Email", value: PERSON.email, href: `mailto:${PERSON.email}`, id: "email-link" },
  { label: "Telegram", value: PERSON.phone, href: `tel:${PERSON.phone.replace(/\s/g, "")}`, id: "phone-link" },
  { label: "GitHub", value: "github.com/Pranav-Singh-Devloper", href: PERSON.github, id: "github-profile-link" },
  { label: "LinkedIn", value: "linkedin.com/in/pranav-singh-developer", href: PERSON.linkedin, id: "linkedin-profile-link" },
  { label: "Hugging Face", value: "huggingface.co/pranav-singh-developer-1", href: PERSON.huggingface, id: "hf-profile-link" },
  { label: "Kaggle", value: "kaggle.com/pranavsinghdeveloper", href: PERSON.kaggle, id: "kaggle-profile-link" },
  { label: "LeetCode · Codeforces", value: "hawkeye_1", href: PERSON.leetcode, id: "cp-profile-link" },
];

// The fallback: the letter opens in the visitor's own mail app, addressed and filled in.
export const mailtoLetter = ({ name, email, subject, body }) => {
  const text = `${body}\n\n— ${name}${email ? ` <${email}>` : ""}`;
  window.location.href = `mailto:${PERSON.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
};

/* Letters go to /api/letter (a Vercel function that emails them via Resend). If the
   letterbox isn't connected yet, or the network fails, the mail app opens instead. */
export async function post(letter) {
  try {
    const r = await fetch("/api/letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(letter),
    });
    const data = await r.json().catch(() => null);
    if (!data) return { ok: false, fallback: true }; // no function here (e.g. the dev server)
    return { ...data, status: r.status };
  } catch (e) {
    return { ok: false, fallback: true };
  }
}

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [problems, setProblems] = useState({});
  const [sentTo, setSentTo] = useState("");
  const started = useRef(0);
  const markStart = () => {
    if (!started.current) started.current = Date.now();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const letter = {
      name: (f.get("name") || "").toString().trim(),
      email: (f.get("email") || "").toString().trim(),
      subject: (f.get("subject") || "").toString().trim() || "Internship Inquiry",
      body: (f.get("body") || "").toString().trim(),
      website: (f.get("website") || "").toString(), // the trap: people never see this field
      elapsed: started.current ? Date.now() - started.current : 0,
    };
    setProblems({});
    setStatus("sending");
    const r = await post(letter);
    if (r.ok) {
      setSentTo(letter.name.split(" ")[0] || "");
      setStatus("sent");
      form.reset();
      started.current = 0;
      return;
    }
    setStatus("idle");
    if (r.problems) {
      setProblems(r.problems);
      toast.error(r.error || "A few details are missing.");
    } else if (r.fallback) {
      mailtoLetter(letter);
      toast("The letterbox is offline, so your mail app is opening with the letter ready to send.");
    } else {
      toast.error(r.error || "The letter couldn't be sent just now. Please try again.");
    }
  };

  const Problem = ({ name }) =>
    problems[name] ? (
      <span className="block font-mono-np text-[10px] uppercase tracking-widest text-azure mt-1" role="alert">
        {problems[name]}
      </span>
    ) : null;

  const field =
    "w-full bg-transparent border border-ink px-3 py-2.5 font-body text-[15px] placeholder:text-ink-soft focus:outline-none focus:bg-card focus:border-azure focus:shadow-[4px_4px_0_#1A5D8F] transition-all duration-200";

  return (
    <section id="letters" className="relative z-10 px-4 sm:px-8 py-9 sm:py-20" data-testid="contact-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="Correspondence & Inquiries" title="Letters to the Editor" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
          {/* Form */}
          <Reveal className="lg:col-span-7 order-2 lg:order-1">
            <PhoneFold
              headClassName="max-sm:border-2 max-sm:border-azure max-sm:px-4 max-sm:py-3 max-sm:items-center sm:hidden"
              chevronClassName="mt-0"
              head={
                <span className="font-kicker font-bold uppercase tracking-[0.22em] text-[11px] text-azure">✎ Write a letter to the editor</span>
              }
            >
            <AnimatePresence mode="wait" initial={false}>
            {status === "sent" ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="relative border-2 border-ink p-6 sm:p-10 bg-card max-sm:mt-3 text-center overflow-hidden"
                data-testid="letter-sent"
                role="status"
              >
                <motion.div
                  initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 0.95, rotate: -9 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 320, damping: 15 }}
                  className="inline-block border-[3px] border-azure text-azure px-4 py-1.5 rounded-[3px]"
                  style={{ boxShadow: "inset 0 0 0 1.5px var(--azure)" }}
                >
                  <span className="block font-kicker font-black uppercase tracking-[0.18em] text-lg sm:text-2xl leading-none">Delivered</span>
                  <span className="block font-mono-np uppercase tracking-[0.2em] text-[8px] sm:text-[9px] mt-1">To the editor&apos;s desk</span>
                </motion.div>
                <p className="font-heading font-black text-xl sm:text-2xl leading-snug mt-6">
                  Thank you{sentTo ? `, ${sentTo}` : ""}. Your letter is on my desk.
                </p>
                <p className="font-body text-[15px] text-ink-soft mt-2">I read every one and reply to the address you gave, usually within a day.</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 font-kicker font-bold uppercase tracking-[0.22em] text-[11px] border border-ink px-5 py-2.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  Write another letter
                </button>
              </motion.div>
            ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onFocus={markStart}
              onSubmit={onSubmit}
              className="relative border-2 border-ink p-5 sm:p-8 bg-card max-sm:mt-3 transition-all duration-300 hover:shadow-[10px_10px_0_#1A5D8F]"
              data-testid="letter-form"
            >
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mb-6">
                Telegram Form No. 26 — letters land directly on the editor's desk
              </p>
              {/* the trap: hidden from people and screen readers; bots fill it in */}
              <label className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                Website
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <label className="block">
                  <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                    Sender's Name / Publication
                  </span>
                  <input name="name" required maxLength={100} autoComplete="name" data-testid="letter-name-input" className={field} placeholder="Your name" />
                  <Problem name="name" />
                </label>
                <label className="block">
                  <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                    Sender's Email Address
                  </span>
                  <input name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" data-testid="letter-email-input" className={field} placeholder="you@company.com" />
                  <Problem name="email" />
                </label>
              </div>
              <label className="block mb-4">
                <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                  Subject / Internship Inquiry
                </span>
                <input name="subject" maxLength={150} data-testid="letter-subject-input" className={field} placeholder="e.g. AI/ML Internship Inquiry" />
              </label>
              <label className="block mb-6">
                <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                  Telegram Message Body
                </span>
                <textarea name="body" rows={5} required minLength={10} maxLength={5000} data-testid="letter-body-input" className={`${field} resize-none`} placeholder="Dear Editor, ..." />
                <Problem name="body" />
              </label>
              <button
                type="submit"
                disabled={status === "sending"}
                data-testid="submit-letter-button"
                className="font-kicker font-bold uppercase tracking-[0.25em] text-xs bg-azure text-paper border border-azure px-8 py-3.5 hover:bg-transparent hover:text-azure hover:shadow-[6px_6px_0_#1A5D8F] hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto disabled:opacity-60 disabled:pointer-events-none"
              >
                {status === "sending" ? "Sending…" : "Send Despatch →"}
              </button>
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-3">
                Goes straight to my inbox · your address is only used to reply
              </p>
            </motion.form>
            )}
            </AnimatePresence>
            </PhoneFold>
          </Reveal>

          {/* Quick links */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <MaskedLines
              as="h3"
              lines={["The Editor", "is accepting", "correspondence."]}
              className="font-heading font-black text-2xl sm:text-3xl leading-[1.05] tracking-tight"
            />
            <Reveal delay={0.15}>
              <p className="font-body text-[15px] leading-relaxed mt-4 text-ink max-sm:hidden">
                Recruiting for AI, machine learning or generative AI roles? A letter
                here lands directly in the editor's inbox — replies are typically filed
                within one news cycle.
              </p>
            </Reveal>
            <div className="border border-ink mt-4 sm:mt-6 divide-y divide-ink" data-testid="quick-links">
              {LINKS.map((l, i) => (
                <Reveal key={l.label} delay={0.1 + i * 0.08}>
                  <a
                    href={l.href}
                    target={l.href.startsWith("mailto") || l.href.startsWith("tel") || l.href === "#" ? undefined : "_blank"}
                    rel="noreferrer"
                    data-testid={l.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 sm:py-3.5 hover:bg-azure hover:text-paper hover:px-5 transition-all duration-200 group"
                  >
                    <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[11px]">
                      {l.label}
                    </span>
                    <span className="font-mono-np text-[10px] sm:text-[11px] tracking-wide text-right">
                      {l.value}
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
