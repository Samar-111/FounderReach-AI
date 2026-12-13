import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { ParsedResumeData } from "./types";

const execFileAsync = promisify(execFile);

export class ResumeParseError extends Error {
  code: string;
  statusCode: number;

  constructor(message: string, code = "PARSE_ERROR", statusCode = 422) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

const SKILL_DICTIONARY: Array<{ name: string; aliases: string[]; category: string }> = [
  { name: "C", aliases: ["c language"], category: "Language" },
  { name: "C++", aliases: ["c++", "cpp"], category: "Language" },
  { name: "C#", aliases: ["c#", "csharp", ".net", "asp.net"], category: "Language" },
  { name: "Python", aliases: ["python"], category: "Language" },
  { name: "JavaScript", aliases: ["javascript", "js", "es6"], category: "Language" },
  { name: "TypeScript", aliases: ["typescript", "ts"], category: "Language" },
  { name: "Java", aliases: ["java"], category: "Language" },
  { name: "Go", aliases: ["golang", "go"], category: "Language" },
  { name: "Rust", aliases: ["rust"], category: "Language" },
  { name: "Kotlin", aliases: ["kotlin"], category: "Language" },
  { name: "Swift", aliases: ["swift"], category: "Language" },
  { name: "Dart", aliases: ["dart"], category: "Language" },
  { name: "PHP", aliases: ["php"], category: "Language" },
  { name: "Ruby", aliases: ["ruby"], category: "Language" },
  { name: "SQL", aliases: ["sql"], category: "Language" },
  { name: "HTML/CSS", aliases: ["html", "html5", "css", "css3"], category: "Language" },
  { name: "React.js", aliases: ["react.js", "reactjs", "react"], category: "Framework" },
  { name: "Next.js", aliases: ["next.js", "nextjs"], category: "Framework" },
  { name: "Vue.js", aliases: ["vue.js", "vuejs", "vue"], category: "Framework" },
  { name: "Angular", aliases: ["angular"], category: "Framework" },
  { name: "Svelte", aliases: ["svelte", "sveltekit"], category: "Framework" },
  { name: "React Native", aliases: ["react native"], category: "Framework" },
  { name: "Flutter", aliases: ["flutter"], category: "Framework" },
  { name: "Node.js", aliases: ["node.js", "nodejs"], category: "Framework" },
  { name: "Express.js", aliases: ["express.js", "expressjs", "express"], category: "Framework" },
  { name: "NestJS", aliases: ["nestjs"], category: "Framework" },
  { name: "FastAPI", aliases: ["fastapi"], category: "Framework" },
  { name: "Django", aliases: ["django"], category: "Framework" },
  { name: "Flask", aliases: ["flask"], category: "Framework" },
  { name: "Spring Boot", aliases: ["spring boot", "springboot"], category: "Framework" },
  { name: "Ruby on Rails", aliases: ["ruby on rails", "rails"], category: "Framework" },
  { name: "Tailwind CSS", aliases: ["tailwind", "tailwindcss"], category: "Framework" },
  { name: "MongoDB", aliases: ["mongodb", "mongo"], category: "Database" },
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"], category: "Database" },
  { name: "MySQL", aliases: ["mysql"], category: "Database" },
  { name: "SQLite", aliases: ["sqlite"], category: "Database" },
  { name: "Redis", aliases: ["redis"], category: "Database" },
  { name: "Supabase", aliases: ["supabase"], category: "Database" },
  { name: "Firebase", aliases: ["firebase", "firestore"], category: "Database" },
  { name: "Prisma", aliases: ["prisma"], category: "Database" },
  { name: "DynamoDB", aliases: ["dynamodb"], category: "Database" },
  { name: "Elasticsearch", aliases: ["elasticsearch"], category: "Database" },
  { name: "Docker", aliases: ["docker"], category: "Cloud" },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"], category: "Cloud" },
  { name: "AWS", aliases: ["aws", "amazon web services"], category: "Cloud" },
  { name: "Azure", aliases: ["azure", "microsoft azure"], category: "Cloud" },
  { name: "GCP", aliases: ["gcp", "google cloud"], category: "Cloud" },
  { name: "Vercel", aliases: ["vercel"], category: "Cloud" },
  { name: "Terraform", aliases: ["terraform"], category: "Cloud" },
  { name: "GitHub Actions", aliases: ["github actions", "ci/cd"], category: "Cloud" },
  { name: "REST APIs", aliases: ["rest api", "rest apis", "restful"], category: "Technical" },
  { name: "GraphQL", aliases: ["graphql"], category: "Technical" },
  { name: "Kafka", aliases: ["kafka", "apache kafka"], category: "Technical" },
  { name: "Machine Learning", aliases: ["machine learning", "ml"], category: "AI/ML" },
  { name: "Deep Learning", aliases: ["deep learning", "neural network", "neural networks"], category: "AI/ML" },
  { name: "Generative AI", aliases: ["generative ai", "genai", "llm", "llms", "large language model", "openai"], category: "AI/ML" },
  { name: "RAG", aliases: ["rag", "retrieval-augmented", "retrieval augmented"], category: "AI/ML" },
  { name: "LangChain", aliases: ["langchain"], category: "AI/ML" },
  { name: "LangGraph", aliases: ["langgraph"], category: "AI/ML" },
  { name: "PyTorch", aliases: ["pytorch"], category: "AI/ML" },
  { name: "TensorFlow", aliases: ["tensorflow"], category: "AI/ML" },
  { name: "Scikit-learn", aliases: ["scikit-learn", "sklearn"], category: "AI/ML" },
  { name: "Pandas", aliases: ["pandas"], category: "AI/ML" },
  { name: "NumPy", aliases: ["numpy"], category: "AI/ML" },
  { name: "Hugging Face", aliases: ["hugging face", "huggingface", "transformers"], category: "AI/ML" },
  { name: "Figma", aliases: ["figma"], category: "Tools" },
  { name: "Tableau", aliases: ["tableau"], category: "Tools" },
  { name: "Power BI", aliases: ["power bi", "powerbi"], category: "Tools" },
  { name: "Git", aliases: ["git", "github"], category: "Tools" },
  { name: "Linux", aliases: ["linux"], category: "Tools" },
];

async function extractWithPython(tmpPath: string): Promise<{ text: string; engine: string } | null> {
  try {
    const scriptPath = path.join(process.cwd(), "python", "parse_resume.py");
    await fs.access(scriptPath);
    const { stdout } = await execFileAsync("python", [scriptPath, tmpPath], {
      timeout: 20000,
      maxBuffer: 8 * 1024 * 1024,
    });
    const parsed = JSON.parse(stdout);
    if (parsed && parsed.error) {
      throw new ResumeParseError(parsed.error, parsed.code || "PARSE_ERROR", 422);
    }
    if (parsed && typeof parsed.text === "string" && parsed.text.trim().length > 0) {
      return { text: parsed.text, engine: parsed.engine || "python (pdfplumber/docx)" };
    }
  } catch (err) {
    if (err instanceof ResumeParseError) throw err;
    return null;
  }
  return null;
}

async function extractWithNode(buffer: Buffer, fileName: string): Promise<{ text: string; engine: string }> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) {
    try {
      const pdfParse = (await import("pdf-parse")).default;
      const result = await pdfParse(buffer);
      const txt = (result.text || "").trim();
      if (txt.length < 20) {
        throw new ResumeParseError(
          "No selectable text could be extracted from this PDF. It appears to be scanned or image-based. Please upload a text-based PDF/DOCX or enter your details manually.",
          "SCANNED_PDF",
          422
        );
      }
      return { text: txt, engine: "node (pdf-parse)" };
    } catch (err) {
      if (err instanceof ResumeParseError) throw err;
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      if (msg.includes("password") || msg.includes("encrypt")) {
        throw new ResumeParseError(
          "This PDF is password-protected. Please remove the password and upload again.",
          "ENCRYPTED_PDF",
          422
        );
      }
      throw new ResumeParseError(
        "Failed to read this PDF file. Please confirm it is not corrupted.",
        "CORRUPTED_FILE",
        422
      );
    }
  }

  if (lower.endsWith(".docx")) {
    try {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      const txt = (result.value || "").trim();
      if (txt.length < 10) {
        throw new ResumeParseError(
          "This DOCX file contains no readable text.",
          "EMPTY_FILE",
          422
        );
      }
      return { text: txt, engine: "node (mammoth)" };
    } catch (err) {
      if (err instanceof ResumeParseError) throw err;
      throw new ResumeParseError(
        "Could not read this DOCX document. It may be corrupted.",
        "CORRUPTED_FILE",
        422
      );
    }
  }

  return { text: buffer.toString("utf-8"), engine: "plain-text" };
}

export async function extractTextFromResumeFile(
  buffer: Buffer,
  fileName: string
): Promise<{ text: string; engine: string }> {
  const lower = fileName.toLowerCase();
  const ext = path.extname(lower) || ".txt";

  if (ext === ".pdf") {
    const header = buffer.subarray(0, 1024).toString("latin1");
    if (!header.includes("%PDF")) {
      throw new ResumeParseError(
        "This file has a .pdf extension but does not appear to be a valid PDF document.",
        "CORRUPTED_FILE",
        400
      );
    }
  } else if (ext === ".docx") {
    if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
      throw new ResumeParseError(
        "This file has a .docx extension but does not appear to be a valid DOCX archive.",
        "CORRUPTED_FILE",
        400
      );
    }
  }

  const tmpFile = path.join(os.tmpdir(), `founderreach-resume-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  try {
    await fs.writeFile(tmpFile, buffer);
    const pyResult = await extractWithPython(tmpFile);
    if (pyResult) {
      return pyResult;
    }
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }

  return extractWithNode(buffer, fileName);
}

function splitSections(rawText: string): Record<string, string[]> {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const headings: Array<{ key: string; pattern: RegExp }> = [
    { key: "education", pattern: /^(education|academic background|academics|qualifications)\b/i },
    {
      key: "experience",
      pattern: /^(experience|work experience|professional experience|internships|employment history|employment)\b/i,
    },
    { key: "projects", pattern: /^(projects|personal projects|academic projects|key projects|selected projects)\b/i },
    {
      key: "skills",
      pattern: /^(skills|technical skills|technologies|core competencies|tech stack|skills & tools)\b/i,
    },
    { key: "certifications", pattern: /^(certifications|licenses & certifications|licenses and certifications|certificates)\b/i },
    { key: "achievements", pattern: /^(achievements|honors|honors & awards|awards|accomplishments)\b/i },
    { key: "interests", pattern: /^(interests|professional interests|career interests|areas of interest|hobbies & interests)\b/i },
    { key: "summary", pattern: /^(summary|professional summary|profile|career objective|objective|about me)\b/i },
  ];

  const sections: Record<string, string[]> = { header: [] };
  let current = "header";

  for (const line of lines) {
    const clean = line.replace(/[:\-–—_]+$/, "").trim();
    const matched = clean.length <= 50 ? headings.find((h) => h.pattern.test(clean)) : undefined;
    if (matched) {
      current = matched.key;
      if (!sections[current]) sections[current] = [];
      continue;
    }
    if (!sections[current]) sections[current] = [];
    sections[current].push(line);
  }
  return sections;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectSkills(text: string, skillsSectionLines: string[] = []): Array<{ name: string; category: string }> {
  const map = new Map<string, { name: string; category: string }>();
  const lower = text.toLowerCase();

  for (const skill of SKILL_DICTIONARY) {
    const hit = skill.aliases.some((alias) => {
      if (alias === "c++") return /(^|[\s,;|(/])c\+\+([\s,;|)/.]|$)/i.test(text);
      if (alias === "c#") return /(^|[\s,;|(/])c#([\s,;|)/.]|$)/i.test(text);
      if (alias === "go") {
        return /(^|[\s,;|(/])(golang|go\s+language|go(?=\s*[,;|/]))/i.test(text);
      }
      const pattern = new RegExp(`(^|[\\s,;|(/•-])${escapeRegex(alias)}([\\s,;|)/.s]|$)`, "i");
      return pattern.test(lower);
    });
    if (hit && !map.has(skill.name.toLowerCase())) {
      map.set(skill.name.toLowerCase(), { name: skill.name, category: skill.category });
    }
  }

  for (const line of skillsSectionLines) {
    const stripped = line.replace(/^[A-Za-z &/]+:\s*/, "");
    const categoryHint = /^language/i.test(line)
      ? "Language"
      : /^framework|librar/i.test(line)
      ? "Framework"
      : /^database/i.test(line)
      ? "Database"
      : /^cloud|devops/i.test(line)
      ? "Cloud"
      : /^tool/i.test(line)
      ? "Tools"
      : "Technical";

    const tokens = stripped
      .split(/[,|•·;/]+/)
      .map((t) => t.replace(/^[•\-*\s]+|\s+$/g, "").trim())
      .filter((t) => t.length >= 2 && t.length <= 32 && !/\d{4}/.test(t) && t.split(/\s+/).length <= 3);

    for (const tok of tokens) {
      const key = tok.toLowerCase();
      if (/^(and|with|using|including|skills|technologies|proficient|familiar|experienced)$/i.test(key)) {
        continue;
      }
      const dictMatch = SKILL_DICTIONARY.find(
        (d) => d.name.toLowerCase() === key || d.aliases.includes(key)
      );
      if (dictMatch) {
        if (!map.has(dictMatch.name.toLowerCase())) {
          map.set(dictMatch.name.toLowerCase(), { name: dictMatch.name, category: dictMatch.category });
        }
      } else if (!map.has(key)) {
        map.set(key, { name: tok, category: categoryHint });
      }
    }
  }

  return Array.from(map.values()).slice(0, 35);
}

const INST_RE = /(university|institute|college|school|academy|polytechnic|iit|nit|iiit|vit|bits|mit|stanford|dtu|nsut|iim|rvce|pes|srm|manipal|symbiosis|christ|anna|jadavpur)/i;
const DEGREE_RE = /\b(b\.?tech|m\.?tech|b\.?e\.?|m\.?e\.?|b\.?sc|m\.?sc|b\.?ca|m\.?ca|b\.?ba|m\.?ba|b\.?com|m\.?com|ph\.?d|diploma|bachelor|master|undergraduate|postgraduate|high school|senior secondary|xii)\b/i;

function parseEducations(lines: string[]): ParsedResumeData["educations"] {
  if (!lines || lines.length === 0) return [];
  const educations: ParsedResumeData["educations"] = [];

  let current: ParsedResumeData["educations"][number] | null = null;

  const pushCurrent = () => {
    if (current && (current.institution || current.degree)) {
      if (!current.institution) current.institution = "Not specified";
      if (!current.degree) current.degree = "Degree / Program";
      educations.push(current);
    }
    current = null;
  };

  for (const line of lines) {
    const clean = line.replace(/^[•\-*]\s*/, "").trim();
    if (!clean) continue;

    const cgpaMatch = clean.match(
      /(?:CGPA|GPA|Percentage|Score)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*10|\s*\/\s*4|%)?)/i
    );
    const years = clean.match(/\b(199\d|20[0-3]\d)\b/g);
    const lineGradYear = years ? Number(years[years.length - 1]) : null;

    const hasInst = INST_RE.test(clean);
    const hasDegree = DEGREE_RE.test(clean);

    if (hasInst) {
      if (current && (current.institution || (current.degree && !hasDegree))) {
        pushCurrent();
      }
      const parts = clean.split(/\s*[|–—]\s*/).map((p) => p.trim()).filter(Boolean);
      const instPart = parts.find((p) => INST_RE.test(p)) || parts[0];
      const degPart = parts.find((p) => DEGREE_RE.test(p) && p !== instPart) || (hasDegree ? clean : "");
      if (!current) {
        current = {
          institution: instPart.slice(0, 120),
          degree: degPart.slice(0, 140),
          fieldOfStudy: extractFieldOfStudy(clean),
          graduationYear: lineGradYear,
          cgpa: cgpaMatch ? cgpaMatch[1].replace(/\s+/g, "") : null,
        };
      } else {
        current.institution = instPart.slice(0, 120);
        if (!current.degree && degPart) current.degree = degPart.slice(0, 140);
        if (!current.graduationYear && lineGradYear) current.graduationYear = lineGradYear;
        if (!current.cgpa && cgpaMatch) current.cgpa = cgpaMatch[1].replace(/\s+/g, "");
        if (!current.fieldOfStudy) current.fieldOfStudy = extractFieldOfStudy(clean);
      }
      continue;
    }

    if (hasDegree) {
      if (current && current.degree) {
        pushCurrent();
      }
      const parts = clean.split(/\s*[|–—]\s*/).map((p) => p.trim()).filter(Boolean);
      const degPart = parts.find((p) => DEGREE_RE.test(p)) || parts[0];
      if (!current) {
        current = {
          institution: "",
          degree: degPart.slice(0, 140),
          fieldOfStudy: extractFieldOfStudy(clean),
          graduationYear: lineGradYear,
          cgpa: cgpaMatch ? cgpaMatch[1].replace(/\s+/g, "") : null,
        };
      } else {
        current.degree = degPart.slice(0, 140);
        if (!current.fieldOfStudy) current.fieldOfStudy = extractFieldOfStudy(clean);
        if (!current.graduationYear && lineGradYear) current.graduationYear = lineGradYear;
        if (!current.cgpa && cgpaMatch) current.cgpa = cgpaMatch[1].replace(/\s+/g, "");
      }
      continue;
    }

    if (current) {
      if (!current.graduationYear && lineGradYear) current.graduationYear = lineGradYear;
      if (!current.cgpa && cgpaMatch) current.cgpa = cgpaMatch[1].replace(/\s+/g, "");
      if (!current.fieldOfStudy) current.fieldOfStudy = extractFieldOfStudy(clean);
    }
  }
  pushCurrent();

  if (educations.length === 0 && lines.length > 0) {
    const joined = lines.join("\n");
    const cgpaMatch = joined.match(/(?:CGPA|GPA|Percentage)\s*[:\-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*10|\s*\/\s*4|%)?)/i);
    const years = joined.match(/\b(199\d|20[0-3]\d)\b/g);
    educations.push({
      institution: lines[0].replace(/\|.*$/, "").trim().slice(0, 120),
      degree: lines[1] ? lines[1].replace(/\|.*$/, "").trim().slice(0, 140) : "Not specified",
      fieldOfStudy: extractFieldOfStudy(joined),
      graduationYear: years ? Number(years[years.length - 1]) : null,
      cgpa: cgpaMatch ? cgpaMatch[1].replace(/\s+/g, "") : null,
    });
  }

  return educations.slice(0, 5);
}

function extractFieldOfStudy(text: string): string | null {
  if (/artificial intelligence|ai\s*&?\s*ml|machine learning/i.test(text)) {
    return "Computer Science & AI/ML";
  }
  if (/data science/i.test(text)) return "Data Science";
  if (/computer science|cse\b|computing/i.test(text)) return "Computer Science";
  if (/information technology|\bit\b/i.test(text)) return "Information Technology";
  if (/electronics|ece\b|electrical/i.test(text)) return "Electronics & Electrical Engineering";
  if (/mechanical/i.test(text)) return "Mechanical Engineering";
  if (/finance|commerce|business|economics|management/i.test(text)) return "Business / Finance";
  return null;
}

const ROLE_HINT_RE = /\b(intern|engineer|developer|programmer|analyst|associate|fellow|architect|manager|lead|designer|scientist|researcher|consultant|founder|coordinator|specialist|executive|trainee)\b/i;
const DATE_RANGE_RE = /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+20\d{2}(?:\s*[-–—to]+\s*(?:Present|Current|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+20\d{2}))?|20\d{2}\s*[-–—]\s*(?:Present|Current|20\d{2}))/i;

function parseExperiences(lines: string[]): ParsedResumeData["experiences"] {
  if (!lines || lines.length === 0) return [];
  const items: ParsedResumeData["experiences"] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
      if (items.length > 0) {
        const clean = line.replace(/^[•\-*]\s*/, "").trim();
        items[items.length - 1].description = items[items.length - 1].description
          ? `${items[items.length - 1].description} ${clean}`
          : clean;
      }
      continue;
    }

    const durMatch = line.match(DATE_RANGE_RE);
    const cleanedLine = durMatch ? line.replace(durMatch[0], "").replace(/[\s|–—,-]+$/, "").trim() : line;

    const looksLikeHeader =
      line.length < 130 &&
      (ROLE_HINT_RE.test(line) || /\|/.test(line) || /\s[–—@]\s/.test(line) || Boolean(durMatch));

    if (!looksLikeHeader) {
      if (items.length > 0 && line.length > 20) {
        items[items.length - 1].description = items[items.length - 1].description
          ? `${items[items.length - 1].description} ${line}`
          : line;
      }
      continue;
    }

    const parts = cleanedLine.split(/\s*(?:\||–|—|@|\sat\s|\s-\s)\s*/i).map((p) => p.trim()).filter(Boolean);

    let role = "";
    let company = "";
    let duration = durMatch ? durMatch[1].trim() : null;

    if (parts.length >= 2) {
      if (ROLE_HINT_RE.test(parts[0]) && !ROLE_HINT_RE.test(parts[1])) {
        role = parts[0];
        company = parts[1];
      } else if (ROLE_HINT_RE.test(parts[1]) && !ROLE_HINT_RE.test(parts[0])) {
        company = parts[0];
        role = parts[1];
      } else {
        role = parts[0];
        company = parts[1];
      }
    } else if (parts.length === 1) {
      role = parts[0];
      const next = lines[i + 1];
      if (next && !/^[•\-*]/.test(next) && next.length < 95 && !ROLE_HINT_RE.test(next)) {
        const nextDur = next.match(DATE_RANGE_RE);
        if (!duration && nextDur) duration = nextDur[1].trim();
        const nextClean = nextDur
          ? next.replace(nextDur[0], "").replace(/[\s|–—,-]+$/, "").trim()
          : next.trim();
        if (nextClean) {
          company = nextClean.split(/\s*[|–—]\s*/)[0] || nextClean;
          i += 1;
        }
      }
    }

    if (role || company) {
      items.push({
        company: (company || "Not specified").slice(0, 90),
        role: (role || "Role").slice(0, 90),
        duration,
        description: null,
        isInternship: /\bintern|internship|trainee\b/i.test(`${role} ${line}`),
      });
    }
  }
  return items.slice(0, 6);
}

function parseProjects(lines: string[]): ParsedResumeData["projects"] {
  if (!lines || lines.length === 0) return [];
  const projects: ParsedResumeData["projects"] = [];

  for (const line of lines) {
    if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
      if (projects.length > 0) {
        const clean = line.replace(/^[•\-*]\s*/, "").trim();
        projects[projects.length - 1].description = projects[projects.length - 1].description
          ? `${projects[projects.length - 1].description} ${clean}`
          : clean;
        const extraTech = detectSkills(clean).map((s) => s.name);
        projects[projects.length - 1].techStack = Array.from(
          new Set([...projects[projects.length - 1].techStack, ...extraTech])
        );
      }
      continue;
    }

    if (/^(tech stack|technologies|tools|stack)\s*:/i.test(line) && projects.length > 0) {
      const techOnly = line.replace(/^[^:]+:/, "").trim();
      const extraTech = detectSkills(techOnly, [techOnly]).map((s) => s.name);
      projects[projects.length - 1].techStack = Array.from(
        new Set([...projects[projects.length - 1].techStack, ...extraTech])
      );
      continue;
    }

    if (line.length <= 130) {
      const parts = line.split(/\s*[|–—:]\s*/).filter(Boolean);
      const name = parts[0]?.replace(/^\d+\.\s*/, "").trim();
      if (name && name.length >= 2) {
        const rest = parts.slice(1).join(" - ");
        projects.push({
          name: name.slice(0, 80),
          description: rest || null,
          techStack: detectSkills(line).map((s) => s.name),
        });
      }
    } else if (projects.length > 0) {
      projects[projects.length - 1].description = projects[projects.length - 1].description
        ? `${projects[projects.length - 1].description} ${line}`
        : line;
    }
  }
  return projects.slice(0, 8);
}

function normalizeCandidateName(line: string): string {
  const base = line.split(/\s*[|–—]\s*/)[0].trim();
  if (base === base.toUpperCase() && base.length > 3) {
    return base
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return base;
}

function extractPhone(text: string): string | null {
  const m = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}\b/);
  if (!m) return null;
  const digits = m[0].replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  if (/^(19|20)\d{2}/.test(digits) && digits.length === 8) return null;
  return m[0].trim();
}

export function parseResumeText(rawText: string, engine = "deterministic"): ParsedResumeData {
  const sections = splitSections(rawText);
  const headerLines = sections.header || [];
  const headerText = headerLines.join("\n");

  const emailMatch = rawText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
  const phone = extractPhone(headerText) || extractPhone(rawText.slice(0, 500));

  const githubMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
  const linkedinMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
  const portfolioMatch = rawText.match(/https?:\/\/(?!(?:www\.)?(?:github|linkedin)\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/[^\s)]*)?/i);

  const normalizeUrl = (u?: string | null) => {
    if (!u) return null;
    return /^https?:\/\//i.test(u) ? u : `https://${u}`;
  };

  const nameLine = headerLines.find((l) => {
    const clean = l.trim();
    if (!clean || clean.length < 3 || clean.length > 60) return false;
    if (/@|http|github|linkedin/i.test(clean)) return false;
    if (/^(resume|curriculum vitae|cv|profile|contact)$/i.test(clean)) return false;
    if (/\d{4,}/.test(clean)) return false;
    const base = clean.split(/\s*[|–—]\s*/)[0].trim();
    const words = base.split(/\s+/).filter(Boolean);
    return words.length >= 1 && words.length <= 5 && /^[A-Za-z.'\-\s]+$/.test(base);
  });

  const fullName = nameLine ? normalizeCandidateName(nameLine) : null;

  const skills = detectSkills(rawText, sections.skills || []);
  const educations = parseEducations(sections.education || []);
  const experiences = parseExperiences(sections.experience || []);
  const projects = parseProjects(sections.projects || []);

  const certifications = (sections.certifications || [])
    .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
    .filter((l) => l.length > 3)
    .slice(0, 10);

  const achievements = (sections.achievements || [])
    .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
    .filter((l) => l.length > 4)
    .slice(0, 8);

  const careerInterests = Array.from(
    new Set(
      (sections.interests || [])
        .flatMap((l) => l.replace(/^[•\-*]\s*/, "").split(/[,|•;/]+/))
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 45)
    )
  ).slice(0, 10);

  const skillNames = new Set(skills.map((s) => s.name));
  const corpusLower = rawText.toLowerCase();

  const suggestedInterestsSet = new Set<string>();
  const suggestedDomainsSet = new Set<string>();
  const suggestedRolesSet = new Set<string>();

  if (
    skillNames.has("Generative AI") ||
    skillNames.has("RAG") ||
    skillNames.has("LangChain") ||
    skillNames.has("LangGraph") ||
    skillNames.has("PyTorch") ||
    skillNames.has("TensorFlow") ||
    skillNames.has("Hugging Face") ||
    skillNames.has("Machine Learning") ||
    skillNames.has("Deep Learning") ||
    /\b(machine learning|artificial intelligence|llm|neural|nlp|computer vision)\b/i.test(corpusLower)
  ) {
    suggestedInterestsSet.add("AI/ML");
    suggestedInterestsSet.add("Generative AI");
    suggestedDomainsSet.add("AI/ML");
    suggestedRolesSet.add("AI Engineer Intern");
    suggestedRolesSet.add("ML Engineer Intern");
  }

  if (
    skillNames.has("Node.js") ||
    skillNames.has("FastAPI") ||
    skillNames.has("Django") ||
    skillNames.has("Flask") ||
    skillNames.has("Spring Boot") ||
    skillNames.has("Go") ||
    skillNames.has("Rust") ||
    skillNames.has("PostgreSQL") ||
    skillNames.has("MySQL") ||
    skillNames.has("MongoDB") ||
    skillNames.has("Kafka") ||
    skillNames.has("Kubernetes") ||
    skillNames.has("Docker") ||
    /\b(backend|microservices|distributed systems|api|server|database)\b/i.test(corpusLower)
  ) {
    suggestedInterestsSet.add("Backend Engineering");
    if (skillNames.has("Kafka") || skillNames.has("Kubernetes") || skillNames.has("Go") || skillNames.has("Rust")) {
      suggestedInterestsSet.add("Distributed Systems");
    }
    suggestedDomainsSet.add("SaaS");
    suggestedDomainsSet.add("B2B Technology");
    suggestedRolesSet.add("Backend Developer Intern");
  }

  if (
    skillNames.has("React.js") ||
    skillNames.has("Next.js") ||
    skillNames.has("Vue.js") ||
    skillNames.has("Angular") ||
    skillNames.has("Svelte") ||
    skillNames.has("TypeScript") ||
    skillNames.has("Tailwind CSS")
  ) {
    suggestedInterestsSet.add("Full-Stack Development");
    suggestedDomainsSet.add("SaaS");
    suggestedRolesSet.add("Full Stack Developer Intern");
  }

  if (skillNames.has("Flutter") || skillNames.has("React Native") || skillNames.has("Kotlin") || skillNames.has("Swift")) {
    suggestedInterestsSet.add("Mobile Engineering");
    suggestedDomainsSet.add("Consumer Tech");
    suggestedRolesSet.add("Mobile Developer Intern");
  }

  if (/\b(fintech|payment|ledger|payout|banking|upi|wallet|credit|trading)\b/i.test(corpusLower)) {
    suggestedInterestsSet.add("Fintech Infrastructure");
    suggestedDomainsSet.add("Fintech");
  }
  if (/\b(health|medical|clinical|patient|triage|hospital|bio|pharma|diagnostic)\b/i.test(corpusLower)) {
    suggestedInterestsSet.add("Health Informatics");
    suggestedDomainsSet.add("Healthtech");
  }
  if (/\b(edtech|learning|student|course|classroom|curriculum|tutor)\b/i.test(corpusLower)) {
    suggestedDomainsSet.add("Edtech");
  }
  if (/\b(ecommerce|e-commerce|marketplace|cart|checkout|retail|shopify|inventory)\b/i.test(corpusLower)) {
    suggestedDomainsSet.add("E-commerce");
  }
  if (/\b(climate|solar|battery|ev|carbon|sustainability|energy|grid)\b/i.test(corpusLower)) {
    suggestedDomainsSet.add("Climate Tech");
  }
  if (/\b(devtools|developer tool|ide|sdk|cli|compiler|observability|ci\/cd|kubernetes|terraform)\b/i.test(corpusLower)) {
    suggestedInterestsSet.add("Developer Tools");
    suggestedDomainsSet.add("Developer Tools");
  }
  if (suggestedRolesSet.size === 0 && (skills.length > 0 || projects.length > 0 || experiences.length > 0)) {
    suggestedRolesSet.add("Software Engineer Intern");
  } else if (skills.length > 0) {
    suggestedRolesSet.add("Software Engineer Intern");
  }

  const existingInterestLower = new Set(careerInterests.map((x) => x.toLowerCase()));
  const suggestedInterests = Array.from(suggestedInterestsSet)
    .filter((s) => !existingInterestLower.has(s.toLowerCase()))
    .slice(0, 8);
  const suggestedDomains = Array.from(suggestedDomainsSet).slice(0, 5);
  const suggestedRoles = Array.from(suggestedRolesSet).slice(0, 6);

  const locMatch = headerText.match(
    /\b(Bengaluru|Bangalore|Mumbai|New Delhi|Delhi|NCR|Gurugram|Gurgaon|Hyderabad|Pune|Chennai|Noida|Kolkata|Ahmedabad|Jaipur|Indore|Bhopal|Kochi|Chandigarh|Surat|India|Remote)\b/i
  );

  const headlineLine = headerLines.find(
    (l) =>
      l !== nameLine &&
      !/@|http|\+?\d{7,}/i.test(l) &&
      l.length >= 6 &&
      l.length <= 100 &&
      !locMatch?.[0]?.toLowerCase().includes(l.toLowerCase())
  );

  const bio = (sections.summary || []).join(" ").slice(0, 600) || null;

  const reviewFlags: string[] = [];
  if (!fullName) reviewFlags.push("Full name could not be detected cleanly — please verify.");
  if (!emailMatch) reviewFlags.push("No email address found in this resume — enter your email before final save.");
  if (!phone) reviewFlags.push("Phone number not mentioned in resume (left empty).");
  if (educations.length === 0) reviewFlags.push("Education section could not be parsed — add your college/degree manually.");
  if (skills.length === 0) reviewFlags.push("No technical skills detected automatically — add your skills manually.");
  if (experiences.length === 0) reviewFlags.push("No work experience or internships section found.");
  if (projects.length === 0) reviewFlags.push("No projects section found.");
  if (careerInterests.length === 0) reviewFlags.push("No explicit Interests section found — select or add interests in Step 04.");

  return {
    rawText,
    engine,
    fullName,
    email: emailMatch ? emailMatch[0] : null,
    phone,
    location: locMatch ? locMatch[1] : null,
    headline: headlineLine ? headlineLine.trim() : null,
    githubUrl: normalizeUrl(githubMatch?.[0]),
    linkedinUrl: normalizeUrl(linkedinMatch?.[0]),
    portfolioUrl: normalizeUrl(portfolioMatch?.[0]),
    bio,
    educations,
    skills,
    experiences,
    projects,
    certifications,
    achievements,
    careerInterests,
    suggestedInterests,
    preferredRoles: [],
    suggestedRoles,
    suggestedDomains,
    reviewFlags,
  };
}
