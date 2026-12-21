import { PERSON, EDUCATION, EXPERIENCES, PROJECTS, ACHIEVEMENTS, SKILLS } from "@/data/content";
import { Reveal } from "@/components/Reveal";

export default function ResumeSnapshot() {
  const printIt = () => window.print();

  return (
    <section id="resume" className="relative z-10 px-4 sm:px-8 py-6 sm:py-10" data-testid="resume-snapshot-section">
      <div className="max-w-6xl mx-auto">
        {/* On screen: a slim clip-and-keep strip. The full sheet below is print-only. */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y-2 border-ink py-5">
            <div>
              <p className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] text-azure">
                Clippings Desk — Clip & Keep
              </p>
              <p className="font-heading font-black text-xl sm:text-2xl leading-tight mt-1">
                The whole record, on one page.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={PERSON.resumePdf}
                download
                data-testid="resume-download-button"
                className="font-kicker font-bold uppercase tracking-[0.2em] text-[11px] bg-azure text-paper border border-azure px-5 py-2.5 hover:bg-ink hover:border-ink transition-colors"
              >
                Download résumé (PDF)
              </a>
              <button
                type="button"
                onClick={printIt}
                data-testid="print-snapshot-button"
                className="font-kicker font-bold uppercase tracking-[0.2em] text-[11px] border border-ink px-5 py-2.5 hover:bg-ink hover:text-paper transition-colors"
              >
                Print the one-pager
              </button>
            </div>
          </div>
        </Reveal>

        <div>
          <div className="print-snapshot print-only border-2 border-ink bg-card" data-testid="resume-snapshot">
            <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-azure text-paper px-4 py-2">
              <span className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] sm:text-[11px]">
                Curriculum Vitæ — everything a recruiter needs on one sheet
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-ink">
              {/* Column 1: who + education + contact */}
              <div className="p-5 sm:p-6">
                <p className="font-heading font-black text-xl leading-tight">{PERSON.name}</p>
                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] text-azure mt-1">
                  AI/ML · GenAI · Deep Learning — Class of 2028
                </p>

                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mt-5 mb-3">
                  Education
                </p>
                <ul className="space-y-2.5">
                  {EDUCATION.map(([deg, inst, meta]) => (
                    <li key={deg}>
                      <p className="font-body text-[13px] leading-snug font-semibold">{deg}</p>
                      <p className="font-body text-[12px] text-ink-soft leading-snug">{inst}</p>
                      <p className="font-mono-np text-[9px] uppercase tracking-widest text-azure">{meta}</p>
                    </li>
                  ))}
                </ul>

                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mt-5 mb-3">
                  Reach the Desk
                </p>
                <ul className="space-y-1 font-mono-np text-[10px] leading-relaxed break-all">
                  <li>✉ {PERSON.email}</li>
                  <li>☎ {PERSON.phone}</li>
                  <li>⌂ github.com/Pranav-Singh-Devloper</li>
                  <li>in linkedin.com/in/pranav-singh-developer</li>
                </ul>
              </div>

              {/* Column 2: experience */}
              <div className="p-5 sm:p-6">
                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mb-3">
                  Experience
                </p>
                <ul className="space-y-4">
                  {EXPERIENCES.map((x) => (
                    <li key={x.role}>
                      <p className="font-heading font-black text-[14px] leading-snug">{x.role}</p>
                      <p className="font-body italic text-[12px]">{x.org}</p>
                      <p className="font-mono-np text-[9px] uppercase tracking-widest text-azure">{x.period}</p>
                      <p className="font-body text-[12px] leading-snug text-ink-soft mt-1">{x.summary.replace(/##/g, "").slice(0, 190)}…</p>
                    </li>
                  ))}
                </ul>

                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mt-5 mb-3">
                  Honours
                </p>
                <ul className="space-y-1.5">
                  {ACHIEVEMENTS.map(([t]) => (
                    <li key={t} className="font-body text-[12px] leading-snug">• {t}</li>
                  ))}
                </ul>
              </div>

              {/* Column 3: projects + skills */}
              <div className="p-5 sm:p-6">
                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mb-3">
                  Projects
                </p>
                <ul className="space-y-3">
                  {PROJECTS.map((p) => (
                    <li key={p.title}>
                      <p className="font-heading font-black text-[13px] leading-snug">{p.title}</p>
                      <p className="font-mono-np text-[9px] uppercase tracking-widest text-azure">{p.metrics}</p>
                    </li>
                  ))}
                </ul>

                <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] border-b border-ink pb-1 mt-5 mb-3">
                  Tools of the Trade
                </p>
                <ul className="space-y-2">
                  {SKILLS.map((c) => (
                    <li key={c.category}>
                      <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">{c.category}</p>
                      <p className="font-body text-[12px] leading-snug">{c.skills.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
