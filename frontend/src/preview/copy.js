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

// Experience cards, in the order of EXPERIENCES: the same facts, cut down to what fits a card.
export const ROLES = [
  {
    tab: "Slay Health",
    stat: "19",
    statLabel: "agents in one diagnostic system",
    points: [
      "Architected it in LangGraph, with agents working in parallel",
      "Built hybrid RAG and validated PDF/OCR extraction to cut hallucinations",
      "Shipped a WhatsApp voice chatbot with ~300ms time-to-first-token",
    ],
    tools: "LangGraph · BGE + BM25 · Pydantic v2 · Claude, Gemini, Llama, Groq · 4-bit VLMs",
  },
  {
    tab: "Open source",
    stat: "7",
    statLabel: "pull requests merged",
    points: [
      "UTF-8 fix in the crewAI CLI (★62k)",
      "Websocket and stderr fixes across JdeRobot's robotics tools",
      "REST validation and pagination fixes in Apicurio Registry",
    ],
    tools: "Five more in review, including Flagsmith (★10.6k)",
  },
  {
    tab: "MA Studio",
    stat: "70B",
    statLabel: "model paired with BM25 search",
    points: [
      "Designed lexical-semantic retrieval on MongoDB Atlas Search",
      "Wrote async FastAPI services that stay non-blocking under load",
      "Migrated database schemas and secured sessions with JWT",
    ],
    tools: "OpenRouter · Together AI · FastAPI · Supabase Auth · Railway · Vercel",
  },
  {
    tab: "GDG",
    stat: "2",
    statLabel: "hackathons run end to end",
    points: [
      "NST Hackathon at Neutron: inter-college, ₹70,000+ prize pool",
      "Ideaverse: an innovation sprint for our college",
      "Coordinated sponsors, mentors, faculty and on-ground operations",
    ],
    tools: "Operations · Communications · Logistics",
  },
];
