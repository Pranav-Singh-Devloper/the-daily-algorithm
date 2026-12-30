import { SKILLS } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/Reveal";
import PhoneFold from "@/components/PhoneFold";

export default function Skills() {
  return (
    <section id="almanac" className="relative z-10 px-4 sm:px-8 py-9 sm:py-20" data-testid="skills-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="The Engineer's Almanac" title="Tools of the Trade" />
        <div
          className="grid grid-cols-1 md:grid-cols-3 border border-ink divide-y md:divide-y-0 md:divide-x divide-ink bg-card transition-all duration-300 hover:shadow-[10px_10px_0_#1A5D8F] hover:-translate-y-1"
          data-testid="skills-grid"
        >
          {SKILLS.map((cat, i) => (
            <Reveal key={cat.category} delay={i * 0.12} className="px-4 py-3 sm:p-7">
              <PhoneFold
                defaultOpen={i === 0}
                headClassName="sm:border-b sm:border-ink sm:pb-2 sm:mb-4"
                head={
                  <span className="font-kicker font-bold uppercase tracking-[0.22em] text-xs">
                    {cat.category} <span className="sm:hidden text-ink-soft">· {cat.skills.length}</span>
                  </span>
                }
              >
              <ul className="grid grid-cols-2 gap-x-3 gap-y-2 max-sm:mt-3 sm:block sm:space-y-2.5">
                {cat.skills.map((s) => (
                  <li key={s} className="skill-item font-body text-[13px] leading-snug sm:text-[15px] sm:leading-normal flex items-start cursor-default">
                    <span className="tickbox" aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
              </PhoneFold>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <p className="text-center font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft mt-4">
            Registry current as of press time — additions under active research
          </p>
        </Reveal>
      </div>
    </section>
  );
}
