/**
 * Single source of truth for personal details (taken from the resume).
 * Used by the database seed and as fallback/static text across the site.
 * Once the database is seeded, edit live content from /admin.
 */
export const profile = {
  name: "Harivansh",
  initials: "H",
  title: "Backend Developer",
  location: "Mohali, Punjab",
  phone: "+91 98154 01912",
  email: "jazzz1815@gmail.com",
  githubUrl: "https://github.com/harivansh666",
  /** Add your full profile URL; empty links are hidden. */
  linkedinUrl: "https://linkedin.com/",
  twitterUrl: "https://x.com/",
  resumeUrl: null,
  /** true shows the "Available for hire" badges. */
  available: false,
  roles: ["Backend Developer", "Node.js Developer", "NestJS Developer", "TypeScript Developer"],
  tagline:
    "I build scalable multi-module APIs, caching layers, and CI/CD-driven deployments with Node.js, NestJS, and TypeScript.",
  summary:
    "Backend developer specializing in Node.js, NestJS, and TypeScript, with production experience building scalable multi-module APIs, caching layers, and CI/CD-driven VPS deployments.",
  summary2:
    "Comfortable owning a service end-to-end — schema design, auth, caching, background jobs, and deployment.",
  stats: [
    { value: "7+", label: "Domain Modules Built" },
    { value: "3", label: "Personal Projects" },
    { value: "~30%", label: "Faster AI Review Responses" },
    { value: "2026", label: "In Production Since" },
  ],
};

export const siteDefaults = {
  id: "default",
  heroName: profile.name,
  heroTitle: profile.title,
  heroRoles: JSON.stringify(profile.roles),
  heroTagline: profile.tagline,
  heroAvailable: profile.available,
  profileImage: null,
  aboutBio: profile.summary,
  aboutBio2: profile.summary2,
  aboutBio3: null,
  email: profile.email,
  location: profile.location,
  githubUrl: profile.githubUrl,
  linkedinUrl: profile.linkedinUrl,
  twitterUrl: profile.twitterUrl,
  resumeUrl: profile.resumeUrl,
  statsJson: JSON.stringify(profile.stats),
};

export const skillGroups: Record<string, string[]> = {
  Languages: ["JavaScript", "TypeScript"],
  Backend: ["Node.js", "NestJS", "Express.js", "REST APIs", "JWT", "RBAC", "BullMQ"],
  "Databases & ORM": ["PostgreSQL", "MongoDB", "Redis", "Drizzle ORM"],
  "DevOps & Cloud": ["Docker", "AWS (EC2, ECR, ECS)", "GitHub Actions (CI/CD)", "Nginx"],
  Tools: ["Postman", "Git", "Cursor"],
  "AI Engineering": ["LangGraph", "Google Gemini API", "LangChain", "OpenAI API", "Claude API", "Prompt Engineering", "RAG Pipelines", "Embeddings & Semantic Search", "Vector Databases (pgvector, Pinecone)", "AI Agents & Tool Calling", "Model Context Protocol (MCP)", "Structured Outputs", "LLM Evaluation", "LLM Observability (LangSmith)", "Guardrails & AI Safety", "Fine-tuning", "Hugging Face", "Python"],
};

export const experiences = [
  {
    role: "Backend Developer",
    company: "Nabuz Technologies (Alliance Jobs)",
    duration: "Jan 2026 – Present",
    location: "Mohali, Punjab",
    description: [
      "**Built an HR/onboarding platform** in a custom modular Node.js/TypeScript architecture, with dedicated modules for employer, employee, job, onboarding, referral, rating, and salary-slip domains.",
      "**Designed a recommended-matching engine** for employee–job matching using skill-priority sorting logic to improve match relevance.",
      "**Implemented Redis caching** across high-traffic endpoints, reducing database load, alongside cursor-based pagination as a consistent pattern across services.",
      "**Built OTP-based authentication and RBAC-driven access control** along with a job/company rating system and a popular-search tracking system with spam prevention.",
      "**Shipped Full-Text Search (FTS)** on PostgreSQL for faster, more relevant search results, and built FCM push notifications with DB-backed persistence.",
      "**Built a WhatsApp automation platform** using LangGraph for conversational workflows, and a bulk-onboarding pipeline that parses Excel uploads directly into the DB.",
      "**Owned the deployment pipeline end-to-end**: Docker, GitHub Actions CI/CD, and Nginx/SSL on a VPS; diagnosed and resolved a production Drizzle ORM schema-mismatch causing a 500 error.",
    ].map((line) => `• ${line}`).join("\n"),
    skills: ["Node.js", "TypeScript", "Drizzle ORM", "PostgreSQL", "Redis", "Docker", "GitHub Actions", "Nginx"],
  },
];

export const projects = [
  {
    title: "HattiOnline.in — Quick Commerce Platform",
    slug: "hattionline-quick-commerce",
    description:
      "Backend for a full-stack quick-commerce platform with an admin panel for banner, product, and site-data management. (Oct 2025)",
    longDescription: [
      "Built the backend for a full-stack quick-commerce platform with an admin panel for banner, product, and site-data management.",
      "Secured APIs with JWT and Clerk authentication, configured CORS, and integrated Cloudinary for image storage via Multer uploads.",
      "Deployed and load-tested on AWS for performance and scalability, following modular service architecture.",
    ].map((line) => `• ${line}`).join("\n"),
    techStack: ["Node.js", "Express.js", "MongoDB", "React.js", "Clerk Auth", "AWS", "Cloudinary", "Tailwind CSS"],
    liveLink: "https://hattionline.in/",
  },
  {
    title: "AI Code Reviewer",
    slug: "ai-code-reviewer",
    description:
      "MERN service that analyzes user-submitted code with the Gemini API to detect errors and suggest improvements. (Feb 2025)",
    longDescription: [
      "Built a MERN backend service that analyzes user-submitted code via the Gemini API to detect errors and suggest improvements.",
      "Optimized backend response handling, cutting average response time by ~30% under repeated review requests.",
    ].map((line) => `• ${line}`).join("\n"),
    techStack: ["Node.js", "Express.js", "React.js", "MongoDB", "Google Gemini API"],
    liveLink: null,
  },
  {
    title: "Vibely — Real-time Matching App",
    slug: "vibely-matching-app",
    description:
      "Location-aware matching app with JWT auth, swipe-based preferences, and Gemini-generated profile suggestions. (Mar 2025)",
    longDescription: [
      "Implemented JWT-based auth and session handling for user registration and login flows.",
      "Built location-aware matching using the Geolocation API, with swipe-based preference storage and Gemini-generated profile suggestions.",
    ].map((line) => `• ${line}`).join("\n"),
    techStack: ["Node.js", "Express.js", "MongoDB", "JWT", "Gemini API", "Geolocation API"],
    liveLink: null,
  },
];

export const education = [
  { institution: "Guru Nanak Dev University (GNDU), Amritsar", degree: "BCA", field: "Computer Applications", endYear: "2025" },
  { institution: "PSEB Mohali", degree: "Higher Secondary (10+2)", field: "", endYear: "2022" },
];
