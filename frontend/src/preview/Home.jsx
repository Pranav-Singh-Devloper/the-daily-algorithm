import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { PERSON, HIGHLIGHTS, EXPERIENCES, PROJECTS, OPEN_SOURCE, SKILLS, OFF_THE_RECORD, LIFE_PHOTOS, SHLOKA } from "@/data/content";
import PhoneFold from "@/components/PhoneFold";
import { CountUp } from "@/components/CountUp";
import { Reveal } from "@/components/Reveal";
import { HONOURS, calm } from "./copy";
import { Links, Section, Text, caseUrl, goTo, lift, primary, secondary, small, textLink } from "./ui";
import Contact from "./Contact";

const Hero = () => (
  <section id="about" className="relative z-10 px-4 sm:px-8 pt-6 sm:pt-12 pb-6" data-testid="p-about">
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-[1fr_38%] md:grid-cols-[1fr_260px] lg:grid-cols-[1fr_300px] gap-x-5 lg:gap-x-16 gap-y-5">
        <div className="self-end">
          <Reveal>
            <h1 className="font-heading font-black tracking-tight leading-[0.98] text-[2.7rem] sm:text-7xl lg:text-[5.5rem]">
              {PERSON.name.split(" ").map((w) => <span key={w} className="block">{w} </span>)}
            </h1>
          </Reveal>
          <p className="font-heading font-semibold italic leading-snug text-azure text-lg sm:text-2xl lg:text-3xl mt-4 lg:mt-6">{PERSON.tagline}</p>
        </div>
        <figure className="md:row-span-2">
          <img
            src={PERSON.portrait}
            alt={`Portrait of ${PERSON.name}`}
            className="portrait-backdrop w-full aspect-[3/4] object-cover object-top border border-ink md:shadow-[10px_10px_0_var(--azure)]"
          />
        </figure>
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
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5" id="hero-links">
            <a href={PERSON.github} target="_blank" rel="noreferrer" className={textLink}>GitHub</a>
            <a href={PERSON.linkedin} target="_blank" rel="noreferrer" className={textLink}>LinkedIn</a>
            <a href={PERSON.huggingface} target="_blank" rel="noreferrer" className={textLink}>Hugging Face</a>
          </div>
        </div>
      </div>
      <dl className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-ink bg-card mt-8 sm:mt-12">
        {HIGHLIGHTS.map((h) => (
          <div key={h.value} className="flex flex-col-reverse justify-end p-4 sm:p-5 border-r border-b border-ink">
            <dt className="font-body text-[15px] leading-snug mt-1.5">{h.label}</dt>
            <dd className="font-heading font-black text-4xl sm:text-5xl leading-none text-azure"><CountUp value={h.value} /></dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const Experience = () => (
  <Section id="experience" kicker="Dispatches" title="Experience">
    <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-ink">
      {EXPERIENCES.map((x) => (
        <article key={x.role + x.org} className={`bg-card border-r border-b border-ink p-4 sm:p-7 ${lift}`}>
          <p className="font-sans-np text-[13px] text-ink-soft mb-1.5">
            <span className="font-semibold text-azure">{calm(x.period)}</span> · {calm(x.location)}
          </p>
          <PhoneFold
            head={
              <>
                <span className="block font-heading font-bold text-xl sm:text-2xl leading-snug">{x.role}</span>
                <span className="block font-body text-base italic text-ink-soft">{x.org}</span>
              </>
            }
          >
            <Text className="text-base mt-3">{x.summary}</Text>
          </PhoneFold>
        </article>
      ))}
    </div>
  </Section>
);

const Project = ({ p, lead }) => {
  const [name, sub] = p.title.split(": ");
  return (
    <article className={lead ? "md:col-span-2 md:grid md:grid-cols-2 md:gap-x-10 border-b border-ink pb-10" : ""}>
      <Link to={caseUrl(p)} tabIndex={-1} aria-hidden="true">
        <img src={p.image} alt="" loading="lazy" className={`w-full aspect-[16/9] object-cover border border-ink ${lift}`} />
      </Link>
      <div className={`mt-3 ${lead ? "md:mt-0 self-center" : ""}`}>
        <h3 className={`font-heading font-bold leading-tight text-2xl ${lead ? "lg:text-3xl" : ""}`}>
          <Link to={caseUrl(p)} className="hover:text-azure transition-colors">{name}</Link>
        </h3>
        <p className="font-body italic text-[17px] text-ink-soft">{sub}</p>
        <Text className={`text-base mt-2 ${lead ? "" : "line-clamp-4"} max-sm:line-clamp-3`}>{p.summary}</Text>
        <p className="font-sans-np font-semibold text-[13px] leading-snug text-azure border-t border-ink pt-3 mt-4">{p.metrics}</p>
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
  <Section id="projects" kicker="Features" title="Projects">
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
    <div className={`p-4 sm:p-6 ${limit ? "" : "max-md:border-t max-md:border-ink"} ${!limit && !all ? "max-md:hidden" : ""}`}>
      <h3 className="font-heading font-bold text-xl mb-2">{title} <span className="text-azure">{rows.length}</span></h3>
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
    <Section id="open-source" kicker="The Wire" title="Open source">
      <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-ink border-2 border-ink bg-card">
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
  <Section id="skills" kicker="Almanac" title="Skills">
    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-ink border border-ink bg-card">
      {SKILLS.map((c) => (
        <div key={c.category} className="p-4 sm:p-6">
          <h3 className="font-heading font-bold text-xl border-b border-ink pb-2 mb-3">{c.category}</h3>
          <ul className="font-body text-base leading-relaxed max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:text-[15px] max-md:leading-snug max-md:gap-y-1.5">
            {c.skills.map((s) => <li key={s} className="flex items-start"><span className="tickbox mt-[0.35em]" aria-hidden="true" />{s}</li>)}
          </ul>
        </div>
      ))}
    </div>
  </Section>
);

const Pairs = ({ items, numbered }) => (
  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 sm:gap-y-7">
    {items.map(([title, detail], i) => (
      <li key={title}>
        <h3 className="font-heading font-bold text-lg sm:text-xl leading-snug">
          {numbered && <span className="text-azure">{i + 1}. </span>}
          {title}
        </h3>
        <p className="font-body text-base leading-relaxed text-ink-soft mt-1">{detail}</p>
      </li>
    ))}
  </ul>
);

const Achievements = () => (
  <Section id="achievements" kicker="Honours" title="Achievements">
    <div className="relative border-[3px] border-ink bg-card p-1.5">
      <motion.p
        initial={{ scale: 2.2, opacity: 0, rotate: -24 }}
        whileInView={{ scale: 1, opacity: 1, rotate: -9 }}
        viewport={{ once: true, amount: 1 }}
        transition={{ type: "spring", stiffness: 330, damping: 18 }}
        className="absolute -top-6 right-3 sm:-right-4 z-10 border-[3px] border-azure bg-paper text-azure px-3 sm:px-4 py-1.5 font-heading font-black uppercase text-base sm:text-xl leading-none pointer-events-none select-none"
        aria-hidden="true"
      >
        Approved
      </motion.p>
      <div className="border border-ink px-4 sm:px-8 py-6 sm:py-8">
        <Pairs items={HONOURS} numbered />
      </div>
    </div>
  </Section>
);

const Life = () => (
  <Section id="life" kicker="Weekend Supplement" title="Outside work">
    <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-x-10 gap-y-6">
      <div className="grid grid-cols-2 gap-4 self-start">
        {LIFE_PHOTOS.map(([src, caption, alt]) => (
          <figure key={src}>
            <img src={src} alt={alt} loading="lazy" className="w-full aspect-[4/5] object-cover border border-ink" />
            <figcaption className={`${small} leading-snug mt-2`}>{caption}</figcaption>
          </figure>
        ))}
      </div>
      <Pairs items={OFF_THE_RECORD} />
    </div>
    <blockquote className="border-y border-ink mt-8 sm:mt-10 py-6 text-center">
      <p className="font-heading font-semibold italic text-lg sm:text-2xl leading-snug max-w-3xl mx-auto">“{SHLOKA.translation}”</p>
      <cite className="block not-italic font-sans-np text-[13px] text-ink-soft mt-3">{SHLOKA.source}</cite>
    </blockquote>
  </Section>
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
      <Contact />
    </main>
  );
}
