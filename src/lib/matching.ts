import type { MatchResult, OverlapFacts } from "./types";

export interface MatchUserInput {
  location: string;
  careerInterests: string[];
  preferredDomains: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  preferredStages: string[];
  skills: Array<{ name: string; category: string }>;
  experiences: Array<{ company: string; role: string; description?: string | null }>;
  projects: Array<{ name: string; description?: string | null; techStack: string[] }>;
}

export interface MatchStartupInput {
  name: string;
  oneLiner?: string | null;
  description: string;
  industry: string;
  subindustry?: string | null;
  tags: string[];
  headquarters: string;
  stage?: string | null;
  careersPage?: string | null;
}

export interface MatchFounderInput {
  name: string;
  designation: string;
  background: string;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "have", "has",
  "into", "your", "their", "about", "our", "building", "build", "built", "company",
  "startup", "india", "indian", "platform", "using", "based", "helps", "help",
  "make", "more", "than", "over", "into", "where", "when", "who", "what", "will",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

export function computeCosineSimilarity(textA: string, textB: string): number {
  const tokensA = tokenize(textA);
  const tokensB = tokenize(textB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();
  for (const t of tokensA) freqA.set(t, (freqA.get(t) ?? 0) + 1);
  for (const t of tokensB) freqB.set(t, (freqB.get(t) ?? 0) + 1);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, countA] of freqA.entries()) {
    const wA = 1 + Math.log(countA);
    normA += wA * wA;
    const countB = freqB.get(term);
    if (countB) {
      const wB = 1 + Math.log(countB);
      dot += wA * wB;
    }
  }
  for (const countB of freqB.values()) {
    const wB = 1 + Math.log(countB);
    normB += wB * wB;
  }
  if (normA === 0 || normB === 0) return 0;
  return Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
}

const DOMAIN_SKILL_AFFINITIES: Record<string, string[]> = {
  "AI/ML": [
    "Python", "Machine Learning", "RAG", "LangChain", "LangGraph", "Generative AI",
    "PyTorch", "TensorFlow", "FastAPI", "Docker", "AWS", "REST APIs", "TypeScript", "Next.js",
  ],
  "Developer Tools": [
    "TypeScript", "JavaScript", "Python", "C++", "Docker", "AWS", "REST APIs",
    "Next.js", "React.js", "Node.js", "PostgreSQL", "LangChain", "RAG", "SQL",
  ],
  "SaaS": [
    "TypeScript", "JavaScript", "React.js", "Next.js", "Node.js", "Express.js",
    "FastAPI", "PostgreSQL", "MongoDB", "MySQL", "REST APIs", "AWS", "Docker", "SQL",
  ],
  "Fintech": [
    "JavaScript", "TypeScript", "Python", "C++", "SQL", "PostgreSQL", "MySQL",
    "Node.js", "FastAPI", "REST APIs", "AWS", "Docker", "React.js", "Machine Learning",
  ],
  "Healthtech": [
    "Python", "Machine Learning", "RAG", "React.js", "Next.js", "Node.js",
    "PostgreSQL", "MongoDB", "REST APIs", "FastAPI", "AWS",
  ],
  "Edtech": [
    "React.js", "Next.js", "JavaScript", "TypeScript", "Node.js", "MongoDB",
    "Python", "Generative AI", "RAG", "REST APIs",
  ],
  "B2B Technology": [
    "Python", "TypeScript", "JavaScript", "Node.js", "Express.js", "PostgreSQL",
    "SQL", "REST APIs", "Docker", "AWS", "React.js", "Next.js",
  ],
  "E-commerce": [
    "React.js", "Next.js", "Node.js", "Express.js", "MongoDB", "PostgreSQL",
    "JavaScript", "TypeScript", "REST APIs", "Machine Learning", "RAG",
  ],
  "Climate Tech": [
    "Python", "SQL", "Machine Learning", "AWS", "Docker", "REST APIs",
    "Node.js", "React.js", "PostgreSQL",
  ],
};

const INTEREST_INDUSTRY_MAP: Array<{ interestKeywords: string[]; industries: string[]; startupKeywords: string[] }> = [
  {
    interestKeywords: ["ai", "ml", "generative ai", "llm", "artificial intelligence", "machine learning"],
    industries: ["AI/ML", "Developer Tools"],
    startupKeywords: ["ai", "llm", "agent", "voice", "copilot", "model", "automation", "ml", "generative"],
  },
  {
    interestKeywords: ["backend", "api", "distributed", "software development", "infrastructure"],
    industries: ["SaaS", "Developer Tools", "B2B Technology", "Fintech"],
    startupKeywords: ["api", "infrastructure", "platform", "backend", "payments", "cloud", "data", "workflow"],
  },
  {
    interestKeywords: ["full-stack", "full stack", "web", "product"],
    industries: ["SaaS", "E-commerce", "Edtech", "Healthtech", "B2B Technology"],
    startupKeywords: ["web", "dashboard", "saas", "app", "workspace", "commerce", "portal"],
  },
];

export function computeFounderMatch(
  user: MatchUserInput,
  startup: MatchStartupInput,
  founder: MatchFounderInput
): MatchResult {
  const startupCorpus = `${startup.name} ${startup.oneLiner ?? ""} ${startup.description} ${startup.industry} ${startup.subindustry ?? ""} ${startup.tags.join(" ")}`.toLowerCase();
  const founderCorpus = `${founder.designation} ${founder.background}`.toLowerCase();
  const fullTargetCorpus = `${startupCorpus} ${founderCorpus}`;

  const userSkillNames = user.skills.map((s) => s.name);
  const affinitySkills = new Set(DOMAIN_SKILL_AFFINITIES[startup.industry] ?? DOMAIN_SKILL_AFFINITIES["SaaS"]);

  const directTextSkillHits = userSkillNames.filter((skill) => {
    const token = skill.toLowerCase().replace(/\.js$/, "");
    return fullTargetCorpus.includes(token);
  });
  const domainAffinityHits = userSkillNames.filter((skill) => affinitySkills.has(skill));
  const combinedSkillHits = Array.from(new Set([...directTextSkillHits, ...domainAffinityHits]));

  let skillRatio = 0;
  if (userSkillNames.length > 0) {
    const directBoost = Math.min(directTextSkillHits.length * 0.14, 0.45);
    const affinityRatio = Math.min(domainAffinityHits.length / Math.max(affinitySkills.size * 0.6, 5), 1) * 0.65;
    skillRatio = Math.min(directBoost + affinityRatio, 1);
  }
  const skillScore = Math.round(skillRatio * 30);

  const userInterestsLower = [...user.careerInterests, ...user.preferredDomains].map((i) => i.toLowerCase());
  const matchedDomains: string[] = [];

  if (userInterestsLower.some((i) => i.includes(startup.industry.toLowerCase()) || startup.industry.toLowerCase().includes(i))) {
    matchedDomains.push(startup.industry);
  }

  for (const mapping of INTEREST_INDUSTRY_MAP) {
    const userHasInterest = userInterestsLower.some((i) =>
      mapping.interestKeywords.some((kw) => i.includes(kw))
    );
    if (!userHasInterest) continue;
    const indHit = mapping.industries.includes(startup.industry);
    const kwHits = mapping.startupKeywords.filter((kw) => startupCorpus.includes(kw));
    if (indHit || kwHits.length > 0) {
      if (indHit && !matchedDomains.includes(startup.industry)) {
        matchedDomains.push(startup.industry);
      }
      if (kwHits.length > 0) {
        matchedDomains.push(...kwHits.slice(0, 2).map((k) => k.toUpperCase() === "AI" || k === "llm" || k === "api" ? k.toUpperCase() : k));
      }
    }
  }
  const uniqueMatchedDomains = Array.from(new Set(matchedDomains));
  const domainScore = Math.min(
    25,
    Math.round(
      (uniqueMatchedDomains.includes(startup.industry) ? 14 : 6) +
        Math.min(uniqueMatchedDomains.length, 4) * 3
    )
  );

  const userProfileText = [
    user.careerInterests.join(" "),
    userSkillNames.join(" "),
    user.experiences.map((e) => `${e.role} ${e.company} ${e.description ?? ""}`).join(" "),
    user.projects.map((p) => `${p.name} ${p.description ?? ""} ${p.techStack.join(" ")}`).join(" "),
  ].join(" ");

  const semanticSimilarity = computeCosineSimilarity(userProfileText, fullTargetCorpus);

  const matchedProjects: string[] = [];
  for (const proj of user.projects) {
    const pText = `${proj.name} ${proj.description ?? ""} ${proj.techStack.join(" ")}`.toLowerCase();
    const pTokens = tokenize(pText);
    const overlapCount = pTokens.filter((t) => fullTargetCorpus.includes(t)).length;
    const domainProjectMatch =
      (/ai|llm|ide|agent|voice|pilot/i.test(pText) && /AI\/ML|Developer Tools|SaaS/.test(startup.industry)) ||
      (/triage|med|health|queue/i.test(pText) && startup.industry === "Healthtech") ||
      (/shop|cart|commerce|voice/i.test(pText) && startup.industry === "E-commerce");

    if (overlapCount >= 2 || domainProjectMatch) {
      matchedProjects.push(proj.name);
    }
  }

  const matchedExperiences: string[] = [];
  for (const exp of user.experiences) {
    const eText = `${exp.role} ${exp.company} ${exp.description ?? ""}`.toLowerCase();
    if (
      (/mern|full.?stack|software|web|backend/i.test(eText) && /SaaS|AI\/ML|Developer Tools|Fintech|B2B|E-commerce|Edtech/.test(startup.industry)) ||
      (/servicenow|enterprise|workflow/i.test(eText) && /B2B|SaaS|workflow|enterprise/i.test(startupCorpus))
    ) {
      matchedExperiences.push(`${exp.role} (${exp.company})`);
    }
  }

  const projectPoints = Math.min(matchedProjects.length * 4, 9);
  const expPoints = Math.min(matchedExperiences.length * 3, 5);
  const semanticPoints = Math.min(Math.round(semanticSimilarity * 24), 6);
  const experienceScore = Math.min(20, projectPoints + expPoints + semanticPoints);

  const userRolesLower = user.preferredRoles.map((r) => r.toLowerCase());
  const wantsEngOrAi = userRolesLower.some((r) => /software|backend|full|ai|engineer|developer/.test(r));
  const isTechFounder = /(cto|tech|engineer|ai|product|co-?founder|ceo|founder)/i.test(founder.designation + " " + founder.background);
  const hasCareers = Boolean(startup.careersPage);
  const isTechStartup = ["AI/ML", "SaaS", "Developer Tools", "Fintech", "B2B Technology", "Healthtech", "Edtech", "E-commerce"].includes(startup.industry);

  let roleScore = 5;
  if (wantsEngOrAi && isTechStartup) roleScore += 5;
  if (isTechFounder) roleScore += 3;
  if (hasCareers) roleScore += 2;
  roleScore = Math.min(15, roleScore);

  const hqLower = startup.headquarters.toLowerCase();
  const userLocsLower = [user.location, ...user.preferredLocations].map((l) => l.toLowerCase());
  let locationMatch: string | null = null;
  let locationScore = 4;

  if (userLocsLower.some((l) => l && hqLower.includes(l))) {
    locationMatch = startup.headquarters;
    locationScore = 7;
  } else if (hqLower.includes("india") && userLocsLower.some((l) => l.includes("india"))) {
    locationMatch = startup.headquarters;
    locationScore = 6;
  }

  const stageLower = (startup.stage ?? "").toLowerCase();
  const stagePrefMatch =
    user.preferredStages.length === 0 ||
    user.preferredStages.some((s) => stageLower.includes(s.toLowerCase())) ||
    /early|seed|yc|growth/.test(stageLower);
  const locationStageScore = Math.min(10, locationScore + (stagePrefMatch ? 3 : 1));

  const totalScore = Math.max(
    1,
    Math.min(100, skillScore + domainScore + experienceScore + roleScore + locationStageScore)
  );

  let primaryConnection = `${startup.industry} Alignment`;
  if (matchedProjects.length > 0) {
    primaryConnection = `${startup.industry} & ${matchedProjects[0]}`;
  } else if (combinedSkillHits.length >= 2) {
    primaryConnection = `${combinedSkillHits.slice(0, 2).join(" / ")} Fit`;
  }

  const firstSentence = founder.background
    .split(/(?<=[.!?])\s+/)
    .find((s) => s.trim().length > 15 && !/not publicly available/i.test(s));

  const reasons: string[] = [];
  if (combinedSkillHits.length > 0) {
    reasons.push(
      `Skill overlap (${skillScore}/30): ${combinedSkillHits.slice(0, 5).join(", ")} align with ${startup.name}'s ${startup.industry} product stack.`
    );
  } else {
    reasons.push(`Technical foundation (${skillScore}/30) fits ${startup.name}'s engineering environment.`);
  }

  if (matchedProjects.length > 0) {
    reasons.push(
      `Relevant project experience (${experienceScore}/20): Built ${matchedProjects.slice(0, 2).join(" and ")}, connecting directly to ${startup.name}'s focus.`
    );
  } else if (matchedExperiences.length > 0) {
    reasons.push(
      `Practical experience (${experienceScore}/20): ${matchedExperiences[0]} aligns with ${startup.name}'s product execution.`
    );
  } else {
    reasons.push(`Experience & semantic profile overlap score of ${experienceScore}/20.`);
  }

  reasons.push(
    `Domain & role fit (${domainScore + roleScore}/40): ${startup.industry} focus in ${startup.headquarters} aligns with ${user.preferredRoles[0] ?? "engineering"} goals.`
  );

  if (firstSentence) {
    reasons.push(`Founder context: ${founder.name} (${founder.designation}) — ${firstSentence.slice(0, 120)}${firstSentence.length > 120 ? "..." : ""}`);
  }

  const overlapFacts: OverlapFacts = {
    matchedSkills: combinedSkillHits.slice(0, 8),
    matchedDomains: uniqueMatchedDomains.slice(0, 5),
    matchedProjects: matchedProjects.slice(0, 4),
    matchedExperiences: matchedExperiences.slice(0, 3),
    locationMatch,
    founderHighlight: firstSentence ? firstSentence.slice(0, 160) : null,
    semanticSimilarity,
  };

  return {
    totalScore,
    skillScore,
    domainScore,
    experienceScore,
    roleScore,
    locationStageScore,
    semanticScore: semanticSimilarity,
    primaryConnection,
    reasons: reasons.slice(0, 4),
    overlapFacts,
  };
}
