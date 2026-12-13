import type { GeneratedEmailResult, OverlapFacts } from "./types";

export interface EmailGenUserContext {
  fullName: string;
  institution?: string | null;
  degree?: string | null;
  graduationYear?: number | null;
  skills: string[];
  projects: Array<{ name: string; description?: string | null }>;
  experiences: Array<{ role: string; company: string }>;
  preferredRoles: string[];
  careerInterests: string[];
}

export interface EmailGenFounderContext {
  founderName: string;
  designation: string;
  background: string;
  companyName: string;
  companyOneLiner?: string | null;
  companyDescription: string;
  industry: string;
  headquarters: string;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function pickFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

function summarizeCompanyFocus(startup: EmailGenFounderContext): string {
  const base = (startup.companyOneLiner || startup.companyDescription || startup.industry).trim();
  const cleaned = base.replace(/\.$/, "");
  if (cleaned.length <= 90) return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  return `${startup.industry} products`;
}

export type EmailTone =
  | "concise"
  | "technical"
  | "curious"
  | "professional"
  | "friendly"
  | "direct";

function normalizeTone(tone: EmailTone): "professional" | "friendly" | "direct" {
  if (tone === "friendly" || tone === "curious") return "friendly";
  if (tone === "direct" || tone === "technical") return "direct";
  return "professional";
}

function buildDeterministicEmail(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  facts: OverlapFacts,
  rawTone: EmailTone = "professional"
): GeneratedEmailResult {
  const tone = normalizeTone(rawTone);
  const founderFirst = pickFirstName(founder.founderName);
  const userFirst = pickFirstName(user.fullName);
  const targetRole = user.preferredRoles[0] || "Software Engineer Intern";

  const matchedProject =
    user.projects.find((p) => facts.matchedProjects.includes(p.name)) || user.projects[0];
  const matchedExp = user.experiences[0];
  const topSkills = (facts.matchedSkills.length > 0 ? facts.matchedSkills : user.skills).slice(0, 3);
  const companyFocus = summarizeCompanyFocus(founder);

  const eduClause = user.institution
    ? `studying ${user.degree ? "Computer Science" : "engineering"} at ${user.institution}${user.graduationYear ? ` (${user.graduationYear})` : ""}`
    : "a computer science builder";

  const projectPhrase = matchedProject
    ? `${matchedProject.name}${matchedProject.description ? ` (${matchedProject.description.replace(/\.$/, "").slice(0, 65)})` : ""}`
    : topSkills.join(", ");

  const connectionSentence =
    tone === "direct"
      ? `My work building ${projectPhrase} with ${topSkills.join(", ")} maps closely to what your engineering team is shipping at ${founder.companyName}.`
      : tone === "friendly"
      ? `I've been building ${projectPhrase}, and I really enjoyed seeing how ${founder.companyName} is tackling ${founder.industry} in ${founder.headquarters}.`
      : `I noticed strong alignment between my work on ${projectPhrase} and ${founder.companyName}'s focus on ${companyFocus}.`;

  const expLine = matchedExp
    ? `I also gained hands-on engineering experience as a ${matchedExp.role} at ${matchedExp.company}.`
    : "";

  const subject =
    tone === "direct"
      ? `${targetRole} — ${topSkills[0] ?? founder.industry} & ${founder.companyName}`
      : tone === "friendly"
      ? `Quick hello from ${userFirst} — following ${founder.companyName}'s work`
      : `Interested in ${founder.companyName}'s work in ${founder.industry}`;

  const askLine =
    tone === "direct"
      ? `Would you be open to a quick 15-minute call this week to explore whether I could contribute as a ${targetRole}?`
      : `If you have a spare 15 minutes, I'd love to learn from your journey and explore any opportunities to contribute as a ${targetRole}.`;

  const paragraphs = [
    `Hi ${founderFirst},`,
    `I came across ${founder.companyName} and was drawn to your work building ${companyFocus}.`,
    `I'm ${user.fullName}, ${eduClause}. ${connectionSentence}${expLine ? " " + expLine : ""}`,
    askLine,
    `Best,\n${userFirst}`,
  ];

  const body = paragraphs.join("\n\n");

  const factsUsed: string[] = [
    `Company: ${founder.companyName} (${founder.industry})`,
    `Founder: ${founder.founderName} (${founder.designation})`,
  ];
  if (user.institution) factsUsed.push(`Education: ${user.institution}`);
  if (matchedProject) factsUsed.push(`Project: ${matchedProject.name}`);
  if (matchedExp) factsUsed.push(`Experience: ${matchedExp.role} at ${matchedExp.company}`);
  if (topSkills.length > 0) factsUsed.push(`Skills: ${topSkills.join(", ")}`);

  return {
    subject,
    body,
    highlightedLine: connectionSentence,
    factsUsed,
    generationEngine: "deterministic",
    wordCount: countWords(body),
  };
}

export async function generatePersonalizedColdEmail(
  user: EmailGenUserContext,
  founder: EmailGenFounderContext,
  facts: OverlapFacts,
  tone: EmailTone = "professional"
): Promise<GeneratedEmailResult> {
  const fallback = buildDeterministicEmail(user, founder, facts, tone);

  const ollamaUrl = process.env.OLLAMA_BASE_URL;
  const ollamaModel = process.env.OLLAMA_MODEL || "llama3.2";
  if (!ollamaUrl) {
    return fallback;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    const prompt = `Write a concise, genuine, human-sounding cold email (85-120 words) from ${user.fullName} to ${founder.founderName} (${founder.designation} at ${founder.companyName}).
STRICT RULES:
- Use ONLY these verified facts. Do NOT invent any achievements, referrals, mutual acquaintances, or metrics.
- User education: ${user.institution ?? "Computer Science student"}
- User projects: ${user.projects.slice(0, 2).map((p) => `${p.name}: ${p.description ?? ""}`).join("; ")}
- User skills: ${facts.matchedSkills.slice(0, 4).join(", ") || user.skills.slice(0, 4).join(", ")}
- Target role: ${user.preferredRoles[0] || "Software Engineer Intern"}
- Startup focus: ${founder.companyName} (${founder.industry}) - ${founder.companyOneLiner ?? founder.companyDescription.slice(0, 140)}
- Tone: ${tone}, respectful, no excessive flattery, no generic AI buzzwords.
Return valid JSON only: {"subject": "...", "body": "...", "connection_sentence": "..."}`;

    const res = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: ollamaModel, prompt, stream: false, format: "json" }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return fallback;
    const data = (await res.json()) as { response?: string };
    if (!data.response) return fallback;

    const parsed = JSON.parse(data.response) as {
      subject?: string;
      body?: string;
      connection_sentence?: string;
    };
    if (!parsed.subject || !parsed.body) return fallback;

    const wc = countWords(parsed.body);
    if (wc < 55 || wc > 165) return fallback;

    return {
      subject: parsed.subject.trim(),
      body: parsed.body.trim(),
      highlightedLine: parsed.connection_sentence?.trim() || fallback.highlightedLine,
      factsUsed: fallback.factsUsed,
      generationEngine: "ollama",
      wordCount: wc,
    };
  } catch {
    return fallback;
  }
}
