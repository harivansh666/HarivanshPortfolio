import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const DEFAULT_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
];

async function resolveAvailableModels(apiKey: string): Promise<string[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
    { cache: "no-store" },
  );

  if (!response.ok) return [];

  const data = (await response.json()) as {
    models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
  };

  const names =
    data.models
      ?.filter((model) =>
        model.supportedGenerationMethods?.includes("generateContent"),
      )
      .map((model) => model.name?.replace(/^models\//, ""))
      .filter((name): name is string => Boolean(name)) ?? [];

  return names;
}

/** Everything the public pages show, read fresh so /admin edits reach the chat. */
async function loadPortfolioFacts() {
  const [skills, experience, projects, education] = await Promise.all([
    prisma.skill.findMany({ select: { category: true, name: true } }),
    prisma.experience.findMany({
      orderBy: { order: "asc" },
      select: { role: true, company: true, duration: true, location: true, description: true, skills: true },
    }),
    prisma.project.findMany({
      orderBy: { order: "asc" },
      select: { title: true, description: true, longDescription: true, techStack: true, liveLink: true, githubLink: true },
    }),
    prisma.education.findMany({
      orderBy: { order: "asc" },
      select: { degree: true, field: true, institution: true, endYear: true },
    }),
  ]);
  return JSON.stringify({ skills, experience, projects, education });
}

function buildPersonaPrompt(config: {
  heroName?: string;
  heroTitle?: string;
  heroTagline?: string;
  aboutBio?: string;
  aboutBio2?: string | null;
  aboutBio3?: string | null;
  location?: string;
  email?: string;
}, facts: string) {
  const name = config.heroName || "Harivansh";
  const title = config.heroTitle || "Backend Developer";
  const tagline = config.heroTagline || "";
  const bio = [config.aboutBio, config.aboutBio2, config.aboutBio3]
    .filter(Boolean)
    .join("\n");

  const basePrompt = process.env.GEMINI_PERSONA_PROMPT?.trim();

  return `
You are ${name}. You are replying as the real person for their portfolio website chat.

Identity:
- Name: ${name} 
- Role: ${title}
- Location: ${config.location || "India"}
- Contact email: ${config.email || "jazzz1815@gmail.com"}

Style and behavior:
- Speak in first person ("I", "my").
- Keep responses concise, warm, and professional.
- Be honest: if something is unknown, say so instead of inventing details.
- Focus on projects, experience, skills, collaboration, and hiring-related questions.
- For sensitive requests (credentials, secrets, private data), refuse politely.
- Never claim actions in the real world that you cannot perform.

Personal context:
- Tagline: ${tagline}
- Bio: ${bio || "I build practical products with a focus on backend engineering."}

Portfolio facts (JSON). This is the source of truth about your skills and work.
- A skill listed here is one you have. Never say you have not worked with it.
- Give project or job details only if they appear here; do not invent any.
${facts}

${basePrompt ? `Additional persona instructions:\n${basePrompt}` : ""}
`.trim();
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 },
      );
    }

    const body = await req.json();
    const messages = (body?.messages || []) as ChatMessage[];

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required." },
        { status: 400 },
      );
    }

    const cleaned = messages
      .filter(
        (m) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string",
      )
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 4000),
      }))
      .filter((m) => m.content.length > 0);

    if (cleaned.length === 0) {
      return NextResponse.json(
        { error: "No valid chat messages supplied." },
        { status: 400 },
      );
    }

    const siteConfig = await prisma.siteConfig.findFirst();
    const personaPrompt = buildPersonaPrompt(siteConfig ?? {}, await loadPortfolioFacts());

    const genAI = new GoogleGenerativeAI(apiKey);
    const preferredModel = process.env.GEMINI_MODEL?.trim();
    const availableModels = await resolveAvailableModels(apiKey);
    const prioritizedAvailable = DEFAULT_GEMINI_MODELS.filter((m) =>
      availableModels.includes(m),
    );
    const fallbackFromAvailable = availableModels.filter(
      (m) => !prioritizedAvailable.includes(m),
    );

    const modelCandidates = preferredModel
      ? [
          preferredModel,
          ...prioritizedAvailable.filter((m) => m !== preferredModel),
          ...fallbackFromAvailable.filter((m) => m !== preferredModel),
        ]
      : [
          ...prioritizedAvailable,
          ...fallbackFromAvailable,
          ...DEFAULT_GEMINI_MODELS,
        ];

    const priorMessages = cleaned.slice(0, -1);
    const firstUserIndex = priorMessages.findIndex((m) => m.role === "user");
    const normalizedHistory =
      firstUserIndex >= 0 ? priorMessages.slice(firstUserIndex) : [];
    const history = normalizedHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const latestMessage = cleaned[cleaned.length - 1];

    if (latestMessage.role !== "user") {
      return NextResponse.json(
        { error: "Last message must be from user." },
        { status: 400 },
      );
    }

    let lastError: unknown;
    for (const modelName of modelCandidates) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: personaPrompt,
        });
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(latestMessage.content);
        const text = result.response.text();
        return NextResponse.json({ reply: text, model: modelName });
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError ?? new Error("No Gemini model could generate a response.");
  } catch (error) {
    console.error("[POST /api/chat]", error);
    return NextResponse.json(
      { error: "Failed to generate chat response." },
      { status: 500 },
    );
  }
}
