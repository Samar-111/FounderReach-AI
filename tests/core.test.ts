import { describe, it, expect } from "vitest";
import { computeFounderMatch, computeCosineSimilarity } from "../src/lib/matching";
import { parseResumeText } from "../src/lib/resume-parser";
import { generatePersonalizedColdEmail } from "../src/lib/email-generator";
import { verifyEmailTechnicalChecks } from "../src/lib/email-verification";

describe("FounderReach AI Core Engine", () => {
  it("computes deterministic, explainable founder match scores out of 100", () => {
    const user = {
      location: "India",
      careerInterests: ["AI/ML", "Generative AI", "LLM Applications", "Backend Engineering"],
      preferredDomains: ["AI/ML", "SaaS", "Developer Tools"],
      preferredRoles: ["AI Engineer Intern", "Backend Developer Intern"],
      preferredLocations: ["India", "Bengaluru"],
      preferredStages: ["Early", "Seed"],
      skills: [
        { name: "Python", category: "Language" },
        { name: "TypeScript", category: "Language" },
        { name: "Next.js", category: "Framework" },
        { name: "FastAPI", category: "Framework" },
        { name: "RAG", category: "AI/ML" },
        { name: "LangChain", category: "AI/ML" },
        { name: "Docker", category: "Cloud" },
      ],
      experiences: [
        { company: "Ethnus", role: "MERN Stack Intern", description: "Built full-stack REST APIs" },
      ],
      projects: [
        {
          name: "VibeCode",
          description: "AI-powered web IDE with LLM workflows",
          techStack: ["Next.js", "TypeScript", "Generative AI"],
        },
      ],
    };

    const aiStartup = {
      name: "Clueso",
      oneLiner: "AI platform turning screen recordings into studio videos and docs",
      description: "Generative AI SaaS product built in Bengaluru for developer & customer workflows.",
      industry: "AI/ML",
      subindustry: "Generative AI",
      tags: ["Generative AI", "SaaS"],
      headquarters: "Bengaluru, KA, India",
      stage: "YC W23",
      careersPage: "https://www.ycombinator.com/companies/clueso/jobs",
    };

    const founder = {
      name: "Prajwal Prakash",
      designation: "Co-Founder & CTO",
      background: "CTO at Clueso. CS grad from IIT Madras, interned at Adobe AI.",
    };

    const m1 = computeFounderMatch(user, aiStartup, founder);
    const m2 = computeFounderMatch(user, aiStartup, founder);

    expect(m1.totalScore).toBe(m2.totalScore);
    expect(m1.totalScore).toBeGreaterThanOrEqual(70);
    expect(m1.totalScore).toBeLessThanOrEqual(100);
    expect(
      m1.skillScore + m1.domainScore + m1.experienceScore + m1.roleScore + m1.locationStageScore
    ).toBe(m1.totalScore);
    expect(m1.reasons.length).toBeGreaterThanOrEqual(3);
    expect(m1.overlapFacts.matchedSkills.length).toBeGreaterThan(0);
  });

  it("computes TF-IDF cosine similarity accurately", () => {
    const high = computeCosineSimilarity(
      "python fastapi langchain rag generative ai developer ide",
      "generative ai developer tools python rag platform"
    );
    const low = computeCosineSimilarity(
      "python fastapi langchain rag",
      "solar microgrid agricultural tractor logistics"
    );
    expect(high).toBeGreaterThan(low);
  });

  it("extracts structured fields from resume text without inventing missing info", () => {
    const sample = `
Samar Anand
samar.test@example.edu | India
https://github.com/Samar-111

EDUCATION
VIT Bhopal University
B.Tech Computer Science and Engineering (AI & ML) | 2027 | CGPA: 8.63/10

SKILLS
Python, TypeScript, React.js, Next.js, FastAPI, Docker, RAG, LangChain

PROJECTS
VibeCode: AI-powered web IDE built with Next.js and TypeScript
MedQueue AI: AI-assisted emergency triage queue using Python and FastAPI

EXPERIENCE
Ethnus | MERN Stack Intern
• Developed full-stack REST APIs with MongoDB and Node.js
`;
    const parsed = parseResumeText(sample);
    expect(parsed.fullName).toBe("Samar Anand");
    expect(parsed.email).toBe("samar.test@example.edu");
    expect(parsed.githubUrl).toBe("https://github.com/Samar-111");
    expect(parsed.linkedinUrl).toBeNull();
    expect(parsed.educations[0]?.institution).toContain("VIT Bhopal");
    expect(parsed.educations[0]?.cgpa).toBe("8.63/10");
    expect(parsed.skills.map((s) => s.name)).toContain("FastAPI");
    expect(parsed.projects.length).toBeGreaterThanOrEqual(2);
    expect(parsed.experiences.length).toBeGreaterThanOrEqual(1);
  });

  it("generates factually grounded cold emails within target word length", async () => {
    const result = await generatePersonalizedColdEmail(
      {
        fullName: "Samar Anand",
        institution: "VIT Bhopal University",
        degree: "B.Tech CSE (AI & ML)",
        graduationYear: 2027,
        skills: ["Python", "Next.js", "TypeScript", "RAG"],
        projects: [{ name: "VibeCode", description: "AI-powered web IDE" }],
        experiences: [{ role: "MERN Stack Intern", company: "Ethnus" }],
        preferredRoles: ["AI Engineer Intern"],
        careerInterests: ["Generative AI"],
      },
      {
        founderName: "Akash Anand",
        designation: "Co-Founder & CEO",
        background: "Co-founder & CEO at Clueso.",
        companyName: "Clueso",
        companyOneLiner: "AI platform turning screen recordings into videos and docs",
        companyDescription: "AI video and documentation automation.",
        industry: "AI/ML",
        headquarters: "Bengaluru, KA, India",
      },
      {
        matchedSkills: ["Python", "Next.js", "TypeScript"],
        matchedDomains: ["AI/ML"],
        matchedProjects: ["VibeCode"],
        matchedExperiences: ["MERN Stack Intern (Ethnus)"],
        locationMatch: "Bengaluru, KA, India",
        founderHighlight: null,
        semanticSimilarity: 0.32,
      },
      "concise"
    );

    expect(result.subject).toContain("Clueso");
    expect(result.body).toContain("Hi Akash");
    expect(result.body).toContain("VibeCode");
    expect(result.body).toContain("VIT Bhopal University");
    expect(result.wordCount).toBeGreaterThanOrEqual(65);
    expect(result.wordCount).toBeLessThanOrEqual(145);
    expect(result.factsUsed.length).toBeGreaterThanOrEqual(3);
  });

  it("flags invalid syntax and disposable email domains accurately", async () => {
    const badSyntax = await verifyEmailTechnicalChecks("not-an-email");
    expect(badSyntax.syntaxValid).toBe(false);
    expect(badSyntax.mxValid).toBe(false);

    const disposable = await verifyEmailTechnicalChecks("test@mailinator.com");
    expect(disposable.syntaxValid).toBe(true);
    expect(disposable.disposable).toBe(true);
  });

  it("extracts completely distinct resumes independently without cross-resume contamination", () => {
    const resumeB = `
PRIYA NAIR
priya.nair@iiith.ac.in | +91 98450 11223 | Hyderabad
https://linkedin.com/in/priyanair-dev

EDUCATION
IIIT Hyderabad
M.Tech Computer Science | 2026 | GPA: 9.2/10

TECHNICAL SKILLS
Go, Rust, Kubernetes, PostgreSQL, Kafka, Docker, AWS

WORK EXPERIENCE
Backend Engineering Intern | Razorpay | May 2025 - Aug 2025
- Built low-latency payout reconciliation pipelines in Go and Kafka

PROJECTS
FinStream: Real-time ledger settlement engine using Rust, PostgreSQL, and Kafka

CERTIFICATIONS
AWS Certified Solutions Architect - Associate

AREAS OF INTEREST
Distributed Systems, Fintech Infrastructure
`;
    const parsedB = parseResumeText(resumeB);
    expect(parsedB.fullName).toBe("Priya Nair");
    expect(parsedB.email).toBe("priya.nair@iiith.ac.in");
    expect(parsedB.phone).toBe("+91 98450 11223");
    expect(parsedB.location).toBe("Hyderabad");
    expect(parsedB.linkedinUrl).toBe("https://linkedin.com/in/priyanair-dev");
    expect(parsedB.githubUrl).toBeNull();
    expect(parsedB.educations[0]?.institution).toContain("IIIT Hyderabad");
    expect(parsedB.educations[0]?.degree).toContain("M.Tech Computer Science");
    expect(parsedB.skills.map((s) => s.name)).toEqual(
      expect.arrayContaining(["Go", "Rust", "Kubernetes", "PostgreSQL", "Kafka"])
    );
    expect(parsedB.experiences[0]?.company).toBe("Razorpay");
    expect(parsedB.projects[0]?.name).toBe("FinStream");
    expect(parsedB.certifications).toContain("AWS Certified Solutions Architect - Associate");
    expect(parsedB.careerInterests).toEqual(
      expect.arrayContaining(["Distributed Systems", "Fintech Infrastructure"])
    );
    expect(parsedB.suggestedDomains).toContain("Fintech");
    expect(parsedB.suggestedDomains).not.toContain("AI/ML");
    expect(JSON.stringify(parsedB)).not.toMatch(/Samar|VIT Bhopal|Ethnus|VibeCode|MedQueue/i);

    const resumeC = `
Arjun Verma
arjun.verma@outlook.com

EDUCATION
Pune Institute of Computer Technology
B.E. Information Technology | 2025

SKILLS
Java, Spring Boot, MySQL
`;
    const parsedC = parseResumeText(resumeC);
    expect(parsedC.fullName).toBe("Arjun Verma");
    expect(parsedC.phone).toBeNull();
    expect(parsedC.location).toBeNull();
    expect(parsedC.experiences).toHaveLength(0);
    expect(parsedC.projects).toHaveLength(0);
    expect(parsedC.certifications).toHaveLength(0);
    expect(parsedC.careerInterests).toHaveLength(0);
    expect(parsedC.suggestedInterests).toContain("Backend Engineering");
    expect(parsedC.suggestedDomains).toContain("SaaS");
    expect(parsedC.suggestedDomains).not.toContain("AI/ML");
    expect(parsedC.reviewFlags.length).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(parsedC)).not.toMatch(/Samar|Priya|VIT Bhopal|IIIT Hyderabad|VibeCode/i);
  });
});
