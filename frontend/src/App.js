import { useEffect, Component } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Lenis from "lenis";
import "@/App.css";
import Home from "@/pages/Home";
import CaseStudy from "@/pages/CaseStudy";
import Games from "@/pages/Games";
import PaperPlanePost from "@/pages/games/PaperPlanePost";
import LostAndFound from "@/pages/games/LostAndFound";
import MatkiPhod from "@/pages/games/MatkiPhod";
import PenCursor from "@/components/PenCursor";
import Preview from "@/pages/Preview";
import { PREVIEW_PATH } from "@/utils/preview";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { err: false };
  }
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? (
      <div style={{ padding: 48, fontFamily: "Georgia, serif" }}>
        This edition failed to print. Please refresh the page.
      </div>
    ) : (
      this.props.children
    );
  }
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    if (!hash) return undefined;
    // e.g. /#letters from the game: land on that section once the page has laid out
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (!el) return;
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -12 });
      else el.scrollIntoView({ behavior: "smooth" });
    }, 350);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <PenCursor />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<CaseStudy />} />
          <Route path="/games" element={<Games />} />
          <Route path="/games/paper-plane-post" element={<PaperPlanePost />} />
          <Route path="/games/lost-and-found" element={<LostAndFound />} />
          <Route path="/games/matki-phod" element={<MatkiPhod />} />
          <Route path="/play" element={<Navigate to="/games/paper-plane-post" replace />} />
          {PREVIEW_PATH && <Route path={`${PREVIEW_PATH}/*`} element={<Preview />} />}
          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
