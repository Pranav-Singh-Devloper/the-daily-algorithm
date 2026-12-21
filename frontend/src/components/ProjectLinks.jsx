// Source / live / film links for a project, styled as newspaper "see also" tabs.
export default function ProjectLinks({ links = {}, className = "", testid }) {
  const items = [
    links.github && ["Source", links.github],
    links.demo && ["Live demo", links.demo],
    links.video && ["Watch the film", links.video],
    links.extra && [links.extra.label, links.extra.href],
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} data-testid={testid}>
      {items.map(([label, href]) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="font-kicker font-bold uppercase tracking-[0.18em] text-[10px] border border-ink px-2.5 py-1 hover:bg-azure hover:text-paper hover:border-azure transition-colors"
        >
          {label} ↗
        </a>
      ))}
    </div>
  );
}
