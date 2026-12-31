import { useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { PERSON, HIGHLIGHTS, EXPERIENCES, PROJECTS, OPEN_SOURCE, SKILLS, OFF_THE_RECORD, LIFE_PHOTOS, GAMES } from "@/data/content";
import PhoneFold from "@/components/PhoneFold";
import { GAME_ART } from "@/pages/Games";
import { GAME_LINES, HONOURS, calm } from "./copy";
import { Links, Section, Text, caseUrl, goTo, primary, secondary, small, textLink } from "./ui";
import Contact from "./Contact";

const Hero = () => (
  <section id="about" className="px-4 sm:px-8 pt-6 sm:pt-12 pb-6" data-testid="p-about">
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-[1fr_38%] md:grid-cols-[1fr_260px] lg:grid-cols-[1fr_300px] gap-x-5 lg:gap-x-16 gap-y-5">
        <div className="self-end">
          <h1 className="font-heading font-bold tracking-tight leading-[1] text-[2.6rem] sm:text-6xl lg:text-7xl">{PERSON.name}</h1>
          <p className="font-heading font-semibold leading-snug text-azure text-lg sm:text-2xl lg:text-3xl mt-3">{PERSON.tagline}</p>
        </div>
        <img
          src={PERSON.portrait}
          alt={`Portrait of ${PERSON.name}`}
          className="portrait-backdrop md:row-span-2 w-full aspect-[3/4] object-cover object-top"
        />
        <div className="max-md:col-span-2">
          <p className="font-body text-lg sm:text-xl leading-relaxed max-w-2xl">{PERSON.summary}</p>
          <p className={`${small} leading-relaxed mt-3`}>
            {PERSON.school.replace(" — ", ", ")}
            <br />
            {PERSON.location} · {PERSON.status}
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <a href="#projects" onClick={goTo("projects")} className={`${primary} max-sm:flex-1 max-sm:px-3`}>
              See projects
            </a>
            <a href={PERSON.resumePdf} download className={`${secondary} max-sm:flex-1 max-sm:px-3 whitespace-nowrap`}>
              <Download size={15} aria-hidden="true" /> Résumé
            </a>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5">
            <a href={PERSON.github} target="_blank" rel="noreferrer" className={textLink}>GitHub</a>
            <a href={PERSON.linkedin} target="_blank" rel="noreferrer" className={textLink}>LinkedIn</a>
            <a href={PERSON.huggingface} target="_blank" rel="noreferrer" className={textLink}>Hugging Face</a>
          </div>
        </div>
      </div>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-10 gap-y-6 border-t border-ink mt-8 sm:mt-10 pt-6">
        {HIGHLIGHTS.map((h) => (
          <div key={h.value} className="flex flex-col-reverse justify-end">
            <dt className="font-body text-[15px] leading-snug mt-1.5">{h.label}</dt>
            <dd className="font-heading font-bold text-4xl leading-none">{h.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const Experience = () => (
  <Section id="experience" title="Experience">
    <div className="divide-y divide-rule-light">
      {EXPERIENCES.map((x) => (
        <article key={x.role + x.org} className="py-4 sm:py-6 first:pt-0 last:pb-0 md:grid md:grid-cols-[220px_1fr] md:gap-x-8">
          <p className={`${small} leading-relaxed max-md:mb-1`}>
            {calm(x.period)}
            <span className="md:hidden"> · </span>
            <br className="max-md:hidden" />
            {calm(x.location)}
          </p>
          <PhoneFold
            head={
              <>
                <span className="block font-heading font-bold text-xl sm:text-2xl leading-snug">{x.role}</span>
                <span className="block font-body text-base text-ink-soft">{x.org}</span>
              </>
            }
          >
            <Text className="text-base sm:text-[17px] mt-2 max-w-3xl">{x.summary}</Text>
          </PhoneFold>
        </article>
      ))}
    </div>
  </Section>
);

const Project = ({ p, lead }) => {
  const [name, sub] = p.title.split(": ");
  return (
    <article className={lead ? "md:col-span-2 md:grid md:grid-cols-2 md:gap-x-10" : ""}>
      <Link to={caseUrl(p)} tabIndex={-1} aria-hidden="true">
        <img src={p.image} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover border border-rule-light" />
      </Link>
      <div className={`mt-3 ${lead ? "md:mt-0 self-center" : ""}`}>
        <h3 className={`font-heading font-bold leading-tight text-2xl ${lead ? "lg:text-3xl" : ""}`}>
          <Link to={caseUrl(p)} className="hover:text-azure transition-colors">{name}</Link>
        </h3>
        <p className="font-body text-base text-ink-soft">{sub}</p>
        <Text className={`text-base mt-2 ${lead ? "" : "line-clamp-4"} max-sm:line-clamp-3`}>{p.summary}</Text>
        <p className="font-sans-np font-semibold text-[13px] leading-snug mt-3">{p.metrics}</p>
        <p className={`${small} leading-snug mt-1`}>{p.tags.join(" · ")}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3">
          <Link to={caseUrl(p)} className={`${textLink} !text-azure !font-semibold`}>Case study</Link>
          <Links links={p.links} />
        </div>
      </div>
    </article>
  );
};

const Projects = () => (
  <Section id="projects" title="Projects">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10 sm:gap-y-12">
      {PROJECTS.map((p, i) => <Project key={p.title} p={p} lead={i === 0} />)}
    </div>
  </Section>
);

const PHONE_ROWS = 3;
function OpenSource() {
  const [all, setAll] = useState(false);
  const merged = OPEN_SOURCE.prs.filter((p) => p[3] === "merged");
  const review = OPEN_SOURCE.prs.filter((p) => p[3] !== "merged");
  const list = (title, rows, limit) => (
    <div className={!limit && !all ? "max-md:hidden" : ""}>
      <h3 className="font-heading font-bold text-xl mb-2">{title} ({rows.length})</h3>
      <ul className="divide-y divide-rule-light">
        {rows.map(([repo, stars, what, , url], i) => (
          <li key={url} className={limit && !all && i >= limit ? "max-md:hidden" : ""}>
            <a href={url} target="_blank" rel="noreferrer" className="block py-3 hover:text-azure transition-colors">
              <span className="block font-body text-base leading-snug">{what}</span>
              <span className={`${small} block mt-0.5`}>{repo} {stars}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <Section id="open-source" title="Open source">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
        {list("Merged", merged, PHONE_ROWS)}
        {list("In review", review)}
      </div>
      {!all && (
        <button type="button" onClick={() => setAll(true)} className={`${secondary} md:hidden w-full mt-4`}>
          Show all {OPEN_SOURCE.prs.length} pull requests
        </button>
      )}
    </Section>
  );
}

const Skills = () => (
  <Section id="skills" title="Skills">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
      {SKILLS.map((c) => (
        <div key={c.category}>
          <h3 className="font-heading font-bold text-xl mb-2">{c.category}</h3>
          <ul className="font-body text-base leading-relaxed max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:text-[15px] max-md:leading-snug max-md:gap-y-1.5">
            {c.skills.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      ))}
    </div>
  </Section>
);

const Pairs = ({ items }) => (
  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 sm:gap-y-7">
    {items.map(([title, detail]) => (
      <li key={title}>
        <h3 className="font-heading font-bold text-lg sm:text-xl leading-snug">{title}</h3>
        <p className="font-body text-base leading-relaxed text-ink-soft mt-1">{detail}</p>
      </li>
    ))}
  </ul>
);

const Achievements = () => (
  <Section id="achievements" title="Achievements">
    <Pairs items={HONOURS} />
  </Section>
);

const Life = () => (
  <Section id="life" title="Outside work">
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-x-10 gap-y-6">
      <div className="grid grid-cols-2 gap-4 self-start">
        {LIFE_PHOTOS.map(([src, caption, alt]) => (
          <figure key={src}>
            <img src={src} alt={alt} loading="lazy" className="w-full aspect-[4/5] object-cover" />
            <figcaption className={`${small} leading-snug mt-2`}>{caption}</figcaption>
          </figure>
        ))}
      </div>
      <Pairs items={OFF_THE_RECORD} />
    </div>
  </Section>
);

const Games = () => (
  <section id="games" className="bg-azure px-4 sm:px-8 py-10 sm:py-14 my-6" data-testid="p-games">
    <div className="max-w-6xl mx-auto">
      <h2 className="font-heading font-bold text-[1.7rem] sm:text-4xl leading-tight tracking-tight text-paper">Games</h2>
      <p className="font-body text-lg text-paper mt-1 mb-6">Three small games I made. Each takes about a minute.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        {GAMES.map((g) => {
          const Art = GAME_ART[g.slug];
          return (
            <Link
              key={g.slug}
              to={`/games/${g.slug}`}
              className="group bg-card text-ink p-4 sm:p-5 max-md:grid max-md:grid-cols-[104px_1fr] max-md:gap-x-4 max-md:items-center flex flex-col"
            >
              <span className="block md:h-36"><Art /></span>
              <span className="md:mt-4 flex flex-col items-start flex-1">
                <span className="font-heading font-bold text-xl sm:text-2xl leading-snug group-hover:text-azure transition-colors">{g.title}</span>
                <span className="font-body text-base leading-snug mt-1 mb-3">{GAME_LINES[g.slug]}</span>
                <span className={`${primary} mt-auto !px-5 !py-2`}>Play</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default function PreviewHome() {
  return (
    <main>
      <Hero />
      <Experience />
      <Projects />
      <OpenSource />
      <Skills />
      <Achievements />
      <Life />
      <Games />
      <Contact />
    </main>
  );
}
