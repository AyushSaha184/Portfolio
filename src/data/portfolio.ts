export interface SkillCategory {
  id: string;
  title: string;
  tag: string;
  pillars: [string, string, string];
  description: string;
  skills: string[];
  waveHue: [number, number, number]; // RGB 0..1 for vertical bar tint
}

export interface ProjectItem {
  id: string;
  title: string;
  tag: string;
  year: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  demoUrl?: string;
  surface: 'accent' | 'dark';
}

export const PROFILE = {
  name: 'Ayush Saha',
  brand: 'Portfolio',
  role: 'AI Engineer & CS Student',
  email: 'ayushsaha184@gmail.com',
  github: 'https://github.com/AyushSaha184',
  linkedin: 'https://www.linkedin.com/in/AyushSaha184',
  college: 'Siliguri Institute of Technology, West Bengal',
  collegeUrl: 'https://sit-siliguri.ac.in',
  resumeLocalUrl: '/Resume.pdf',
  resumeReleaseUrl:
    'https://github.com/AyushSaha184/Portfolio/releases/download/v0/Resume.pdf',
  headshot: '/ayush-saha-headshot.webp',
  heroHeadline:
    'I design and build AI systems, autonomous agents, and software that lasts.',
  heroSubtitle:
    'Fourth-year Computer Science student specializing in RAG, MCPs and Automation Agents.',
  bioLead:
    'Hey everyone! I am Ayush Saha, a fourth-year Computer Science student and aspiring GenAI Engineer. I am currently looking for my first opportunity in GenA field as a fresher. These days, I am diving deeper into how the libraries I use actually work under the hood and learning how to build production-ready systems.',
  bioGoal:
    'The current goal is to keep upskilling in my field, build cool stuff, and get more hands-on experience in this field.',
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'genai',
    title: 'Generative AI',
    tag: 'Core Focus & Research',
    pillars: ['AGENTIC.', 'RETRIEVAL.', 'PRODUCTION.'],
    description:
      'Architecting end-to-end autonomous agent systems, high-accuracy hybrid RAG indexing pipelines, and Model Context Protocol servers.',
    skills: [
      'Retrieval-Augmented Generation (RAG)',
      'Agentic AI',
      'Model Context Protocol (MCP)',
      'Prompt Engineering',
      'NLP',
      'Transformers',
      'Open-Source LLMs',
    ],
    waveHue: [0.0, 0.56, 1.0],
  },
  {
    id: 'frameworks',
    title: 'Frameworks & Libraries',
    tag: 'AI & Backend Development',
    pillars: ['ASYNC.', 'MODULAR.', 'ORCHESTRATED.'],
    description:
      'Building production-grade multi-agent graphs, streaming APIs, and resilient full-stack web experiences with modern Python and TypeScript toolkits.',
    skills: ['FastAPI', 'LangChain', 'LangGraph', 'LlamaIndex', 'Next.js 15', 'React'],
    waveHue: [0.06, 0.48, 0.98],
  },
  {
    id: 'languages',
    title: 'Languages',
    tag: 'Systems & Scripting',
    pillars: ['TYPED.', 'CONCURRENT.', 'RELIABLE.'],
    description:
      'Writing performant, statically typed compiled binaries in Go and Java alongside rapid AI orchestration and web engineering in Python and TypeScript.',
    skills: ['Python', 'Java', 'SQL'],
    waveHue: [0.0, 0.62, 0.92],
  },
  {
    id: 'databases',
    title: 'Databases & Storage',
    tag: 'Vector & Relational Stores',
    pillars: ['INDEXED.', 'HYBRID.', 'LOW-LATENCY.'],
    description:
      'Designing high-throughput vector similarity search indexes, transactional relational schemas, and fast in-memory caching layers.',
    skills: ['pgvector', 'Qdrant', 'Redis', 'MySQL'],
    waveHue: [0.12, 0.42, 0.98],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    tag: 'Infrastructure & Tooling',
    pillars: ['CONTAINERIZED.', 'AUTOMATED.', 'SCALABLE.'],
    description:
      'Shipping containerized services, CI/CD automated release workflows, and edge-ready cloud deployments on modern managed platforms.',
    skills: ['Docker', 'Vercel', 'Supabase', 'Neon', 'Render'],
    waveHue: [0.0, 0.52, 0.95],
  },
  {
    id: 'foundations',
    title: 'CS Foundations',
    tag: 'Core Coursework',
    pillars: ['MEMORY.', 'PROTOCOLS.', 'ARCHITECTURE.'],
    description:
      'Strong theoretical grounding in operating systems, relational database internals, computer networks, and object-oriented system design.',
    skills: [
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
      'Object-Oriented Programming',
    ],
    waveHue: [0.08, 0.45, 0.9],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'prism',
    title: 'PRism',
    tag: 'GitHub App & Code Review AI',
    year: '2025',
    description:
      'Automates pull request reviews using four parallel AI specialists (Security, Code Quality, Tests, Docs) with hybrid code retrieval, evidence-backed findings, and human-in-the-loop approval queues.',
    techStack: ['Python', 'FastAPI', 'LangGraph', 'Next.js', 'Redis', 'pgvector'],
    githubUrl: 'https://github.com/AyushSaha184/PRism',
    surface: 'dark',
  },
  {
    id: 'playback-mcp',
    title: 'Playback MCP',
    tag: 'Android Video Debugging MCP',
    year: '2026',
    description:
      'Local Model Context Protocol (MCP) server over stdio with 17 tools for debugging Android video playback issues on emulators or devices via adb—capturing filtered Media3/ExoPlayer logs, errors, frame stats, and repro bundles.',
    techStack: ['Python', 'MCP', 'adb', 'Android'],
    githubUrl: 'https://github.com/AyushSaha184/Playback_MCP',
    surface: 'accent',
  },
  {
    id: 'intellidocs',
    title: 'IntelliDocs',
    tag: 'Enterprise RAG Knowledge System',
    year: '2025',
    description:
      'An enterprise-scale RAG knowledge engine featuring multi-agent query orchestration, hybrid dense-sparse vector search (FAISS + BM25 + NVIDIA Reranking), streaming SSE, and session-isolated indexing.',
    techStack: ['FastAPI', 'LangChain', 'Qdrant', 'FAISS', 'Redis', 'Supabase'],
    demoUrl: 'https://intelli-docs-five.vercel.app',
    githubUrl: 'https://github.com/AyushSaha184/IntelliDocs',
    surface: 'dark',
  },
  {
    id: 'eval-mcp',
    title: 'Eval_MCP',
    tag: 'Model Context Protocol Engine',
    year: '2025',
    description:
      'A single-binary Model Context Protocol (MCP) server built natively in Go with 16 tools for prompt evaluation, RAG pipeline scoring, hallucination detection, regression tracking, and analytics.',
    techStack: ['Go', 'FastMCP', 'Redis', 'REST API', 'Docker', 'Render'],
    githubUrl: 'https://github.com/AyushSaha184/Eval_MCP',
    surface: 'accent',
  },
  {
    id: 'excavplayer',
    title: 'ExcavPlayer',
    tag: 'Offline Android Video Player',
    year: '2026',
    description:
      'Modern, privacy-first offline Android video player with modern UI/UX and features.',
    techStack: ['Kotlin', 'Jetpack Compose', 'Media3', 'ExoPlayer', 'Android'],
    githubUrl: 'https://github.com/AyushSaha184/ExcavPlayer',
    surface: 'dark',
  },
  {
    id: 'fitrack',
    title: 'FiTrack',
    tag: 'Mobile Fitness Tracker',
    year: '2025',
    description:
      'All-in-one mobile fitness tracking application built with React Native, featuring MobX state management, Firebase authentication, MMKV local storage, and automated release builds.',
    techStack: ['React Native', 'TypeScript', 'MobX', 'Firebase'],
    githubUrl: 'https://github.com/AyushSaha184/FiTrack',
    surface: 'accent',
  },
  {
    id: 'booking-app',
    title: 'booking-app',
    tag: 'Full-Stack Reservation System',
    year: '2025',
    description:
      'Full-stack appointment and reservation scheduling platform built with Next.js 15, Drizzle ORM, Neon Serverless PostgreSQL, Upstash Redis rate limiting, Twilio SMS alerts, and Google Calendar sync.',
    techStack: ['Next.js', 'TypeScript', 'Drizzle ORM', 'Neon Postgres', 'Upstash Redis', 'Twilio API'],
    githubUrl: 'https://github.com/AyushSaha184/booking-app',
    surface: 'dark',
  },
  {
    id: 'testacode',
    title: 'TestaCode',
    tag: 'Agentic Test Generator',
    year: '2025',
    description:
      'Accepts source files in Python, JS/TS, and Java, parses AST structures, predicts intent, executes multi-stage LLM chains (analysis → generation → validation → self-eval), and auto-corrects syntax.',
    techStack: ['Python', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL'],
    demoUrl: 'https://testa-code.vercel.app',
    githubUrl: 'https://github.com/AyushSaha184/TestaCode',
    surface: 'accent',
  },
];

export const NAV_ITEMS = [
  { label: 'START', href: '#start' },
  { label: 'ABOUT', href: '#about' },
  { label: 'SKILLS', href: '#skills' },
  { label: 'RESUME', href: '#resume' },
  { label: 'PROJECTS', href: '#projects' },
];
