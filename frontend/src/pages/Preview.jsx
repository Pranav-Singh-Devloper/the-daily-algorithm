import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import PaperPlaneLayer from "@/components/PaperPlaneLayer";
import { isPreviewPath } from "@/utils/preview";
import PreviewHome from "@/preview/Home";
import PreviewCase from "@/preview/Case";
import PreviewGames from "@/preview/Games";
import { Footer, Header, TabBar } from "@/preview/Shell";

// The plane waits in the free space of the first screen: between the name and the photo, or
// on phones beside the profile links. [x as a fraction of the width, y in px]
const planeOpening = (w) => {
  if (w >= 640) {
    return [
      [0.36, 300], [0.44, 312], [0.52, 345], [0.6, 405], [0.645, 490], [0.655, 600],
      [0.62, 700], [0.55, 780], [0.47, 860], [0.42, 960], [0.4, 1080], [0.39, 1180],
    ];
  }
  const links = document.getElementById("hero-links")?.getBoundingClientRect();
  const y = links ? links.top + links.height / 2 + window.scrollY : 550;
  return [
    [0.44, y - 2], [0.62, y - 1], [0.8, y], [0.88, y + 60], [0.78, y + 160],
    [0.5, y + 260], [0.3, y + 380], [0.34, y + 520],
  ];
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
