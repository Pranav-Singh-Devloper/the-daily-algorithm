// Copy that only the redesign uses. Everything else comes from data/content.js.
// When the redesign ships, fold this into content.js.
import { ACHIEVEMENTS } from "@/data/content";

// name: top line in the nav bar. label: the line under it, and the phone tab.
export const SECTIONS = [
  { id: "about", name: "Front Page", label: "Home", tab: true },
  { id: "experience", name: "Dispatches", label: "Experience", tab: true },
  { id: "projects", name: "Features", label: "Projects", tab: true },
  { id: "open-source", name: "The Wire", label: "Open source" },
  { id: "skills", name: "Almanac", label: "Skills" },
  { id: "achievements", name: "Honours", label: "Achievements" },
  { id: "games", name: "Games", label: "Play", tab: true },
  { id: "contact", name: "Letters", label: "Contact", tab: true },
];

const TITLES = [
  "1st of 150 teams, AI Studio",
  "5× hackathon winner, including DECODE 2025",
  "Finalist, Mumbai Hacks 2025",
  "Presented to the Hon'ble Prime Minister",
  "Pitched at FITT, IIT Delhi and Indian Angel Network",
  "Top 7 finalist, Smart India Hackathon 2024",
];
export const HONOURS = ACHIEVEMENTS.map(([, detail], i) => [TITLES[i], detail]);

export const GAME_LINES = {
  "paper-plane-post": "Fly a paper plane through the gaps.",
  "lost-and-found": "Lead the lost calves home before sunset.",
  "matki-phod": "Stack a human pyramid and break the pot.",
};

// "MAY 2026 — JULY 2026" → "May 2026 – July 2026"
export const calm = (s) =>
  s.toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase()).replace(/—/g, "–");
