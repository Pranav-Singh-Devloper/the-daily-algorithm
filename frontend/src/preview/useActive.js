import { useEffect, useState } from "react";

// The last section whose top has passed the middle of the screen, so there is always
// exactly one right answer, also over bands that aren't in the nav.
export default function useActive(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      const passed = ids.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= mid;
      });
      setActive(passed.pop() || ids[0]);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);
  return active;
}
