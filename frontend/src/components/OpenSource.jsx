import { useState } from "react";
import { OPEN_SOURCE, PERSON } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/Reveal";

// Wire-service style list of upstream pull requests.
export default function OpenSource() {
  const merged = OPEN_SOURCE.prs.filter((p) => p[3] === "merged");
  const review = OPEN_SOURCE.prs.filter((p) => p[3] !== "merged");
  const [all, setAll] = useState(false);
  const PHONE = 3; // rows per list on phones until "Show all"
  const hideOnPhone = (i) => (!all && i >= PHONE ? "max-sm:hidden" : "");

  const Row = ([repo, stars, title, status, url], i) => (
    <li key={url} className={hideOnPhone(i)}>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        data-testid={`pr-${status}-${i}`}
        className="group grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 py-2.5 px-2 -mx-2 hover:bg-paper2 transition-colors"
      >
        <span
          className={`font-mono-np text-[9px] uppercase tracking-widest self-start mt-0.5 px-1.5 py-0.5 border text-center ${
            status === "merged" ? "bg-azure text-paper border-azure" : "border-ink text-ink-soft"
          }`}
        >
          {status === "merged" ? "Merged" : "In review"}
        </span>
        <span className="font-mono-np text-[10px] sm:text-[11px] uppercase tracking-wide text-ink-soft pt-0.5">
          {repo} <span className="text-azure">{stars}</span>
        </span>
        <span className="col-span-2 font-body text-[15px] leading-snug group-hover:text-azure transition-colors">
          {title} <span className="opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
        </span>
      </a>
    </li>
  );

  return (
    <section id="wire" className="relative z-10 px-4 sm:px-8 py-9 sm:py-20" data-testid="open-source-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="From the Wire — Upstream Contributions" title="Fixes Filed Upstream" />
        <Reveal>
          <div className="border-2 border-ink bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-ink text-paper px-4 py-2">
              <span className="font-mono-np uppercase tracking-[0.25em] text-[10px]">
                ▪ Wire service · {OPEN_SOURCE.summary}
              </span>
              <a
                href={`${PERSON.github}?tab=overview`}
                target="_blank"
                rel="noreferrer"
                className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] hover:underline underline-offset-4"
              >
                Full record on GitHub ↗
              </a>
            </div>
            <p className="font-body italic text-[14px] text-ink-soft px-4 sm:px-6 pt-4 leading-relaxed max-sm:hidden">
              Method: read the source until the bug makes sense, file the issue with a reproduction,
              send a small, focused fix with tests, and let the maintainers decide.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x divide-ink">
              <div className="p-4 sm:px-6 sm:pb-6">
                <p className="font-kicker font-bold uppercase tracking-[0.22em] text-[10px] text-azure mb-1">
                  Merged · {merged.length}
                </p>
                <ul className="divide-y divide-rule-light">{merged.map(Row)}</ul>
              </div>
              <div className={`p-4 sm:px-6 sm:pb-6 border-t lg:border-t-0 border-ink ${all ? "" : "max-sm:hidden"}`}>
                <p className="font-kicker font-bold uppercase tracking-[0.22em] text-[10px] text-ink-soft mb-1">
                  In review · {review.length}
                </p>
                <ul className="divide-y divide-rule-light">{review.map((r, i) => Row(r, i + PHONE))}</ul>
              </div>
            </div>
            {!all && merged.length + review.length > PHONE && (
              <button
                type="button"
                onClick={() => setAll(true)}
                className="sm:hidden w-full border-t-2 border-ink py-3 font-kicker font-bold uppercase tracking-[0.2em] text-[10px] text-azure cursor-pointer hover:bg-paper2"
              >
                Show all {merged.length + review.length} pull requests · {review.length} in review ↓
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
