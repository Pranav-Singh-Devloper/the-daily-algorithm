import { useEffect } from "react";
import { Link } from "react-router-dom";
import Home from "@/pages/Home";
import { PreviewContext } from "@/utils/preview";

// The home page with redesign changes switched on. Unlinked and kept out of search.
export default function Preview() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    document.documentElement.classList.add("preview");
    const title = document.title;
    document.title = "Preview: Pranav Singh";
    return () => {
      robots.remove();
      document.documentElement.classList.remove("preview");
      document.title = title;
    };
  }, []);

  return (
    <PreviewContext.Provider value={true}>
      <Home />
      <Link
        to="/"
        target="_blank"
        data-testid="preview-tag"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 bg-ink text-paper font-kicker font-bold uppercase tracking-[0.14em] text-[10px] px-1 py-3 [writing-mode:vertical-rl] print:hidden"
      >
        Preview · see current site
      </Link>
    </PreviewContext.Provider>
  );
}
