import { PREVIEW_PATH } from "@/utils/preview";
import { slugOf } from "@/data/content";
import { Reveal } from "@/components/Reveal";

export const primary =
  "inline-flex items-center justify-center gap-2 bg-azure text-paper border border-azure px-5 py-2.5 font-sans-np font-semibold text-sm hover:bg-ink hover:border-ink transition-colors";
export const secondary =
  "inline-flex items-center justify-center gap-2 border border-ink px-5 py-2.5 font-sans-np font-semibold text-sm hover:bg-ink hover:text-paper transition-colors";
export const textLink =
  "font-sans-np font-medium text-sm text-ink underline decoration-rule-light underline-offset-4 hover:text-azure transition-colors";
export const small = "font-sans-np text-[13px] text-ink-soft";

export const caseUrl = (p) => `${PREVIEW_PATH}/projects/${slugOf(p.title)}`;

export const goTo = (id) => (e) => {
  const el = document.getElementById(id);
  if (!el) return; // on another page: let the link navigate
  e.preventDefault();
  const offset = window.innerWidth >= 768 ? -56 : -8;
  if (window.__lenis) window.__lenis.scrollTo(id === "about" ? 0 : el, { offset: id === "about" ? 0 : offset });
  else el.scrollIntoView({ behavior: "smooth" });
};

// a solid shadow, like a second sheet behind the box
export const lift = "transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0_var(--azure)]";

export const Section = ({ id, kicker, title, children }) => (
  <section id={id} className="relative z-10 px-4 sm:px-8 py-10 sm:py-14" data-testid={`p-${id}`}>
    <div className="max-w-6xl mx-auto">
      <Reveal className="mb-6 sm:mb-8">
        <p className="font-sans-np font-semibold text-[13px] text-azure">{kicker}</p>
        <h2 className="font-heading font-black text-3xl sm:text-5xl leading-tight tracking-tight pb-3 mt-1">{title}</h2>
        <div className="border-t-2 border-b border-ink h-[5px]" aria-hidden="true" />
      </Reveal>
      {children}
    </div>
  </section>
);

// Body copy with its ##key phrase## in bold
export const Text = ({ children, className = "" }) => (
  <p className={`font-body leading-relaxed ${className}`}>
    {String(children).split("##").map((s, i) => (i % 2 ? <strong key={i} className="font-semibold">{s}</strong> : s))}
  </p>
);

export const Links = ({ links = {} }) =>
  [
    ["Source", links.github],
    ["Live demo", links.demo],
    ["Video", links.video],
    links.extra && [links.extra.label, links.extra.href],
  ]
    .filter((l) => l && l[1])
    .map(([label, href]) => (
      <a key={label} href={href} target="_blank" rel="noreferrer" className={textLink}>
        {label}
      </a>
    ));
