import { Link } from "react-router-dom";
import { PROJECTS, slugOf } from "@/data/content";
import { MaskedLines, Reveal, SectionHeading } from "@/components/Reveal";
import { Rich } from "@/components/Rich";
import MoreText from "@/components/MoreText";
import PhoneFold from "@/components/PhoneFold";
import ProjectLinks from "@/components/ProjectLinks";


const Tags = ({ tags }) => (
  <div className="flex flex-wrap gap-1.5 mt-4">
    {tags.map((t) => (
      <span
        key={t}
        className="font-mono-np text-[9px] uppercase tracking-widest border border-ink px-2 py-0.5 hover:bg-azure hover:text-paper hover:border-azure hover:-translate-y-0.5 transition-all duration-200 cursor-default"
      >
        {t}
      </span>
    ))}
  </div>
);

const Metric = ({ children }) => (
  <p className="font-kicker font-bold uppercase tracking-[0.18em] text-[11px] mt-4 pt-3 border-t border-ink text-azure">
    {children}
  </p>
);

export default function Projects() {
  const [lead, ...rest] = PROJECTS;
  const [leadName, leadSub = ""] = lead.title.split(": ");
  const subWords = leadSub.split(" ");
  const leadLines = [
    `${leadName}:`,
    ...Array.from({ length: Math.ceil(subWords.length / 3) }, (_, i) =>
      subWords.slice(i * 3, i * 3 + 3).join(" ")
    ),
  ];
  return (
    <section id="features" className="relative z-10 px-4 sm:px-8 py-9 sm:py-20" data-testid="projects-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="Featured Dispatches" title="Investigations in Machine Intelligence" />

        {/* Phones: one compact row per project; tap to open the story */}
        <ul className="sm:hidden border-t-2 border-b-2 border-ink divide-y divide-rule-light" data-testid="projects-phone">
          {PROJECTS.map((p, i) => {
            const [name, sub] = p.title.split(": ");
            return (
              <li key={p.title} className="py-3">
                <PhoneFold
                  testid={`project-fold-${i}`}
                  head={
                    <span className="flex gap-3">
                      <img src={p.image} alt="" loading="lazy" className="w-20 h-[60px] object-cover border border-ink shrink-0" />
                      <span className="min-w-0 block">
                        <span className="block font-kicker font-bold uppercase tracking-[0.18em] text-[9px] text-azure truncate">
                          {i === 0 ? "★ Lead story" : p.category}
                        </span>
                        <span className="block font-heading font-black text-[17px] leading-tight mt-0.5">{name}</span>
                        {sub && <span className="block font-body italic text-[13px] leading-snug text-ink-soft">{sub}</span>}
                      </span>
                    </span>
                  }
                >
                  <div className="pt-2">
                    <Rich text={p.summary} className="font-body text-[14px] leading-relaxed" />
                    <Tags tags={p.tags} />
                    <Metric>{p.metrics}</Metric>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <Link
                        to={`/projects/${slugOf(p.title)}`}
                        className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] bg-azure text-paper border border-azure px-3 py-1"
                      >
                        Read the case file →
                      </Link>
                      <ProjectLinks links={p.links} />
                    </div>
                  </div>
                </PhoneFold>
              </li>
            );
          })}
        </ul>

        <div className="max-sm:hidden">
        {/* Lead story */}
        <article
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-b-2 border-ink pb-10 transition-all duration-300 hover:-translate-y-1"
          data-testid="project-featured"
        >
          <Reveal>
            <div className="halftone border border-ink relative group transition-all duration-300 hover:shadow-[10px_10px_0_#1A5D8F]">
              <span className="absolute top-0 left-0 z-10 bg-azure text-paper font-kicker font-bold uppercase tracking-[0.2em] text-[9px] sm:text-[10px] px-3 py-1.5">
                ★ Lead Story
              </span>
              <img
                src={lead.image}
                alt={lead.title}
                className="w-full h-[260px] sm:h-[360px] object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          </Reveal>
          <div className="flex flex-col justify-center">
            <Reveal delay={0.08}>
              <p className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] text-azure">
                {lead.category}
              </p>
            </Reveal>
            <MaskedLines
              as="h3"
              lines={leadLines}
              className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl leading-[1.05] tracking-tight mt-3"
              delay={0.1}
            />
            <Reveal delay={0.25}>
              <div className="mt-4">
                <MoreText text={lead.summary} lines={4} className="font-body text-base sm:text-lg leading-relaxed justify-editorial" />
              </div>
              <Tags tags={lead.tags} />
              <Metric>{lead.metrics}</Metric>
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <Link
                  to={`/projects/${slugOf(lead.title)}`}
                  data-testid="project-featured-link"
                  className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] bg-azure text-paper border border-azure px-3 py-1 hover:bg-ink hover:border-ink transition-colors"
                >
                  Read the case file →
                </Link>
                <ProjectLinks links={lead.links} />
              </div>
            </Reveal>
          </div>
        </article>

        {/* Secondary stories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10 sm:gap-y-12 mt-10">
          {rest.map((p, i) => (
            <article
              key={p.title}
              data-testid={`project-card-${i}`}
              className="transition-all duration-300 hover:-translate-y-1 hover:shadow-[10px_10px_0_#1A5D8F] p-2 -m-2"
            >
              <Reveal>
                <div className="halftone border border-ink group">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-full h-[170px] sm:h-[230px] object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] text-azure mt-4">
                  {p.category}
                </p>
                <h3 className="font-heading font-black text-xl sm:text-2xl leading-snug tracking-tight mt-2">
                  <Link
                    to={`/projects/${slugOf(p.title)}`}
                    data-testid={`project-link-${i}`}
                    className="hover:text-azure hover:underline decoration-2 underline-offset-4 transition-colors duration-200"
                  >
                    {p.title}
                  </Link>
                </h3>
                <Rich text={p.summary} className="font-body text-[15px] leading-relaxed justify-editorial mt-2 line-clamp-3 sm:line-clamp-4" />
                <Tags tags={p.tags} />
                <Metric>{p.metrics}</Metric>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <Link
                    to={`/projects/${slugOf(p.title)}`}
                    className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] bg-azure text-paper border border-azure px-3 py-1 hover:bg-ink hover:border-ink transition-colors"
                  >
                    Case file →
                  </Link>
                  <ProjectLinks links={p.links} testid={`project-links-${i}`} />
                </div>
              </Reveal>
            </article>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
