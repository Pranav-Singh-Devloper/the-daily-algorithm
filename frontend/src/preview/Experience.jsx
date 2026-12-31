import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EXPERIENCES } from "@/data/content";
import { ROLES, calm } from "./copy";
import { Section, Text } from "./ui";

const JOBS = EXPERIENCES.map((x, i) => ({ ...x, ...ROLES[i] }));
const N = JOBS.length;

// How a card rests at each depth of the pile: 0 is on top
const REST = [
  { x: 0, y: 0, rotate: 0 },
  { x: 10, y: 8, rotate: 1.6 },
  { x: -8, y: 12, rotate: -1.8 },
  { x: 4, y: 16, rotate: 2.8 },
];
const SPRING = { type: "spring", stiffness: 260, damping: 24 };

const Front = ({ job, live }) => (
  <motion.div
    animate={{ opacity: live ? 1 : 0 }}
    transition={{ duration: 0.2, delay: live ? 0.12 : 0.25 }}
    className="h-full flex flex-col sm:grid sm:grid-cols-[170px_1fr] gap-x-7 gap-y-3 p-5 sm:p-6"
  >
    <div className="max-sm:flex max-sm:items-center max-sm:gap-3 sm:border-r sm:border-rule-light sm:pr-5">
      <motion.p
        animate={live ? { scale: [0.4, 1.15, 1], rotate: [-14, 4, 0] } : { scale: 0.4 }}
        transition={{ duration: 0.5, delay: live ? 0.15 : 0.3 }}
        className="origin-left font-heading font-black tracking-tight leading-none text-azure text-5xl sm:text-7xl"
      >
        {job.stat}
      </motion.p>
      <p className="font-body text-[15px] leading-snug sm:mt-2">{job.statLabel}</p>
    </div>
    <div>
      <p className="font-sans-np text-[13px] text-ink-soft">
        <span className="font-semibold text-azure">{calm(job.period)}</span> · {calm(job.location)}
      </p>
      <h3 className="font-heading font-bold text-xl sm:text-2xl leading-snug mt-0.5">{job.role}</h3>
      <p className="font-body italic text-base text-ink-soft leading-snug">{job.org}</p>
      <ul className="mt-3 space-y-1.5">
        {job.points.map((p, i) => (
          <motion.li
            key={p}
            animate={live ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
            transition={{ duration: 0.35, delay: live ? 0.22 + i * 0.08 : 0.3 }}
            className="flex items-start font-body text-base leading-snug"
          >
            <span className="tickbox mt-[0.25em]" aria-hidden="true" />
            {p}
          </motion.li>
        ))}
      </ul>
      <p className="font-sans-np text-[13px] leading-snug text-ink-soft mt-3">{job.tools}</p>
    </div>
  </motion.div>
);

export default function Experience() {
  const [{ at, from, dir }, setDeck] = useState({ at: 0, from: null, dir: 1 });
  const ref = useRef(null);
  const dealt = useInView(ref, { once: true, amount: 0.3 });
  const still = useReducedMotion();

  const show = (to, way) => {
    const next = (to + N) % N;
    if (next !== at) setDeck({ at: next, from: at, dir: way });
  };
  const onDragEnd = (_, { offset, velocity }) => {
    if (Math.abs(offset.x) < 70 && Math.abs(velocity.x) < 400) return;
    if (offset.x < 0) show(at + 1, -1);
    else show(at - 1, 1);
  };

  // The card that was on top is thrown to one side, then slides back in under the pile
  const pose = (i) => {
    const depth = (i - at + N) % N;
    const rest = { ...REST[depth], opacity: 1, zIndex: 40 - depth * 10 };
    if (!dealt) return { x: 0, y: 260, rotate: i % 2 ? 16 : -16, opacity: 0, zIndex: rest.zIndex };
    if (i !== from || still) return rest;
    return {
      x: [null, dir * 420, dir * 420, rest.x],
      y: [null, -24, -24, rest.y],
      rotate: [null, dir * 13, dir * 13, rest.rotate],
      zIndex: [45, 45, rest.zIndex, rest.zIndex],
      opacity: 1,
    };
  };
  const move = (i) => {
    if (still) return { duration: 0 };
    if (dealt && i === from) return { duration: 0.62, times: [0, 0.42, 0.43, 1], ease: "easeInOut" };
    return { ...SPRING, delay: from === null ? (N - 1 - i) * 0.12 : 0.05, zIndex: { duration: 0 } };
  };

  const arrow =
    "h-10 w-10 inline-flex items-center justify-center border border-ink bg-card hover:bg-azure hover:text-paper hover:border-azure active:scale-90 transition cursor-pointer";

  return (
    <Section id="experience" kicker="Dispatches" title="Experience">
      <div ref={ref} className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-x-10 gap-y-5 print:hidden" data-testid="p-deck">
        {/* Pick a role */}
        <div className="grid grid-cols-4 lg:grid-cols-1 border border-ink bg-card self-start divide-x lg:divide-x-0 lg:divide-y divide-ink">
          {JOBS.map((j, i) => {
            const on = i === at;
            return (
              <button
                key={j.tab}
                type="button"
                onClick={() => show(i, i > at ? -1 : 1)}
                aria-pressed={on}
                className={`group relative px-1.5 lg:px-4 py-2.5 lg:py-3.5 text-center lg:text-left cursor-pointer transition-colors duration-200 ${on ? "text-paper" : "text-ink hover:text-azure"}`}
              >
                {on && <motion.span layoutId="role-marker" transition={SPRING} className="absolute inset-0 bg-azure" />}
                <span className="relative block transition-transform duration-200 lg:group-hover:translate-x-1">
                  <span className="block font-heading font-bold text-[13px] sm:text-base lg:text-lg leading-tight">{j.tab}</span>
                  <span className="max-lg:hidden block font-sans-np text-[13px] mt-0.5">{calm(j.period)}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div>
          {/* The pile: every card shares one cell, so the tallest sets the height */}
          <div className="grid px-1 sm:px-2 pb-9 lg:pb-11" aria-live="polite">
            {JOBS.map((j, i) => {
              const live = i === at;
              return (
                <motion.article
                  key={j.tab}
                  inert={!live}
                  initial={false}
                  animate={pose(i)}
                  transition={move(i)}
                  drag={live && !still ? "x" : false}
                  dragSnapToOrigin
                  dragElastic={0.7}
                  dragConstraints={{ left: 0, right: 0 }}
                  whileDrag={{ scale: 1.02, cursor: "grabbing" }}
                  onDragEnd={onDragEnd}
                  className={`[grid-area:1/1] bg-card border border-ink shadow-[0_2px_10px_rgba(18,18,18,0.12)] ${live ? "cursor-grab" : ""}`}
                >
                  <Front job={j} live={live && dealt} />
                </motion.article>
              );
            })}
          </div>
          <div className="flex items-center justify-end gap-2 sm:px-2">
            <p className="mr-auto font-sans-np text-[13px] text-ink-soft">Drag the card, or pick a role</p>
            <button type="button" aria-label="Previous role" onClick={() => show(at - 1, 1)} className={arrow}><ArrowLeft size={18} /></button>
            <button type="button" aria-label="Next role" onClick={() => show(at + 1, -1)} className={arrow}><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* On paper there is nothing to flick through, so print the full text */}
      <div className="hidden print:block">
        {EXPERIENCES.map((x) => (
          <div key={x.role + x.org} className="mb-4">
            <h3 className="font-heading font-bold text-xl">{x.role}, {x.org}</h3>
            <p className="font-sans-np text-[13px]">{calm(x.period)} · {calm(x.location)}</p>
            <Text>{x.summary}</Text>
          </div>
        ))}
      </div>
    </Section>
  );
}
