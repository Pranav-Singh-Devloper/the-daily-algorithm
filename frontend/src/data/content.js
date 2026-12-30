// Single source of copy. Sources: résumé (Dec 2026), github.com/Pranav-Singh-Devloper,
// linkedin.com/in/pranav-singh-developer. `##phrase##` renders as an azure highlight.

export const PERSON = {
  name: "Pranav Singh",
  shortName: "P. Singh",
  role: "AI/ML Engineer · Open-Source Contributor",
  school: "Newton School of Technology, Rishihood University — B.Tech CS & AI, Class of 2028",
  email: "pranav.singh2024@nst.rishihood.edu.in",
  phone: "+91 7063992027",
  tagline: "Building AI systems that move beyond the demo.",
  summary:
    "AI/ML engineer working on multi-agent systems, retrieval and agent memory, who fixes bugs upstream in crewAI, JdeRobot and Apicurio.",
  status: "Open to AI/ML internships",
  location: "Delhi NCR, India",
  github: "https://github.com/Pranav-Singh-Devloper",
  linkedin: "https://www.linkedin.com/in/pranav-singh-developer/",
  huggingface: "https://huggingface.co/pranav-singh-developer-1",
  kaggle: "https://www.kaggle.com/pranavsinghdeveloper",
  leetcode: "https://leetcode.com/u/hawkeye_1/",
  codeforces: "https://codeforces.com/profile/hawkeye_1",
  codechef: "https://www.codechef.com/users/hawkeye_1",
  instagram: "https://www.instagram.com/pranav_singh_0924/",
  resumePdf: "/Pranav_Singh_Resume.pdf",
  portrait: "/images/portrait.webp",
};

export const EDUCATION = [
  ["B.Tech — Computer Science & AI", "Newton School of Technology, Rishihood University", "2024–2028 · CGPA 7.05/10.0"],
  ["Class XII (Intermediate)", "Heera Lal Public School, Delhi", "2023–2024 · 72.2%"],
  ["Class X (Matriculation)", "Navy Children School, Port Blair", "2021–2022 · 89.0%"],
];

export const HIGHLIGHTS = [
  { value: "19", label: "agents in one diagnostic AI system, architected in LangGraph at Slay Health" },
  { value: "7", label: "pull requests merged into crewAI, JdeRobot and Apicurio Registry" },
  { value: "1st", label: "of 150 teams picked for AI Studio (NVIDIA RTX PRO 4000 Blackwell)" },
  { value: "5×", label: "hackathon winner, including DECODE 2025; Mumbai Hacks 2025 finalist" },
];

export const TICKER_ITEMS = [
  "EXTRA! EXTRA! READ ALL ABOUT IT",
  "AI/ML ENGINEER SEEKS INTERNSHIP IN AGENTS, RAG & DEEP LEARNING",
  "PATCH MERGED INTO crewAI (★62K)",
  "RANKED 1ST OF 150 TEAMS AT AI STUDIO",
  "ENGRAM: BITEMPORAL MEMORY FOR AI AGENTS — 99% RECALL@8",
  "19-AGENT DIAGNOSTIC SYSTEM SHIPPED AT SLAY HEALTH",
  "FLAGLENS LANDS ON OPEN VSX",
  "5× HACKATHON WINNER · MUMBAI HACKS 2025 FINALIST",
];

export const NAV_LINKS = [
  { id: "front-page", label: "Front Page", sub: "Home", tab: "Front Page" },
  { id: "dispatches", label: "Dispatches", sub: "Experience", tab: "Experience" },
  { id: "features", label: "Features", sub: "Projects", tab: "Projects" },
  { id: "wire", label: "The Wire", sub: "Open Source" },
  { id: "almanac", label: "Almanac", sub: "Skills" },
  { id: "honours", label: "Honours", sub: "Achievements", tab: "Honours" },
  { id: "letters", label: "Letters", sub: "Contact", tab: "Contact" },
];

export const AT_A_GLANCE = [
  ["FIELD", "Multi-agent systems · RAG · Agent memory · Deep learning"],
  ["DEGREE", "B.Tech CS & AI, Newton School of Technology, 2024–2028"],
  ["PROOF OF WORK", "19-agent diagnostic system · 7 upstream merges · Engram · FlagLens"],
  ["STATUS", "OPEN TO AI/ML & GENAI INTERNSHIPS"],
];

export const EXPERIENCES = [
  {
    role: "AI Engineering Intern",
    org: "Slay Health",
    period: "MAY 2026 — JULY 2026",
    location: "DELHI · ON-SITE",
    summary:
      "Architected a ##hierarchical 19-agent diagnostic system## in LangGraph with parallel fan-out/fan-in and custom reducers. Built hybrid dense-sparse RAG (BGE + BM25, Reciprocal Rank Fusion, gating) to cut hallucinations; productionised PDF/OCR extraction with Pydantic v2-validated JSON; routed work across Claude, Gemini, Llama and Groq by latency and cost; ran 4-bit VLMs in-house; and shipped a WhatsApp chatbot with Whisper/Sarvam voice input at ##~300ms time-to-first-token##.",
  },
  {
    role: "Open-Source Contributor",
    org: "crewAI · JdeRobot · Apicurio Registry · Flagsmith",
    period: "NOV 2026 — PRESENT",
    location: "REMOTE",
    summary:
      "Reproduce the bug, file the issue, send a small focused fix. ##7 pull requests merged## upstream: a UTF-8 fix in the crewAI CLI (★62k), websocket and stderr fixes across JdeRobot's RoboticsAcademy and RoboticsApplicationManager, and REST validation and pagination fixes in Apicurio Registry. Five more are in review, including Flagsmith (★10.6k).",
  },
  {
    role: "AI/ML Development Intern",
    org: "The MA Studio",
    period: "MAY 2025 — JULY 2025",
    location: "REMOTE",
    summary:
      "Chose foundation models on OpenRouter and Together AI and designed ##lexical-semantic retrieval## on MongoDB Atlas Search (BM25 with a 70B model). Wrote async FastAPI services that stay non-blocking under load, deployed on Railway and Vercel; migrated database schemas and secured sessions with Supabase Auth and JWT; prototyped Streamlit and Vite/Tailwind test consoles. Started as a UI/UX developer intern, improving SEO and front-end performance.",
  },
  {
    role: "Secretary",
    org: "Google Developer Group, Rishihood University",
    period: "JAN 2025 — JAN 2026",
    location: "SONIPAT · ON-SITE",
    summary:
      "Ran operations, communications and logistics for the campus developer community. Managed two hackathons end to end: Ideaverse, an intra-college innovation sprint, and the ##NST Hackathon## at the Neutron tech fest, an inter-college event with a ₹70,000+ prize pool. Coordinated sponsors, mentors and faculty, and handled registrations and on-ground operations.",
  },
];

// slug = first word of the title, lowercased (/projects/engram)
export const PROJECTS = [
  {
    title: "Engram: Bitemporal Memory Engine for AI Agents",
    category: "FEATURE ARTICLE · AGENT MEMORY",
    date: "OCTOBER 2026",
    summary:
      "A TypeScript memory engine for LLM assistants on Postgres, served as a ##6-tool MCP server## over stdio and HTTP. Every fact is an immutable bitemporal version (valid time and record time), so contradictions resolve in one transaction. Recall fuses HNSW vectors, full-text and entity-graph search through Reciprocal Rank Fusion, with nightly decay and consolidation. Benchmarked against top-k, full-context and LongMemEval-S baselines: ##99% recall@8##.",
    image: "/images/projects/engram-card.jpg",
    tags: ["TypeScript", "Postgres + pgvector", "MCP", "RRF", "LLM-as-judge"],
    metrics: "99% Recall@8 · κ = 1.00 · 640 Tests · 6 MCP Tools",
    featured: true,
    links: {
      github: "https://github.com/Pranav-Singh-Devloper/Engram",
      demo: "https://engram-lime.vercel.app",
      video: "https://huggingface.co/datasets/pranav-singh-developer-1/engram-media/resolve/main/engram-film-1080p.mp4",
      extra: { label: "Architecture explorer", href: "https://engram-lime.vercel.app/architecture" },
    },
    gallery: [
      ["/images/projects/engram-hero.gif", "The hosted demo: a move to Berlin, a correction from Initech to Acme, then the entity timeline on both time axes."],
      ["/images/projects/engram-film-poster.jpg", "From the 4-minute film: the write path, from chat turn to versioned facts."],
    ],
    caseStudy: {
      problem:
        "Chat assistants forget everything between sessions. The usual fix, retrieving old messages by similarity, cannot tell which of two contradicting messages is current.",
      approach: [
        "Episodes are stored as they arrive; facts are extracted into rows with two time axes: valid time (when it was true) and record time (when Engram believed it).",
        "A change never overwrites a row. It closes the old belief and writes the new one in one transaction, so “where do I live?”, “where did I live in March?” and “what did you think in May?” are three exact queries.",
        "Recall fuses pgvector HNSW, Postgres full-text and entity-graph hops with Reciprocal Rank Fusion, and keeps a per-candidate trace.",
        "Ebbinghaus-style decay archives facts nobody uses; a nightly job consolidates episodes into long-term facts. A local-first mode runs on Ollama.",
      ],
      results: [
        "99% recall@8; LLM-as-judge agrees with blind human labels at Cohen's κ = 1.00.",
        "640 tests, 15 temporal-conflict invariants enforced on every commit, 22 architecture decision records.",
        "Published loss included: plain RAG beats it on LongMemEval-S (52% vs 45%). Benchmarks you can't lose aren't benchmarks.",
      ],
    },
  },
  {
    title: "Nexus: AI Market Research to LinkedIn",
    category: "INVESTIGATIVE DISPATCH · AGENTIC SAAS",
    date: "NOVEMBER 2025",
    summary:
      "A full-stack SaaS on React 19, Express and Prisma that turns a market question into a cited report, then into a LinkedIn post. A graph-based ##ReAct agent on gpt-oss-120b## browses the live web through Tavily until the report cites its sources.",
    image: "/images/projects/nexus-card.jpg",
    tags: ["React 19", "Express + Prisma", "LangGraph", "pgvector", "Groq"],
    metrics: "ReAct Agent · Hybrid Search · Scheduled Publishing",
    links: {
      github: "https://github.com/Pranav-Singh-Devloper/nexus-project",
      demo: "https://nexus-ai-swarm.vercel.app",
    },
    gallery: [
      ["/images/projects/nexus-research.jpg", "The research dashboard: a cited market report with tables and sources."],
      ["/images/projects/nexus-compose.jpg", "The composer with a live LinkedIn-style preview."],
      ["/images/projects/nexus-posts.jpg", "Posts library: drafts, scheduled, published and failed."],
    ],
    caseStudy: {
      problem:
        "Founders and analysts spend hours pulling scattered web data into a report, then more time turning it into something worth posting.",
      approach: [
        "A LangGraph agent (reason → search → reason) on openai/gpt-oss-120b via Groq plans, searches with Tavily and loops until it can answer.",
        "Reports are searchable by meaning: FastEmbed bge-small (384-d) vectors in pgvector, blended with keyword matching, behind a SHA-256-keyed 7-day cache.",
        "One click turns a report into a post with a generated image; a per-minute background worker publishes scheduled posts.",
        "Google sign-in or email and password, LinkedIn and X providers behind one interface, rate limits on the API.",
      ],
      results: [
        "Research, drafting, scheduling and publishing in one app, live on Vercel with the AI engine on Railway.",
      ],
    },
  },
  {
    title: "Traffic Oracle: Graph Attention for Freeway Forecasting",
    category: "SPECIAL REPORT · GRAPH DEEP LEARNING",
    date: "OCTOBER 2026",
    summary:
      "Spatio-temporal ##graph attention (STGAT)## forecasting freeway speeds 5–60 minutes ahead across 207 Los Angeles sensors. A team of five; I own the deep-learning core: the GAT layer, STGAT, the GRU baseline and the trainer.",
    image: "/images/projects/traffic-oracle-card.svg",
    tags: ["PyTorch", "GAT", "METR-LA", "Streamlit"],
    metrics: "Best 60-min MAPE of 12 Models (10.97%) · −32% vs Persistence",
    links: {
      github: "https://github.com/Pranav-Singh-Devloper/traffic-oracle",
      demo: "https://traffic-oracle.streamlit.app/",
    },
    gallery: [["/images/projects/traffic-oracle-error.png", "Test error by forecast horizon for every model."]],
    caseStudy: {
      problem:
        "Does knowing what the neighbouring sensors see make a freeway speed forecast better, and by how much, as the horizon grows?",
      approach: [
        "Graph attention over the METR-LA sensor graph, compared with segment-level ML (XGBoost, Random Forest) and a no-graph GRU.",
        "Rebuilds from raw data with make data, which verifies downloads and writes a manifest; deep models run on 3 seeds.",
        "A Streamlit test bench with an Outage Lab that silences sensors and re-runs the saved networks live.",
      ],
      results: ["Lowest 60-minute MAPE of all 12 models (10.97%), 32% lower error than persistence."],
    },
  },
  {
    title: "The Tokenizer: BPE and WordPiece from Scratch",
    category: "EXPLAINER · NLP FUNDAMENTALS",
    date: "OCTOBER 2026",
    summary:
      "Word-level, BPE, byte-level BPE and WordPiece tokenizers written from scratch in pure Python with zero dependencies, plus a browser visualiser that runs the real algorithms step by step. ##Token-for-token identical to GPT-2## on 338,025 tokens of Shakespeare.",
    image: "/images/projects/tokenizer-card.jpg",
    tags: ["Python", "JavaScript", "BPE", "WordPiece"],
    metrics: "GPT-2 Parity · 48 Python + 9 JS Tests",
    links: {
      github: "https://github.com/Pranav-Singh-Devloper/The_Tokenizer",
      demo: "https://the-tokenizer.vercel.app",
      video: "https://huggingface.co/datasets/pranav-singh-developer-1/the-tokenizer-video/resolve/main/the-tokenizer.mp4",
    },
    gallery: [["/images/projects/tokenizer-poster.jpg", "From the 2-minute explainer, animated with Manim and composed with Remotion."]],
    caseStudy: {
      problem:
        "An LLM reads integers, not text. The tokenizer decides sequence length, vocabulary size and what the model can represent at all.",
      approach: [
        "Each family built from first principles in src/tokenlab, with no dependencies.",
        "The browser code is a port of the Python library, tested against golden fixtures exported from Python.",
        "Five experiments on held-out text, written up as a research report.",
      ],
      results: ["Byte-level BPE matches OpenAI's GPT-2 tokenizer token for token on 338,025 tokens."],
    },
  },
  {
    title: "FlagLens: Feature Flags You Can See in VS Code",
    category: "DEVELOPER TOOLS · OPEN SOURCE",
    date: "NOVEMBER 2026",
    summary:
      "A VS Code extension for self-hosted Flagsmith: greys out code that can't run, previews flags as any user, proves your targeting rules and updates live. ##15,050 of 15,050## local evaluations match the live Flagsmith server. Built for Toggle Wars 2026; published on Open VSX.",
    image: "/images/projects/flaglens-still.jpg",
    tags: ["TypeScript", "VS Code API", "Flagsmith", "Webhooks"],
    metrics: "15,050 / 15,050 Parity · ~3 s Live Updates",
    links: {
      github: "https://github.com/Pranav-Singh-Devloper/flaglens",
      demo: "https://flaglens-one.vercel.app",
      video: "https://youtu.be/n9qszMKXoB4",
      extra: { label: "Open VSX", href: "https://open-vsx.org/extension/pranav-singh-devloper/flaglens" },
    },
    gallery: [
      ["/images/projects/flaglens-still.jpg", "Previewing flags as a beta tester: CodeLens shows what that user gets, and why."],
      ["/images/projects/flaglens-realtime.jpg", "A toggle in the Flagsmith dashboard reaches the editor in about 3 seconds."],
    ],
    caseStudy: {
      problem:
        "A flag check hides the most important fact about the code below it: does it run, and for whom? The answer lives in a dashboard, spread over environments, segments and overrides.",
      approach: [
        "A local evaluator mirrors Flagsmith's rules so the editor can grey out dead branches and preview any identity.",
        "A rule checker flags segment overrides that can never apply or change nothing, and fixes them from the editor.",
        "A signed Flagsmith webhook pushes dashboard toggles into the editor live.",
      ],
      results: ["15,050 of 15,050 local evaluations match the live server; about 3 s from dashboard toggle to editor."],
    },
  },
];

// Upstream pull requests (github.com search, Dec 2026)
export const OPEN_SOURCE = {
  summary: "7 merged · 5 in review · 4 organisations",
  prs: [
    ["crewAIInc/crewAI", "★62k", "fix(cli): read and write .env as UTF-8", "merged", "https://github.com/crewAIInc/crewAI/pull/9445"],
    ["Apicurio/apicurio-registry", "★977", "fix(rest): reject unsupported orderby values in contract search", "merged", "https://github.com/Apicurio/apicurio-registry/pull/11527"],
    ["Apicurio/apicurio-registry", "★977", "fix(rest): normalize pagination parameters in v3 groups endpoints", "merged", "https://github.com/Apicurio/apicurio-registry/pull/10854"],
    ["JdeRobot/RoboticsAcademy", "★526", "Only send GUI messages once the websocket is connected", "merged", "https://github.com/JdeRobot/RoboticsAcademy/pull/4101"],
    ["JdeRobot/RoboticsApplicationManager", "★13", "Send user code stderr to the exercise console", "merged", "https://github.com/JdeRobot/RoboticsApplicationManager/pull/307"],
    ["JdeRobot/RoboticsAcademy", "★526", "Use model_path_func in DL exercise example code", "merged", "https://github.com/JdeRobot/RoboticsAcademy/pull/4097"],
    ["JdeRobot/RoboticsAcademy", "★526", "Fix broken image paths in exercise docs", "merged", "https://github.com/JdeRobot/RoboticsAcademy/pull/4095"],
    ["Flagsmith/flagsmith", "★10.6k", "fix(Features): allow partial updates of segment overrides via the feature states API", "review", "https://github.com/Flagsmith/flagsmith/pull/9123"],
    ["Apicurio/apicurio-registry", "★977", "fix(contracts): store schema references for contracts written through the contracts endpoint", "review", "https://github.com/Apicurio/apicurio-registry/pull/11746"],
    ["crewAIInc/crewAI", "★62k", "fix(tools): let DirectoryReadTool list its declared directory outside cwd", "review", "https://github.com/crewAIInc/crewAI/pull/9072"],
    ["crewAIInc/crewAI", "★62k", "fix(flow): restore state for method-level @persist on resume and fork", "review", "https://github.com/crewAIInc/crewAI/pull/9021"],
    ["JdeRobot/RoboticsAcademy", "★526", "Show the real reason when an exercise can't be opened", "review", "https://github.com/JdeRobot/RoboticsAcademy/pull/4111"],
  ],
};

export const ACHIEVEMENTS = [
  ["RANKED 1ST OF 150 TEAMS — AI STUDIO", "Picked for NVIDIA RTX PRO 4000 Blackwell compute; built and fine-tuned our own model."],
  ["5× HACKATHON WINNER — INCL. DECODE 2025", "DECODE: a persona-weighted ranking algorithm for discovering open-source repositories, judged by an AsyncAPI maintainer."],
  ["FINALIST — MUMBAI HACKS 2025", "The world's largest agentic AI hackathon."],
  ["PRESENTED TO THE HON'BLE PRIME MINISTER", "An agri-climate idea at the National Youth Festival, representing Haryana; top 3,000 of 30 lakh."],
  ["PITCHED AT FITT, IIT DELHI & INDIAN ANGEL NETWORK", "Top 10 of 50+ applicants in Rishihood's Venture Studio; also selected for StartX-NST."],
  ["FINALIST (TOP 7) — SMART INDIA HACKATHON 2024", "Plus UC San Diego Data Structures and Scaler C++ certifications."],
];

export const SKILLS = [
  {
    category: "AI & LLMs",
    skills: ["LangGraph · LangChain · crewAI", "RAG (BM25 + dense, RRF)", "MCP servers", "PyTorch · TensorFlow", "Graph neural networks", "Quantisation (4-bit VLMs)", "Hugging Face · scikit-learn", "LLM evaluation"],
  },
  {
    category: "Languages & Backend",
    skills: ["Python", "TypeScript / JavaScript", "C++", "SQL", "FastAPI · asyncio", "Node.js · Express · Prisma", "React · Next.js", "Data structures & algorithms"],
  },
  {
    category: "Data, Cloud & Models",
    skills: ["PostgreSQL · pgvector", "Supabase · MongoDB · FAISS", "Docker · AWS", "GitHub Actions", "Vercel · Railway", "Claude · Gemini · OpenAI APIs", "Groq · OpenRouter · Llama", "Git & GitHub"],
  },
];

export const ABOUT_BODY = [
  "A Computer Science & AI undergraduate at Newton School of Technology, Rishihood University (Class of 2028). At Slay Health he architected a ##19-agent diagnostic system## in LangGraph; on his own time he gives AI agents a memory that knows when facts changed, and fixes other people's systems at the source: ##7 patches merged## into crewAI, JdeRobot and Apicurio Registry. Looking for an AI team where the agents are ambitious, the benchmarks are honest and the interns ship to production.",
];

// Weekend supplement: the life around the code
export const OFF_THE_RECORD = [
  ["Leads people", "Two years as Clan Leader for 2,500+ students (operations, logistics, fest sponsorships), now Clan Advisor. Mentors 60+ juniors through AI/ML projects."],
  ["Goes the distance", "Five half marathons (first: SBI Green Marathon, 2:23 chip time; latest: Sekhon Indian Air Force Marathon 2026), the 100 km Walk twice, and captain of the college swimming team at BOSOM 2025."],
  ["Plays lead guitar", "Back on electric after four years away. Plays with The Deadlocks, the college band, and is part of Saarang, the college music club."],
  ["Follows the field", "Met Jensen Huang at the NVIDIA AI Summit India; toured JD.com and Alibaba Cloud in Beijing. Writes Tech Breakthroughs, a monthly LinkedIn newsletter (428 subscribers)."],
];

// Photo desk for the weekend supplement (from Instagram @pranav_singh_0924)
export const LIFE_PHOTOS = [
  ["/images/life/guitar-stage.jpg", "On stage with The Deadlocks, the college band.", "Pranav playing electric guitar on stage"],
  ["/images/life/green-marathon.jpg", "First half marathon: SBI Green Marathon, Delhi.", "Pranav with his finisher's medal at the SBI Green Marathon"],
];

// Bhagavad Gita 2.47: signed beneath this correspondent's posts
export const SHLOKA = {
  lines: ["कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।", "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥"],
  translation:
    "Your right is to the work alone, never to its fruits. Let the fruits not be your motive, and do not cling to inaction.",
  source: "Bhagavad Gita 2.47",
};

// Case-file URL: the project name before the colon ("The Tokenizer: …" → /projects/the-tokenizer)
export const slugOf = (title) =>
  title.split(":")[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Paper Plane Post (/play): every 5 ✦ tokens prints one of these, in order. */
export const PLAY_HEADLINES = [
  "19-agent diagnostic system shipped at Slay Health",
  "7 patches merged into crewAI, JdeRobot & Apicurio",
  "Ranked 1st of 150 teams at AI Studio",
  "Engram gives AI agents a memory: 99% recall@8",
  "5× hackathon winner, incl. DECODE 2025",
  "Finalist at Mumbai Hacks, the largest agentic AI hackathon",
  "FlagLens lands on Open VSX",
  "Presented to the Hon'ble Prime Minister",
  "Met Jensen Huang at the NVIDIA AI Summit",
  "Five half marathons, and still flying",
];

/* The Arcade (/games): a one-minute break, reached from the masthead's Rejuvenate button. */
export const GAMES = [
  {
    slug: "paper-plane-post",
    kicker: "Puzzle Corner · No. 1",
    title: "Paper Plane Post",
    blurb: "Fly the morning paper across town. Catch ✦ tokens, dodge the googly ink blots, and climb through five editions.",
    how: "Tap · Space",
    plays: ["phone", "computer"], // a game without "phone" is marked "open on a computer" on touch screens
  },
  {
    slug: "lost-and-found",
    kicker: "Classifieds · No. 2",
    title: "Lost & Found",
    blurb: "LOST: eight very small calves. Answer to the flute. Lead them home past rivers, crows, a puppy and a monsoon before sunset.",
    how: "Hold & drag",
    plays: ["phone", "computer"], // a game without "phone" is marked "open on a computer" on touch screens
    fav: true, // Pranav's favourite: gets the rubber stamp in the Arcade
  },
  {
    slug: "matki-phod",
    kicker: "Festival Page · No. 3",
    title: "Matki Phod",
    blurb: "Stack the govinda gang shoulder on shoulder, climb to the hanging matki and break it for the makhan. How high can your pyramid go?",
    how: "Tap · Space",
    plays: ["phone", "computer"], // a game without "phone" is marked "open on a computer" on touch screens
  },
];

/* Matki Phod: the handis, each higher than the last. [name, tagline] */
/* "How to play" sheets, opened from the ⓘ button in each game. Elements are
   [icon id (components/games/HelpIcons.jsx), name, what it does]. */
export const GAME_HELP = {
  "paper-plane-post": {
    story:
      "Deliver the morning paper. Keep the little plane in the air, thread it through the gaps between newspaper columns, and see how many editions it lasts.",
    controls: [
      ["Space · ↑ · W", "Flap"],
      ["Click · Tap", "Flap"],
      ["Enter", "Fly again after a crash"],
    ],
    elements: [
      ["plane", "Your plane", "Gravity pulls it down, every flap lifts it. Touch a column, the ground or an ink blot and it crashes."],
      ["column", "Columns", "Fly through the gap. Every column passed scores 1."],
      ["token", "✦ Tokens", "Worth 1 each, and they keep the plane smiling."],
      ["extra", "Extras", "Every 5 tokens prints an Extra: a real headline from Pranav's record."],
      ["blot", "Ink blots", "Googly-eyed and bobbing, from the Afternoon Edition. Avoid them."],
      ["feather", "Peacock feather", "A 4.5-second shield: fly straight through columns and pop blots."],
      ["gust", "Gusts", "From the Evening Edition, the wind shoves the plane about."],
      ["sway", "Swaying columns", "From the Night Edition, the gaps drift up and down."],
    ],
    tips: [
      "Five editions: Morning, Afternoon (8 columns), Evening (18), Night (30) and Special (44). Each starts with a short breather.",
      "Small, steady taps beat big panicky ones.",
      "Your best score and furthest edition are saved on this device.",
    ],
  },
  "lost-and-found": {
    story:
      "Little calves have wandered across the meadow. Play the bansuri and they follow the music: lead every one into the cowshed before the sun sets.",
    controls: [
      ["Hold", "Play the flute where you hold (mouse or finger)"],
      ["Drag", "Lead the calves that hear it"],
      ["Up · Down", "Higher on the field plays a higher note (Raag Bhupali)"],
      ["Let go", "Silence: the calves wander off again"],
    ],
    elements: [
      ["calf", "Calves", "A calf inside the flute's ring trots after it; outside, it wanders. Each is named after a sweet."],
      ["flute", "The flute's ring", "The dotted circle is how far the music carries. Calves well inside it also stay brave."],
      ["barn", "Home", "The pen by the shed. A calf that steps in is home for good."],
      ["sun", "Sunset", "The bar at the top. When the sun sets the round is lost; the clock ticks for the last 10 seconds."],
      ["sleepy", "Sleepy calves", "Won't budge until you play close by for about a second."],
      ["fence", "Fences", "Calves can't pass. Lead them round the ends."],
      ["puddle", "Puddles", "Nobody likes wet hooves: calves walk around."],
      ["butterfly", "Butterflies", "Calves chase them whenever the music is far away."],
      ["hay", "Hay", "+2 seconds when a calf eats one. Wandering calves drift towards it."],
      ["river", "River & bridges", "Calves can't swim: they cross only on a bridge."],
      ["crow", "Crows", "Swoop low every few seconds and scatter the calves they pass."],
      ["pup", "Moti the puppy", "Wants to play with everyone at once and scatters them. Play right by him for a second and he naps."],
      ["storm", "Monsoon cloud", "Rain slows calves down. A rumble warns you; then thunder scatters calves near the cloud."],
      ["chain", "Chains", "Calves home within about 2 seconds of each other: +1 second each."],
      ["stars", "Stars", "By daylight left: over half for ★★★, over a quarter for ★★."],
    ],
    tips: [
      "Gather a whole group before heading home: one trip beats five.",
      "Lead from just ahead; calves stop when they reach the flute.",
      "Keep the herd tight around the flute when crows or thunder are near.",
      "Eight meadows, each one unlocks the next. Your stars are saved.",
    ],
  },
  "matki-phod": {
    story:
      "Dahi Handi: build a human pyramid one govinda at a time, high enough to break the matki of makhan hanging above.",
    controls: [
      ["Space · ↓ · S", "Let go"],
      ["Click · Tap", "Let go"],
      ["Enter", "Climb again after the fall"],
    ],
    elements: [
      ["swing", "The swinging govinda", "Hangs from a long rope. Let go and he keeps a little of the swing's speed, so he drifts as he falls."],
      ["perfect", "Perfect", "Land right on the shoulders below and he snaps straight. Three in a row gives a life back."],
      ["govinda", "Off-centre", "Close enough and he holds on, but the pyramid gets a shove and leans."],
      ["lives", "Three lives", "Land too far off and he tips off: one life gone. Lose all three and the climb is over."],
      ["lean", "The lean", "The pyramid is springy and sways. Worried faces and a creak mean it leans too far; any further and it topples."],
      ["gust", "Wind", "Gets stronger the higher you climb."],
      ["matki", "The matki", "Hangs at 4, 8, 13, 19 and 26 layers, then every 8 more. Reach it and it breaks: makhan for everyone."],
    ],
    tips: [
      "Watch the rope, not the pyramid: he drifts the way the rope was moving.",
      "A pyramid leaning one way can be steadied by landing a touch to the other side.",
      "Endless: your best height and handis broken are saved.",
    ],
  },
};

export const HANDI_NAMES = [
  ["Gully Handi", "Four layers. A warm-up."],
  ["Chawl Handi", "Eight layers. The neighbours are watching."],
  ["Mohalla Handi", "Thirteen layers. Mind the breeze."],
  ["Society Handi", "Nineteen layers. The pyramid sways."],
  ["City Handi", "Twenty-six layers. The big one."],
];
export const handiName = (k) => (k < HANDI_NAMES.length ? HANDI_NAMES[k][0] : `Record Handi ${k - HANDI_NAMES.length + 1}`);

export const PLANE_EDITIONS = [
  ["Morning Edition", "Clear skies"],
  ["Afternoon Edition", "Ink blots spotted"],
  ["Evening Edition", "Breezy: mind the gusts"],
  ["Night Edition", "The columns are swaying"],
  ["Special Edition", "Everything, all at once"],
];

export const MEADOW_NAMES = [
  ["First Light", "Three calves, one open meadow. Hold anywhere to play; they follow the music. Hay buys a little time."],
  ["The Fence Line", "A fence runs down the middle. Lead them through the gaps."],
  ["Puddle Lane", "Nobody likes wet hooves. And someone is napping: play close to wake them."],
  ["River Crossing", "Calves can't swim. One little bridge, five little calves. Single file, please."],
  ["Butterfly Meadow", "Butterflies! Calves chase them whenever the flute goes quiet."],
  ["Crow Corner", "Crows swoop low and scatter the herd. Calves close to the flute stay brave."],
  ["Moti's Mischief", "Moti the puppy only wants to play, with everyone, at once. Play to him and he naps."],
  ["Monsoon Round-up", "Eight calves, two bridges, crows, Moti and a grumpy rain cloud. Thunder spooks anyone far from the music."],
];

// Every calf is named after a sweet.
export const CALF_NAMES = ["Laddoo", "Jalebi", "Makhan", "Mishri", "Peda", "Barfi", "Kaju", "Rasmalai"];
