import { useEffect } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { PROJECTS, PERSON, slugOf } from "@/data/content";
import { MaskedLines, Reveal } from "@/components/Reveal";
import { Rich } from "@/components/Rich";
import ProjectLinks from "@/components/ProjectLinks";


const Kicker = ({ children }) => (
  <p className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] sm:text-[11px] text-azure border-b border-ink pb-2 mb-4">
    {children}
  </p>
);

export default function CaseStudy() {
  const { slug } = useParams();
  const index = PROJECTS.findIndex((p) => slugOf(p.title) === slug);
  const project = PROJECTS[index];

  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [slug]);

  if (!project) return <Navigate to="/" replace />;

  const [name, sub] = project.title.split(": ");
  const cs = project.caseStudy || {};
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const gallery = project.gallery || [];

  return (
    <div className="min-h-screen bg-paper text-ink" data-testid="case-study">
      {/* Slim folio bar */}
      <header className="px-4 sm:px-8 pt-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between border-b border-ink pb-2 font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft">
          <Link to="/" data-testid="case-home-link" className="hover:text-azure transition-colors">
            ← The Daily Algorithm
          </Link>
          <span className="hidden sm:inline">Case File · {slug} · {project.date}</span>
          <a href={`mailto:${PERSON.email}`} className="text-azure font-bold">
            Write to the desk
          </a>
        </div>
      </header>

      <main className="px-4 sm:px-8 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <span className="font-kicker text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-azure">
              {project.category}
            </span>
          </Reveal>
          <MaskedLines
            lines={[name]}
            className="font-heading font-black leading-[1.0] tracking-tight text-4xl sm:text-6xl lg:text-7xl mt-3"
          />
          {sub && (
            <MaskedLines
              as="p"
              lines={[sub]}
              delay={0.15}
              className="font-heading italic font-semibold text-xl sm:text-3xl text-ink-soft mt-2"
            />
          )}
          <Reveal delay={0.2}>
            <p className="font-kicker font-bold uppercase tracking-[0.18em] text-[11px] sm:text-xs mt-5 text-azure">
              {project.metrics}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {project.tags.map((t) => (
                <span key={t} className="font-mono-np text-[9px] uppercase tracking-widest border border-ink px-2 py-0.5">
                  {t}
                </span>
              ))}
            </div>
            <ProjectLinks links={project.links} className="mt-5" testid="case-links" />
          </Reveal>

          {/* Lead figure */}
          {gallery[0] && (
            <Reveal delay={0.1}>
              <figure className="mt-10">
                <div className="border-2 border-ink bg-card">
                  <img src={gallery[0][0]} alt={gallery[0][1]} className="w-full h-auto block" loading="eager" />
                </div>
                <figcaption className="font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft mt-2">
                  <span className="text-azure">Fig 1</span> — {gallery[0][1]}
                </figcaption>
              </figure>
            </Reveal>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-12">
            <div className="lg:col-span-7">
              <Reveal>
                <Rich text={project.summary} className="font-body text-lg sm:text-xl leading-relaxed justify-editorial dropcap" />
              </Reveal>
              {cs.problem && (
                <Reveal delay={0.05}>
                  <div className="mt-10">
                    <Kicker>The problem</Kicker>
                    <p className="font-body text-[17px] leading-relaxed justify-editorial">{cs.problem}</p>
                  </div>
                </Reveal>
              )}
              {cs.approach?.length > 0 && (
                <Reveal delay={0.05}>
                  <div className="mt-10">
                    <Kicker>How it works</Kicker>
                    <ol className="space-y-4">
                      {cs.approach.map((a, i) => (
                        <li key={i} className="grid grid-cols-[2rem_1fr] font-body text-[16px] leading-relaxed">
                          <span className="font-mono-np text-azure text-xs pt-1">0{i + 1}</span>
                          <span>{a}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </Reveal>
              )}
            </div>

            <aside className="lg:col-span-5">
              {cs.results?.length > 0 && (
                <Reveal delay={0.1}>
                  <div className="border-2 border-ink p-5 sm:p-7 bg-card lg:sticky lg:top-8">
                    <Kicker>Results, on the record</Kicker>
                    <ul className="space-y-3 font-body text-[15px] leading-relaxed">
                      {cs.results.map((r, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-azure" aria-hidden="true">✦</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}
            </aside>
          </div>

          {/* Remaining figures */}
          {gallery.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
              {gallery.slice(1).map(([src, caption], i) => (
                <Reveal key={src} delay={i * 0.08}>
                  <figure>
                    <div className="border border-ink bg-card">
                      <img src={src} alt={caption} className="w-full h-auto block" loading="lazy" />
                    </div>
                    <figcaption className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">
                      <span className="text-azure">Fig {i + 2}</span> — {caption}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal delay={0.15}>
            <div className="flex flex-wrap items-center justify-between gap-4 mt-14 border-t-2 border-ink pt-8">
              <a
                href={`mailto:${PERSON.email}?subject=${encodeURIComponent(`About ${project.title}`)}`}
                data-testid="case-cta-button"
                className="font-kicker font-bold uppercase tracking-[0.25em] text-xs bg-azure text-paper border border-azure px-8 py-3.5 hover:bg-transparent hover:text-azure hover:shadow-[6px_6px_0_#1A5D8F] hover:-translate-y-0.5 transition-all duration-200"
              >
                Ask the desk about this project →
              </a>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/"
                  data-testid="case-back-link"
                  className="font-kicker font-bold uppercase tracking-[0.25em] text-[11px] border border-ink px-5 py-2.5 hover:bg-ink hover:text-paper transition-colors duration-200"
                >
                  ← Front page
                </Link>
                <Link
                  to={`/projects/${slugOf(next.title)}`}
                  data-testid="case-next-link"
                  className="font-kicker font-bold uppercase tracking-[0.25em] text-[11px] border border-ink px-5 py-2.5 hover:bg-ink hover:text-paper transition-colors duration-200"
                >
                  Next: {next.title.split(":")[0]} →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </main>
    </div>
  );
}
