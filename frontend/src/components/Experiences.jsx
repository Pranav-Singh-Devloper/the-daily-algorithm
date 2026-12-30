import { EXPERIENCES } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { Rich } from "@/components/Rich";
import PhoneFold from "@/components/PhoneFold";

export default function Experiences() {
  return (
    <section id="dispatches" className="relative z-10 px-4 sm:px-8 py-9 sm:py-20" data-testid="experiences-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="Dispatches from the Field" title="Classified Experience Ads" />
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-ink" data-testid="experience-grid">
          {EXPERIENCES.map((x, i) => (
            <Reveal
              key={x.role}
              delay={(i % 2) * 0.12}
              className="border-r border-b border-ink"
              testid={`experience-card-${i}`}
            >
              <div className="h-full p-4 sm:p-7 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0_#1A5D8F] cursor-default">
                <PhoneFold
                  testid={`experience-fold-${i}`}
                  head={
                    <>
                      <span className="block font-kicker font-bold uppercase tracking-[0.22em] text-[10px] text-ink-soft max-sm:hidden">
                        Situation Wanted · No. {i + 1}
                      </span>
                      <span className="block font-heading font-black text-lg sm:text-2xl leading-snug sm:mt-2">{x.role}</span>
                      <span className="block font-body italic text-sm mt-0.5 sm:mt-1">{x.org}</span>
                      <span className="sm:border-t sm:border-b border-rule-light sm:py-1.5 mt-1.5 sm:my-3 flex justify-between gap-3 font-mono-np text-[9px] uppercase tracking-widest">
                        <span className="text-azure font-bold">{x.period}</span>
                        <span className="text-ink-soft">{x.location}</span>
                      </span>
                    </>
                  }
                >
                  <Rich text={x.summary} className="font-body text-sm sm:text-[15px] leading-relaxed justify-editorial max-sm:mt-3 max-sm:pt-3 max-sm:border-t max-sm:border-rule-light" />
                </PhoneFold>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
