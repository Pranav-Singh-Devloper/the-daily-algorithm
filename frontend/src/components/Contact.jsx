import { toast } from "sonner";
import { PERSON } from "@/data/content";
import { MaskedLines, Reveal, SectionHeading } from "@/components/Reveal";
import PhoneFold from "@/components/PhoneFold";

const LINKS = [
  { label: "Email", value: PERSON.email, href: `mailto:${PERSON.email}`, id: "email-link" },
  { label: "Telegram", value: PERSON.phone, href: `tel:${PERSON.phone.replace(/\s/g, "")}`, id: "phone-link" },
  { label: "GitHub", value: "github.com/Pranav-Singh-Devloper", href: PERSON.github, id: "github-profile-link" },
  { label: "LinkedIn", value: "linkedin.com/in/pranav-singh-developer", href: PERSON.linkedin, id: "linkedin-profile-link" },
  { label: "Hugging Face", value: "huggingface.co/pranav-singh-developer-1", href: PERSON.huggingface, id: "hf-profile-link" },
  { label: "Kaggle", value: "kaggle.com/pranavsinghdeveloper", href: PERSON.kaggle, id: "kaggle-profile-link" },
  { label: "LeetCode · Codeforces", value: "hawkeye_1", href: PERSON.leetcode, id: "cp-profile-link" },
];

// No server: the letter opens in the visitor's own mail app, addressed and filled in.
const mailtoLetter = ({ name, email, subject, body }) => {
  const text = `${body}\n\n— ${name}${email ? ` <${email}>` : ""}`;
  window.location.href = `mailto:${PERSON.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
};

export default function Contact() {
  const onSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    mailtoLetter({
      name: (f.get("name") || "").toString(),
      email: (f.get("email") || "").toString(),
      subject: (f.get("subject") || "Internship Inquiry").toString(),
      body: (f.get("body") || "").toString(),
    });
    toast.success("Your mail app is opening with the letter ready to send.");
  };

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
            <form
              onSubmit={onSubmit}
              className="border-2 border-ink p-5 sm:p-8 bg-card max-sm:mt-3 transition-all duration-300 hover:shadow-[10px_10px_0_#1A5D8F]"
              data-testid="letter-form"
            >
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mb-6">
                Telegram Form No. 26 — letters land directly on the editor's desk
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <label className="block">
                  <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                    Sender's Name / Publication
                  </span>
                  <input name="name" required data-testid="letter-name-input" className={field} placeholder="Your name" />
                </label>
                <label className="block">
                  <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                    Sender's Email Address
                  </span>
                  <input name="email" type="email" required data-testid="letter-email-input" className={field} placeholder="you@company.com" />
                </label>
              </div>
              <label className="block mb-4">
                <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                  Subject / Internship Inquiry
                </span>
                <input name="subject" data-testid="letter-subject-input" className={field} placeholder="e.g. AI/ML Internship Inquiry" />
              </label>
              <label className="block mb-6">
                <span className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] block mb-1.5">
                  Telegram Message Body
                </span>
                <textarea name="body" rows={5} required data-testid="letter-body-input" className={`${field} resize-none`} placeholder="Dear Editor, ..." />
              </label>
              <button
                type="submit"
                data-testid="submit-letter-button"
                className="font-kicker font-bold uppercase tracking-[0.25em] text-xs bg-azure text-paper border border-azure px-8 py-3.5 hover:bg-transparent hover:text-azure hover:shadow-[6px_6px_0_#1A5D8F] hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto disabled:opacity-60 disabled:pointer-events-none"
              >
                Send Despatch →
              </button>
            </form>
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
