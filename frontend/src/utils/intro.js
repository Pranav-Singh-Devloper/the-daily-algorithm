import { useEffect, useState } from "react";

/* Intro gate: the opening plays once per browser session (add ?intro to the URL to
   replay it). Components that should enter *after* the sheet lifts (the hero) wait on
   useIntroReady(). */

const KEY = "introSeen";

const reduced =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let seen = false;
try {
  seen = sessionStorage.getItem(KEY) === "1";
  if (window.location.hash || window.location.pathname !== "/") seen = true; // deep links skip it
  if (new URLSearchParams(window.location.search).has("intro")) seen = false;
} catch (e) {
  /* storage blocked: play it */
}

let ready = reduced || seen;
const subs = new Set();

export const introPending = () => !ready;

export function markIntroReady() {
  if (ready) return;
  ready = true;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch (e) {
    /* ignore */
  }
  subs.forEach((fn) => fn(true));
}

export function useIntroReady() {
  const [r, setR] = useState(ready);
  useEffect(() => {
    if (ready) {
      setR(true);
      return undefined;
    }
    subs.add(setR);
    return () => subs.delete(setR);
  }, []);
  return r;
}
