import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import PeacockFeather from "@/components/krishna/PeacockFeather";
import { playBansuri } from "@/utils/bansuri";

// Easter egg: type "krishna" anywhere, or tap the invocation line.
// Peacock feathers drift down the page while the bansuri plays.
const WORD = "krishna";
export const FEATHER_EVENT = "krishna";
export const callKrishna = () => window.dispatchEvent(new Event(FEATHER_EVENT));

const makeFeathers = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${Date.now()}-${i}`,
    left: Math.random() * 96,
    size: 22 + Math.random() * 26,
    delay: Math.random() * 1.6,
    dur: 5.5 + Math.random() * 3,
    sway: 30 + Math.random() * 60,
    spin: (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 40),
  }));

export default function FeatherShower() {
  const [feathers, setFeathers] = useState([]);
  const buf = useRef("");
  const reduce = useReducedMotion();

  useEffect(() => {
    let clear;
    const fire = () => {
      playBansuri();
      setFeathers(makeFeathers(reduce ? 4 : 12));
      toast("जय श्री कृष्ण 🙏", { description: "You found the flute. The desk wishes you well." });
      clearTimeout(clear);
      clear = setTimeout(() => setFeathers([]), 10000);
    };
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.target?.isContentEditable) return;
      if (e.key.length !== 1) return;
      buf.current = (buf.current + e.key.toLowerCase()).slice(-12);
      if (buf.current.endsWith(WORD)) {
        buf.current = "";
        fire();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(FEATHER_EVENT, fire);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(FEATHER_EVENT, fire);
      clearTimeout(clear);
    };
  }, [reduce]);

  if (!feathers.length) return null;
  return (
    <div className="fixed inset-0 z-[60] pointer-events-none overflow-hidden" aria-hidden="true">
      {feathers.map((f) => (
        <motion.div
          key={f.id}
          className="absolute top-0"
          style={{ left: `${f.left}vw`, width: f.size }}
          initial={{ y: "-30vh", x: 0, rotate: f.spin, opacity: 0 }}
          animate={
            reduce
              ? { y: "20vh", opacity: [0, 1, 0] }
              : {
                  y: "115vh",
                  x: [0, f.sway, -f.sway * 0.6, f.sway * 0.4, 0],
                  rotate: [f.spin, -f.spin * 0.5, f.spin * 0.7, -f.spin * 0.3],
                  opacity: [0, 1, 1, 1, 0],
                }
          }
          transition={{ duration: f.dur, delay: f.delay, ease: "linear" }}
        >
          <PeacockFeather className="w-full h-auto text-ink" />
        </motion.div>
      ))}
    </div>
  );
}
