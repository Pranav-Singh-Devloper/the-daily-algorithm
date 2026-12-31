import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import PaperPlaneLayer, { OPENING } from "@/components/PaperPlaneLayer";
import { isPreviewPath } from "@/utils/preview";
import PreviewHome from "@/preview/Home";
import PreviewCase from "@/preview/Case";
import PreviewGames from "@/preview/Games";
import { Footer, Header, TabBar } from "@/preview/Shell";

// The main page's flight path. Only the take-off differs: it is lifted clear of the solid nav
// bar, and on phones it waits in the header beside the date instead of on the text.
const planeOpening = (w) => {
  const header = document.querySelector("header")?.getBoundingClientRect();
  const nav = header ? header.bottom + window.scrollY : 170;
  let start = [[0.09, nav - 66], [0.15, nav - 60], [0.235, nav - 26]];
  if (w < 1024) start = [[0.06, nav - 56], [0.2, nav - 55], [0.38, nav - 52], [0.42, nav + 40]];
  if (w < 768) start = [[0.24, 53], [0.45, 53], [0.72, 54], [0.8, 130]];
  return [...start, ...OPENING.slice(3)];
};

// The redesign, at a private address: unlinked and kept out of search. It has its own
// sections in src/preview, so nothing changed here can reach the public page.
export default function Preview() {
  const { pathname } = useLocation();
  const home = isPreviewPath(pathname);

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
    <div className="relative min-h-screen overflow-x-clip bg-paper text-ink" id="top">
      <div className="paper-texture" aria-hidden="true" />
      {home && <PaperPlaneLayer getOpening={planeOpening} />}
      <Header key={`h-${home}`} home={home} />
      <Routes>
        <Route index element={<PreviewHome />} />
        <Route path="projects/:slug" element={<PreviewCase />} />
        <Route path="games" element={<PreviewGames />} />
        <Route path="*" element={<PreviewHome />} />
      </Routes>
      <Footer home={home} />
      <TabBar key={`t-${home}`} home={home} games={/\/games\/?$/.test(pathname)} />
      <Toaster position="bottom-center" mobileOffset={{ bottom: 76 }} />
      <Link
        to="/"
        target="_blank"
        data-testid="preview-tag"
        className="absolute right-4 top-9 md:fixed md:right-0 md:top-1/2 md:-translate-y-1/2 z-50 bg-ink text-paper font-sans-np font-medium text-[11px] px-2 py-1 md:px-1 md:py-3 md:[writing-mode:vertical-rl] print:hidden"
      >
        Preview<span className="max-md:hidden"> · see current site</span>
      </Link>
    </div>
  );
}
