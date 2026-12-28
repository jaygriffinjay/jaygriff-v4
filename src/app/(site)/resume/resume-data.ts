// After changing anything here or in how the page looks, make the PDF again, from the page as the dev server shows it:
//   shot-scraper pdf <dev server>/resume --format letter -o public/jay-griffin-resume.pdf

export const NAME = "Jay Griffin";

/** The file behind the download button, and the name it's saved under */
export const PDF = { href: "/jay-griffin-resume.pdf", name: "Jay Griffin Resume.pdf" };

export const CONTACT = [
  { label: "jaygriff.com", href: "https://jaygriff.com" },
  { label: "jay@jaygriff.com", href: "mailto:jay@jaygriff.com" },
  { label: "github.com/jaygriffinjay", href: "https://github.com/jaygriffinjay" },
  {
    label: "linkedin.com/in/jaygriffinjay",
    href: "https://linkedin.com/in/jaygriffinjay",
  },
];

/** Who I am, in a line or two under my name */
export const SUMMARY =
  "Self-taught web developer with a master's in accounting. I design, build and run my own software, and lead moving crews for a living.";

export const PROJECTS = [
  {
    name: "jaygriff.com",
    tagline: "Personal Website and Documentation Site",
    bullets: [
      "Open-source Next.js site built on its own component system, with content from the GoatBoat API",
      "Full documentation site at jaygriff.com/notes: 200+ pages organized by project, section, and tag",
    ],
  },
  {
    name: "GoatBoat",
    tagline: "CMS for AI Agents",
    bullets: [
      "Content database, API, and admin app behind jaygriff.com, factored out of the site itself",
      "AI agents propose edits through an MCP server, and nothing changes until a person approves it",
    ],
  },
  {
    name: "Gems",
    tagline: "Hosting Platform for Interactive Programs",
    bullets: [
      "Hosts 40+ games, simulations, and tools, each sandboxed, in a shared fullscreen viewer",
      "Served from Cloudflare R2 by a locked-down Worker, with one command to publish a new one",
    ],
  },
  {
    name: "Strava Analyzer",
    tagline: "Fitness Data Analytics",
    bullets: [
      "Connects to the Strava API, analyzes user activity and stream data, and presents visualizations",
      "Runs entirely client-side to protect privacy, and uses caching to reduce API calls",
    ],
  },
  {
    name: "Locus",
    tagline: "Chrome Extension",
    bullets: [
      "Fast bookmark launcher with fuzzy search and keyboard navigation for large bookmark libraries",
      "Uses hotkeys to launch apps in the browser like Spotlight Search",
    ],
  },
];

export const SKILLS = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "Python", "Shell", "HTML", "CSS"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "CSS Modules", "Base UI", "shadcn/ui"] },
  { label: "Graphics", items: ["SVG", "CSS animations", "Recharts"] },
  { label: "Data", items: ["Turso (SQLite)", "Neon and Supabase (Postgres)", "Drizzle ORM", "Zod"] },
  { label: "AI", items: ["MCP servers", "LLM structured outputs", "OpenAI and Claude APIs", "Claude Code"] },
  { label: "Infrastructure", items: ["Vercel", "Cloudflare", "Terraform", "GitHub Actions"] },
  { label: "Tooling", items: ["Vite", "Vitest", "Git", "Chrome DevTools"] },
];

export const EXPERIENCE = [
  {
    role: "Crew Leader & Driver",
    org: "Little Guys Movers",
    dates: "Jun 2025 – Present",
    bullets: [
      "Leading moves with up to three 26ft box trucks and six crew members",
      "Mentioned by name in multiple five-star customer reviews on Google Reviews",
    ],
  },
  {
    role: "Tax Staff Accountant",
    org: "Holthouse Carlin & Van Trigt, LLP",
    dates: "Jul 2023 – Jan 2024",
    bullets: [
      "Supported all stages of a multi-deadline engagement for a new HNW client with 12+ returns",
      "Staffed three teams preparing workpapers and returns for HNW and SMB clients",
    ],
  },
];

export const EDUCATION = [
  {
    degree: "Master of Professional Accounting",
    school: "The University of Texas at Arlington",
    dates: "Sep 2019 – May 2021",
  },
  {
    degree: "Bachelor of Science in Agricultural Economics",
    school: "Texas A&M University",
    dates: "Sep 2016 – May 2019",
    honor: "Cum Laude",
  },
];
