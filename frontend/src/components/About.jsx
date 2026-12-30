import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Download, MapPin } from "lucide-react";
import { PERSON, ABOUT_BODY, HIGHLIGHTS, PROJECTS, slugOf } from "@/data/content";
import { MaskedLines, Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import PeacockFeather from "@/components/krishna/PeacockFeather";
import { useIntroReady } from "@/utils/intro";
import MoreText from "@/components/MoreText";

const plain = (t) => t.replace(/##/g, "");

const go = (id) => (e) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -12 });
  else el.scrollIntoView({ behavior: "smooth" });
};

const chip = "inline-flex items-center gap-1.5 sm:gap-2 border border-ink px-2 sm:px-3 py-1.5 font-body text-[12px] sm:text-[13px] bg-card";

export default function About() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const [lede] = ABOUT_BODY;
  // The hero waits under the opening sheet, then enters as it lifts (remount on ready).
  const introReady = useIntroReady();

  return (
    <section id="front-page" ref={ref} className="relative z-10 px-4 sm:px-8 pt-8 sm:pt-12" data-testid="about-section">
      <div className="max-w-6xl mx-auto">
        {/* Hero: everything a recruiter needs, in one screen */}
        <div
          key={introReady ? "in" : "wait"}
          className={`grid grid-cols-[1fr_40%] gap-x-4 gap-y-5 lg:grid-cols-[280px_1fr_380px] lg:gap-x-8 lg:gap-y-0 ${introReady ? "" : "invisible"}`}
        >
          {/* A — headline */}
          <div className="lg:col-start-2 lg:row-start-1">
            <Reveal>
              <span className="font-kicker text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-azure">
                Front Page — Special Report
              </span>
            </Reveal>
            <MaskedLines
              lines={["PRANAV", "SINGH"]}
              className="font-heading font-black leading-[0.95] tracking-tight text-[2.6rem] sm:text-6xl lg:text-6xl mt-2"
            />
            <MaskedLines
              lines={[PERSON.tagline]}
              delay={0.25}
              className="font-heading font-black italic leading-[1.1] tracking-tight text-azure text-xl sm:text-3xl mt-3"
            />
          </div>

          {/* Portrait */}
          <Reveal className="lg:col-start-1 lg:row-start-1 lg:row-span-2" delay={0.1}>
            <figure className="h-full flex flex-col">
              <div
                className="halftone portrait-backdrop border border-ink relative aspect-[3/4] lg:aspect-auto lg:flex-1 lg:min-h-[340px]"
                data-testid="portrait-figure"
              >
                <motion.img
                  src={PERSON.portrait}
                  alt={`Portrait of ${PERSON.name}`}
                  style={{ y: imgY }}
                  className="absolute inset-0 w-full h-full object-cover object-top scale-[1.04]"
                  loading="eager"
                />
                <PeacockFeather className="absolute top-3 right-2 h-24 sm:h-28 w-auto rotate-[14deg] pointer-events-none text-ink" />
              </div>
              <figcaption className="hidden lg:block font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">
                <span className="text-azure">FIG 1.1</span> — The correspondent, photographed for this edition.
              </figcaption>
            </figure>
          </Reveal>

          {/* B — summary, status, calls to action */}
          <Reveal delay={0.2} className="col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:pt-4">
            <p className="font-body text-base sm:text-lg leading-snug text-ink">{PERSON.summary}</p>
            <p className="font-mono-np uppercase tracking-widest text-[9px] sm:text-[10px] text-ink-soft border-y border-ink py-2 mt-4">
              {PERSON.school}
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className={`${chip} text-azure border-azure font-semibold`} data-testid="status-chip">
                <span className="h-2 w-2 rounded-full bg-azure animate-pulse" aria-hidden="true" />
                {PERSON.status}
              </span>
              <span className={chip}>
                <MapPin size={13} aria-hidden="true" />
                {PERSON.location}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <a
                href="#features"
                onClick={go("features")}
                data-testid="cta-explore"
                className="flex-1 sm:flex-none text-center bg-azure text-paper border border-azure px-6 py-3 font-kicker font-bold uppercase tracking-[0.2em] text-xs hover:bg-ink hover:border-ink transition-colors"
              >
                Explore my work ↗
              </a>
              <a
                href={PERSON.resumePdf}
                download
                data-testid="cta-resume"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 border border-ink bg-card px-6 py-3 font-kicker font-bold uppercase tracking-[0.2em] text-xs hover:bg-ink hover:text-paper transition-colors cursor-pointer"
              >
                <Download size={14} aria-hidden="true" />
                Download résumé
              </a>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
              {[
                ["GitHub", PERSON.github],
                ["LinkedIn", PERSON.linkedin],
                ["Hugging Face", PERSON.huggingface],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  data-testid={`hero-link-${label.toLowerCase().replace(/\s/g, "-")}`}
                  className="font-kicker font-bold uppercase tracking-[0.2em] text-[11px] text-ink hover:text-azure underline decoration-rule-light underline-offset-4 transition-colors"
                >
                  {label} ↗
                </a>
              ))}
            </div>
          </Reveal>

          {/* Stats */}
          <Reveal delay={0.3} className="col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:row-span-2">
            <div className="lg:h-full flex flex-col" data-testid="key-highlights">
              <p className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] sm:text-[11px] text-azure border-t-2 border-ink pt-3 lg:border-0 lg:pt-0 mb-2">
                Why this correspondent matters — by the numbers
              </p>
              <div className="grid grid-cols-2 border-t border-l border-ink bg-card lg:flex-1 lg:grid-rows-2">
                {HIGHLIGHTS.map((h, i) => (
                  <div
                    key={i}
                    data-testid={`highlight-stat-${i}`}
                    className="p-3 sm:p-4 border-r border-b border-ink hover:bg-paper2 transition-colors cursor-default"
                  >
                    <p className="font-heading font-black text-3xl sm:text-4xl text-azure leading-none">
                      <CountUp value={h.value} />
                    </p>
                    <p className="font-body text-[12px] sm:text-[13px] leading-snug mt-2 text-ink">{h.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Lede + featured stories: projects surface on the first scroll */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 mt-8 sm:mt-10 border-t-2 border-ink pt-6 sm:pt-8">
          <Reveal className="lg:col-span-4 order-2 lg:order-1">
            <MoreText text={lede} lines={3} className="font-body text-[15px] sm:text-base leading-relaxed justify-editorial text-ink dropcap" />
          </Reveal>
          <div className="lg:col-span-8 order-1 lg:order-2 max-sm:hidden" data-testid="featured-stories">
            <div className="flex items-center justify-between bg-azure text-paper px-3 py-1.5">
              <span className="font-kicker font-bold uppercase tracking-[0.22em] text-[10px] sm:text-[11px]">
                Featured Stories — Selected Projects
              </span>
              <a
                href="#features"
                onClick={go("features")}
                className="font-kicker font-bold uppercase tracking-[0.18em] text-[10px] hover:underline underline-offset-4"
              >
                View all →
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x divide-y md:divide-y-0 divide-rule-light">
              {PROJECTS.slice(0, 3).map((p, i) => {
                const [name, sub] = p.title.split(": ");
                return (
                  <Link
                    key={p.title}
                    to={`/projects/${slugOf(p.title)}`}
                    data-testid={`featured-story-${i}`}
                    className="group grid grid-cols-[38%_1fr] md:grid-cols-1 gap-3 md:gap-0 py-4 md:py-3 md:px-3 first:md:pl-0 last:md:pr-0"
                  >
                    <div className="halftone border border-ink self-start">
                      <img
                        src={p.image}
                        alt=""
                        className="w-full h-24 md:h-28 object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="md:mt-3">
                      <p className="font-heading font-black text-base sm:text-lg leading-tight group-hover:text-azure transition-colors">
                        <span className="text-azure">0{i + 1} — </span>
                        {name}
                      </p>
                      {sub && <p className="font-body italic text-[13px] leading-snug text-ink-soft mt-0.5">{sub}</p>}
                      <p className="font-body text-[13px] leading-snug mt-1.5 line-clamp-2 text-ink">{plain(p.summary)}</p>
                      <span className="inline-block font-kicker font-bold uppercase tracking-[0.18em] text-[10px] text-azure mt-2 group-hover:underline underline-offset-4">
                        Case study ↗
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
