import { Link, Navigate, useParams } from "react-router-dom";
import { PROJECTS, slugOf } from "@/data/content";
import { PREVIEW_PATH } from "@/utils/preview";
import { Links, Text, caseUrl, secondary, small, textLink } from "./ui";

const H = ({ children }) => <h2 className="font-heading font-bold text-2xl mt-10 mb-3">{children}</h2>;

const Figure = ([src, caption]) => (
  <figure key={src}>
    <img src={src} alt={caption} loading="lazy" className="w-full h-auto border border-ink" />
    <figcaption className={`${small} leading-snug mt-2`}>{caption}</figcaption>
  </figure>
);

export default function PreviewCase() {
  const { slug } = useParams();
  const index = PROJECTS.findIndex((p) => slugOf(p.title) === slug);
  if (index < 0) return <Navigate to={PREVIEW_PATH} replace />;
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const [name, sub] = p.title.split(": ");
  const { problem, approach = [], results = [] } = p.caseStudy || {};
  const [first, ...rest] = p.gallery || [];
  return (
    <main className="relative z-10 px-4 sm:px-8 py-8 sm:py-12" data-testid="p-case">
      <div className="max-w-4xl mx-auto">
        <Link to={`${PREVIEW_PATH}#projects`} className={textLink}>All projects</Link>
        <h1 className="font-heading font-black tracking-tight leading-[1.05] text-5xl sm:text-7xl mt-5">{name}</h1>
        <p className="font-body italic text-xl sm:text-2xl text-ink-soft mt-2">{sub}</p>
        <p className="font-sans-np font-semibold text-sm text-azure mt-4">{p.metrics}</p>
        <p className={`${small} mt-1`}>{p.tags.join(" · ")}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4"><Links links={p.links} /></div>
        {first && <div className="mt-8">{Figure(first)}</div>}
        <Text className="dropcap text-lg sm:text-xl mt-8">{p.summary}</Text>
        {problem && (<><H>The problem</H><Text className="text-[17px]">{problem}</Text></>)}
        {approach.length > 0 && (
          <>
            <H>How it works</H>
            <ol className="list-decimal pl-5 space-y-3 font-body text-[17px] leading-relaxed">{approach.map((a) => <li key={a}>{a}</li>)}</ol>
          </>
        )}
        {results.length > 0 && (
          <>
            <H>Results</H>
            <ul className="list-disc pl-5 space-y-3 font-body text-[17px] leading-relaxed">{results.map((r) => <li key={r}>{r}</li>)}</ul>
          </>
        )}
        {rest.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10">{rest.map(Figure)}</div>}
        <div className="flex flex-wrap gap-3 border-t-4 border-double border-ink mt-12 pt-6">
          <Link to={caseUrl(next)} className={secondary}>Next project: {next.title.split(":")[0]}</Link>
        </div>
      </div>
    </main>
  );
}
