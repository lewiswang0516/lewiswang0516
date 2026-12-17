export interface Project {
  name: string;
  label: string;
  tagline: string;
  description: string;
  highlights: string[];
  tech: string[];
  image: "piggyway" | "studypilot" | "uqask" | "nbf";
  live?: string;
  github?: string;
  wechat?: string;
}

export interface Role {
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  points: string[];
  tech: string[];
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface Degree {
  degree: string;
  school: string;
}

export const profile = {
  name: "Lewis Wang",
  role: "Senior Software & AI Engineer",
  location: "Melbourne, Australia",
  email: "zianwang9911@gmail.com",
  phone: "0447 435 758",
  phoneHref: "tel:+61447435758",
  github: "https://github.com/lewiswang0516",
  linkedin: "https://www.linkedin.com/in/zian-wang-39081b225/",
  instagram: "https://www.instagram.com/zianwangw",
  resume: "/Lewis-Wang-Resume.pdf",
  availability: "Open to opportunities",
  intro:
    "Five plus years designing, building and running scalable web systems in production: React and Next.js up front, Node.js and Python behind, PostgreSQL underneath, deployed on AWS and GCP. I own services end to end and use AI tooling to ship faster without lowering the bar.",
};

export const projects: Project[] = [
  {
    name: "Piggy Way",
    label: "Production / E-commerce",
    tagline: "A boutique storefront for guinea pig and rabbit supplies.",
    description:
      "A production e-commerce platform on Next.js 16 and React 19, live at piggyway.com.au. The frontend acts as a BFF layer that proxies a dedicated Hono/Bun backend with a Directus CMS upstream, so editors publish content without deploys. Stripe powers checkout, NextAuth handles Google and email sign-in, and guest carts survive refreshes through session tokens.",
    highlights: [
      "BFF architecture keeps credentials server-side, with silent token refresh and guest cart sessions",
      "Stripe checkout, Cloudflare Turnstile and CMS draft preview wired end to end",
      "Component library documented in Storybook and tested with Vitest browser mode",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "NextAuth",
      "Stripe",
      "Hono",
      "Bun",
      "PostgreSQL",
      "Directus",
    ],
    image: "piggyway",
    live: "https://piggyway.com.au",
    github: "https://github.com/piggyway/piggy-frontend",
  },
  {
    name: "Study Pilot",
    label: "SaaS / EdTech",
    tagline: "A past-exam practice platform for university subjects.",
    description:
      "A bilingual question bank where students drill past papers under real constraints: weekly unlock schedules, timed sessions and a single active device per account, enforced through Supabase Realtime. Questions are embedded with bge-m3 for semantic search, and practice state survives reloads through a persisted store.",
    highlights: [
      "Single-device session guard kicks a stale login within seconds via Realtime",
      "Server actions with tagged caches and a mapper layer keep DB shapes out of the UI",
      "English and Chinese locales with translation key parity enforced in CI",
    ],
    tech: [
      "Next.js",
      "Supabase",
      "PostgreSQL",
      "Zustand",
      "next-intl",
      "Tailwind v4",
      "bge-m3",
    ],
    image: "studypilot",
    live: "https://studypilot.lewiswang.com.au",
    github: "https://github.com/lewiswang0516/study-pilot",
  },
  {
    name: "UQ Ask Anything",
    label: "AI / Agentic RAG",
    tagline: "A RAG service answering UQ course questions, grounded by design.",
    description:
      "A planner-routed agentic RAG pipeline over Postgres and pgvector with six retrieval modes, from SQL filtering to bge-m3 semantic and RRF hybrid search. High-risk enrolment facts such as prerequisites and fees come from deterministic code, never from the model, and an answerability gate refuses to answer when evidence is missing.",
    highlights: [
      "The LLM planner fills validated filter slots only; SQL is assembled from bound parameters",
      "Strict deterministic-vs-LLM boundary with citation-guarded answer drafting",
      "Pluggable model backend across Ollama, DeepSeek and Bedrock",
    ],
    tech: [
      "Python",
      "FastAPI",
      "LangGraph",
      "PostgreSQL",
      "pgvector",
      "bge-m3",
      "React",
    ],
    image: "uqask",
    live: "https://uqaskanything.lewiswang.com.au/",
    github: "https://github.com/lewiswang0516/uqaskanything",
  },
  {
    name: "Nothing But Fun",
    label: "WeChat Mini Program / Community",
    tagline: "A community lifestyle mini program for Brisbane.",
    description:
      "A community lifestyle WeChat Mini Program built with Taro and Node.js, serving event registration, secondhand trading and rental services for the Brisbane Chinese community. Content is managed through Directus, media runs on Cloudinary, and the backend deploys on Railway.",
    highlights: [
      "Event registration, secondhand trading and rentals in one mini program",
      "Taro codebase targeting the WeChat runtime with NutUI and Tailwind",
      "Node.js and Express API over PostgreSQL with Drizzle ORM",
    ],
    tech: [
      "Taro",
      "React",
      "TypeScript",
      "NutUI",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Drizzle",
      "Cloudinary",
    ],
    image: "nbf",
    github: "https://github.com/lewiswang0516/nothing-but-fun",
    wechat: "微信搜索布好玩bris小程序",
  },
];

export const stats = [
  { label: "Years of experience", value: 5, suffix: "+" },
  { label: "Companies", value: 6, suffix: "" },
  { label: "Featured projects", value: 4, suffix: "" },
];

export const roles: Role[] = [
  {
    company: "Plus Also Studios",
    role: "Senior Software & AI Engineer",
    location: "Melbourne, Australia",
    period: "Jul 2026 - Present",
    summary:
      "Design, prototype and ship AI-driven features for a creative studio: LLM and generative-AI workflows for content creation and automation, from feasibility assessment to production.",
    points: [
      "Design, prototype and deploy LLM and generative-AI solutions that turn manual content-creation and automation work into scalable production workflows",
      "Work with the Head of Product Engineering and the engineering team to build and ship generative-AI features, keeping each one within the studio's technical strategy and its scalability, security and efficiency standards",
      "Assess the real-world capabilities and limits of current AI tools against project requirements, so product, creative and strategy teams get a clear go or no-go before committing",
      "Bring technical expertise to client engagements, explain the business value of AI-powered solutions in plain terms, and support teammates in applying AI across creative and business problems",
    ],
    tech: ["TypeScript", "Node.js", "Next.js", "LLM APIs", "Generative AI"],
  },
  {
    company: "Broadsheet Media",
    role: "Full Stack Developer",
    location: "Melbourne, Australia",
    period: "Feb 2025 - Jun 2026",
    summary:
      "Owned broadsheet.com.au end to end: the Next.js frontend, the backend services and a rebuilt headless CMS, all running on GCP.",
    points: [
      "Designed and built core frontend surfaces of broadsheet.com.au in Next.js, TailwindCSS and Radix UI: the user account area, the saved-articles page and every screen in the subscription paywall flow (broadsheet.com.au/subscribe), with Redis caching for performance",
      "Independently designed, built and deployed the backend to GKE in Node.js, TypeScript and PostgreSQL with Drizzle ORM: a trending API that pulls Amplitude reading data and serves the top three most-read articles, payment flows through the Chargebee SDK, and newsletter subscription endpoints powered by the Braze SDK",
      "Built a Directus headless CMS from zero to one: modelled every schema, ran the data migration, and decoupled all synchronous flows into an async Pub/Sub queue so editors never wait on long tasks - workers pick up each job and write results back to the database",
      "Integrated publishing with Apple News, so editors syndicate an article to Apple News as part of the normal publish flow",
    ],
    tech: ["Next.js", "TypeScript", "TailwindCSS", "Radix UI", "Node.js", "PostgreSQL", "Drizzle ORM", "Redis", "Directus", "Pub/Sub", "GKE"],
  },
  {
    company: "AnyStay",
    role: "Full Stack Developer",
    location: "Brisbane, Australia",
    period: "Dec 2023 - Dec 2024",
    summary:
      "Built the stays marketplace across hosts, guests and memberships on React, GraphQL and an AWS serverless backend.",
    points: [
      "Designed DynamoDB tables and access patterns for high-throughput, low-latency workloads",
      "Decoupled core systems with an event-driven service bus; deployed via Amplify and Lambda pipelines",
    ],
    tech: ["React", "Redux", "GraphQL", "Node.js", "DynamoDB", "AWS", "Jest", "Selenium"],
  },
  {
    company: "TikTok",
    role: "Full Stack Developer",
    location: "Beijing, China",
    period: "Jul 2023 - Dec 2023",
    summary:
      "Built the merge-request quality gate that Douyin QA relies on as the last line of defence for client code quality.",
    points: [
      "Independently designed and built middleware that screens the high volume of daily MRs into Douyin's main and satellite repositories against custom QA rules, such as no feature merges after 5pm, no bugfix merges after 4pm, and a mandatory extra +1 review once a change exceeds 50 lines",
      "Made the rule-checking engine customisable and extensible, sustaining 100+ requests per second at peak: hot rules cached in Redis, long-running checks offloaded to a message queue with workers writing results back to the database and cache, deployed on Kubernetes",
    ],
    tech: ["React", "TypeScript", "Express", "PostgreSQL", "Redis", "Kafka", "Kubernetes", "Terraform"],
  },
  {
    company: "Kexing EasyGo",
    role: "Founder & Lead Full Stack Developer",
    location: "Brisbane, Australia",
    period: "Nov 2020 - Nov 2022",
    summary:
      "Founded a non-profit campus mini-app for University of Queensland students and led its engineering team.",
    points: [
      "Founded and designed the product: a campus WeChat mini-program with class timetables, course reviews, a grade calculator and assignment deadline countdown reminders",
      "Led a squad of 3-5 frontend and backend developers within a team of around 20 people spanning UI/UX, product, operations and user growth",
      "Built the frontend in React and the backend in Node.js, running serverless on AWS Lambda with DynamoDB",
      "Grew the app to 2,000+ users across three campuses with 100-200 daily actives, operated as a non-profit",
    ],
    tech: ["React", "Node.js", "AWS Lambda", "DynamoDB"],
  },
  {
    company: "Graviti",
    role: "Full Stack Developer",
    location: "Shanghai, China (Hybrid)",
    period: "Jan 2021 - Jan 2022",
    summary:
      "Built dataset tooling for AI development: a React dashboard and a distributed Python web-crawling system.",
    points: [
      "Coordinated distributed crawlers through a RabbitMQ job queue, decoupling scheduling from ingestion",
      "Developed Golang APIs behind a custom gateway; scaled crawler workers elastically on Kubernetes",
    ],
    tech: ["React", "TypeScript", "Python", "Golang", "MongoDB", "RabbitMQ", "Kubernetes"],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "Golang"],
  },
  {
    title: "Frontend",
    items: ["React", "Next.js", "React Native", "Redux", "TailwindCSS", "HTML5 / CSS3"],
  },
  {
    title: "Backend",
    items: ["Node.js", "Express", "RESTful APIs", "GraphQL", "Jest"],
  },
  {
    title: "Data",
    items: ["PostgreSQL", "MongoDB", "DynamoDB", "Redis", "Cloud SQL", "RDS"],
  },
  {
    title: "Cloud & DevOps",
    items: ["AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Jenkins"],
  },
  {
    title: "Messaging",
    items: ["Kafka", "RabbitMQ", "Pub/Sub", "SQS"],
  },
  {
    title: "Tools",
    items: ["Git", "Jira", "Figma", "Postman", "Expo"],
  },
];

export const degrees: Degree[] = [
  {
    degree: "Master of Information Technology (Artificial Intelligence)",
    school: "University of Melbourne",
  },
  {
    degree: "Bachelor of Engineering (Electrical Engineering)",
    school: "University of Queensland",
  },
];

export interface AiTool {
  name: string;
  role: string;
  description: string;
}

export interface AiPrinciple {
  title: string;
  body: string;
}

export const aiPractice = {
  headline: "I don't just use AI. I engineer with it.",
  intro:
    "Agentic coding tools are in my daily loop, not as an autocomplete toy but as a disciplined part of delivery. I draw a hard line between deterministic code and the model: routing, retries, thresholds and anything with a right answer stay in explicit code, while the model handles classification, drafting and ambiguity. This site is itself an example, a grounded RAG chat where high-risk facts never come from the model.",
};

export const aiTools: AiTool[] = [
  {
    name: "Claude Code",
    role: "Orchestrator",
    description:
      "My main driver for feature work, refactors and debugging. The main session plans and reviews, then hands scoped briefs to subagents: Sonnet and Opus implementers, Opus and Fable reviewers, and a read-only researcher.",
  },
  {
    name: "Codex",
    role: "Parallel verification",
    description:
      "A second, independent agent that follows the same rules through its own AGENTS.md. I run it alongside to cross-check changes, explore alternative approaches and pressure-test decisions before they land.",
  },
  {
    name: "Cursor",
    role: "Inline editing",
    description:
      "Fast in-editor edits and completions for tight local loops, when the change is small and I want to stay in the file.",
  },
];

export const aiPrinciples: AiPrinciple[] = [
  {
    title: "Deterministic code, not the model",
    body: "Routing, retry policy, thresholds and escalation rules are explicit code. The model only classifies, summarises, drafts and resolves ambiguity, never decides facts with a right answer.",
  },
  {
    title: "Errors are never swallowed",
    body: "Every error is thrown, returned or reported. No silent default-success, no hiding failures behind fallback values. Batch jobs that skip records report the count and the reasons.",
  },
  {
    title: "Every loop has a budget",
    body: "Each iteration loop gets a defined budget in iterations, tokens or time. When it is spent, I stop and present results instead of re-trying a rejected fix.",
  },
  {
    title: "Reuse before building",
    body: "Before writing code I check, in order: does it need to exist, is there a helper in the codebase, the standard library, a platform feature, an installed dependency, then a proven open-source project. Only then do I write the minimum code that works.",
  },
  {
    title: "The orchestrator accepts the work",
    body: "Subagents implement from a brief with checkable \"Done when\" criteria and never run checks. The orchestrator reads the diff and runs build, tests and lint itself. A claim without evidence counts as not done.",
  },
  {
    title: "Tests verify behaviour",
    body: "Bug fixes start from a reproduction close to real use. The failing test lands in its own commit before the fix, so red and green are both on record. Tests check values, structure, side effects and error types.",
  },
  {
    title: "Rules enforced by hooks",
    body: "The rules that matter most do not rely on the model remembering them. Claude Code hooks block pushes to protected branches and AI attribution in commits, and stop subagents from running checks.",
  },
  {
    title: "Handover over memory",
    body: "Each major feature keeps a committed HANDOVER doc with the goal, current state, known bugs, how to check it and next steps. Any agent in any worktree can pick up the work from it alone.",
  },
];
