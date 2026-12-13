import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { generatePersonalizedColdEmail } from "../src/lib/email-generator";
import { computeFounderMatch } from "../src/lib/matching";

const prisma = new PrismaClient();

interface SeedFounder {
  name: string;
  designation: string;
  background: string;
  linkedin_url: string | null;
  twitter_url: string | null;
  email: string | null;
  email_status: string;
  email_method: string;
  mx_valid: boolean;
  syntax_valid: boolean;
  disposable: boolean;
  source_url: string;
}

interface SeedStartup {
  name: string;
  slug: string;
  description: string;
  one_liner: string;
  industry: string;
  subindustry: string;
  tags: string[];
  website: string | null;
  domain: string | null;
  headquarters: string;
  founded_year: number | null;
  stage: string | null;
  batch: string | null;
  team_size: number | null;
  careers_page: string | null;
  linkedin_url: string | null;
  source_url: string;
  public_emails: string[];
  mx_valid: boolean;
  founders: SeedFounder[];
}

function calcCompleteness(s: SeedStartup): number {
  const checks = [
    Boolean(s.name),
    Boolean(s.description),
    Boolean(s.industry),
    Boolean(s.website),
    Boolean(s.headquarters),
    Boolean(s.founded_year),
    Boolean(s.stage && s.stage !== "Not publicly available"),
    Boolean(s.careers_page),
    s.founders.some((f) => Boolean(f.linkedin_url)),
    s.public_emails.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

const DEFAULT_SKILLS: Array<{ name: string; category: string }> = [
  { name: "C++", category: "Language" },
  { name: "Python", category: "Language" },
  { name: "JavaScript", category: "Language" },
  { name: "TypeScript", category: "Language" },
  { name: "SQL", category: "Language" },
  { name: "React.js", category: "Framework" },
  { name: "Next.js", category: "Framework" },
  { name: "Node.js", category: "Framework" },
  { name: "Express.js", category: "Framework" },
  { name: "FastAPI", category: "Framework" },
  { name: "MongoDB", category: "Database" },
  { name: "PostgreSQL", category: "Database" },
  { name: "MySQL", category: "Database" },
  { name: "Docker", category: "Cloud" },
  { name: "AWS", category: "Cloud" },
  { name: "REST APIs", category: "Technical" },
  { name: "Machine Learning", category: "AI/ML" },
  { name: "RAG", category: "AI/ML" },
  { name: "LangChain", category: "AI/ML" },
  { name: "LangGraph", category: "AI/ML" },
];

async function main() {
  const dataPath = path.join(process.cwd(), "data", "indian_startups.json");
  const startups: SeedStartup[] = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  console.log(`Seeding ${startups.length} Indian startups...`);

  await prisma.followUp.deleteMany();
  await prisma.outreach.deleteMany();
  await prisma.emailDraft.deleteMany();
  await prisma.savedFounder.deleteMany();
  await prisma.match.deleteMany();
  await prisma.founderEmail.deleteMany();
  await prisma.founderSource.deleteMany();
  await prisma.founder.deleteMany();
  await prisma.startup.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.project.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.education.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();

  const careerInterests = [
    "Backend Engineering",
    "Software Development",
    "AI/ML",
    "Generative AI",
    "LLM Applications",
    "Full-Stack Development",
    "AI-powered products",
  ];
  const preferredDomains = ["AI/ML", "SaaS", "Developer Tools", "Fintech", "Healthtech"];
  const preferredRoles = [
    "Software Engineer Intern",
    "Backend Developer Intern",
    "Full Stack Developer Intern",
    "AI Engineer Intern",
  ];
  const preferredLocations = ["India", "Bengaluru", "Remote", "Gurugram", "Mumbai", "Hyderabad"];
  const preferredStages = ["Early", "Seed", "Growth"];

  const user = await prisma.user.create({
    data: {
      email: "samar.anand@vitbhopal.ac.in",
      name: "Samar Anand",
      profile: {
        create: {
          fullName: "Samar Anand",
          email: "samar.anand@vitbhopal.ac.in",
          location: "India",
          headline: "B.Tech CSE (AI & ML) '27 | Full-Stack & GenAI Builder",
          bio: "Computer Science (AI & ML) undergraduate at VIT Bhopal University building full-stack products, AI-powered developer tools, and RAG/LangGraph applications.",
          githubUrl: "https://github.com/Samar-111",
          linkedinUrl: "",
          preferredDomains: JSON.stringify(preferredDomains),
          preferredRoles: JSON.stringify(preferredRoles),
          preferredLocations: JSON.stringify(preferredLocations),
          preferredStages: JSON.stringify(preferredStages),
          careerInterests: JSON.stringify(careerInterests),
          achievements: JSON.stringify([
            "Built 4 end-to-end AI & Full-Stack systems including VibeCode and MedQueue AI",
          ]),
          onboardingComplete: true,
          educations: {
            create: [
              {
                institution: "VIT Bhopal University",
                degree: "B.Tech Computer Science and Engineering (Artificial Intelligence and Machine Learning)",
                fieldOfStudy: "Artificial Intelligence and Machine Learning",
                graduationYear: 2027,
                cgpa: "8.63/10",
              },
            ],
          },
          experiences: {
            create: [
              {
                company: "Ethnus",
                role: "MERN Stack Intern",
                duration: "Internship",
                description: "Built full-stack web applications using MongoDB, Express.js, React.js, and Node.js with RESTful APIs.",
                isInternship: true,
              },
              {
                company: "ServiceNow",
                role: "Virtual Internship",
                duration: "Virtual Program",
                description: "Completed enterprise workflow automation and platform administration modules.",
                isInternship: true,
              },
            ],
          },
          projects: {
            create: [
              {
                name: "VibeCode",
                description: "AI-powered web IDE with intelligent code assistance and real-time workspace execution.",
                techStack: JSON.stringify(["Next.js", "TypeScript", "Node.js", "Generative AI", "Docker"]),
              },
              {
                name: "MedQueue AI",
                description: "AI-assisted emergency triage queue for prioritizing patient intake and clinical routing.",
                techStack: JSON.stringify(["Python", "FastAPI", "React.js", "Machine Learning", "PostgreSQL"]),
              },
              {
                name: "Nexus Cart",
                description: "Voice-powered intelligent shopping assistant enabling conversational product discovery.",
                techStack: JSON.stringify(["React.js", "Node.js", "RAG", "LangChain", "MongoDB"]),
              },
              {
                name: "CartPilot AI",
                description: "AI-driven commerce workflow assistant optimizing product recommendations and checkout flows.",
                techStack: JSON.stringify(["TypeScript", "Next.js", "LangGraph", "Python", "REST APIs"]),
              },
            ],
          },
          skills: {
            create: DEFAULT_SKILLS,
          },
        },
      },
    },
    include: {
      profile: {
        include: { educations: true, experiences: true, projects: true, skills: true },
      },
    },
  });

  const createdFounders: Array<{
    founderId: string;
    founderName: string;
    designation: string;
    background: string;
    companyName: string;
    oneLiner: string;
    description: string;
    industry: string;
    headquarters: string;
    matchScore: number;
    overlapFacts: ReturnType<typeof computeFounderMatch>["overlapFacts"];
  }> = [];

  const matchUserInput = {
    location: "India",
    careerInterests,
    preferredDomains,
    preferredRoles,
    preferredLocations,
    preferredStages,
    skills: DEFAULT_SKILLS,
    experiences: user.profile!.experiences,
    projects: user.profile!.projects.map((p) => ({
      name: p.name,
      description: p.description,
      techStack: JSON.parse(p.techStack) as string[],
    })),
  };

  const matchRows: Array<{
    userId: string;
    founderId: string;
    totalScore: number;
    skillScore: number;
    domainScore: number;
    experienceScore: number;
    roleScore: number;
    locationStageScore: number;
    semanticScore: number;
    primaryConnection: string;
    reasons: string;
    overlapFacts: string;
  }> = [];

  for (const s of startups) {
    const startup = await prisma.startup.create({
      data: {
        name: s.name,
        slug: s.slug,
        oneLiner: s.one_liner || null,
        description: s.description,
        industry: s.industry,
        subindustry: s.subindustry || null,
        tags: JSON.stringify(s.tags || []),
        website: s.website,
        domain: s.domain,
        headquarters: s.headquarters,
        foundedYear: s.founded_year,
        stage: s.stage,
        batch: s.batch,
        teamSize: s.team_size,
        careersPage: s.careers_page,
        linkedinUrl: s.linkedin_url,
        sourceUrl: s.source_url,
        mxValid: s.mx_valid,
        completeness: calcCompleteness(s),
      },
    });

    for (const f of s.founders) {
      const founder = await prisma.founder.create({
        data: {
          startupId: startup.id,
          name: f.name,
          designation: f.designation,
          background: f.background,
          linkedinUrl: f.linkedin_url,
          twitterUrl: f.twitter_url,
          sourceUrl: f.source_url,
          sources: {
            create: [
              {
                sourceName: "Y Combinator Public Directory",
                sourceUrl: f.source_url,
              },
              ...(s.website
                ? [{ sourceName: "Official Company Website", sourceUrl: s.website }]
                : []),
            ],
          },
          emails: {
            create: [
              {
                email: f.email,
                status: f.email_status,
                method: f.email_method,
                syntaxValid: f.syntax_valid,
                mxValid: f.mx_valid,
                disposable: f.disposable,
                sourceUrl: f.email_status.startsWith("Publicly") ? s.website : f.source_url,
              },
            ],
          },
        },
      });

      const matchRes = computeFounderMatch(
        matchUserInput,
        {
          name: s.name,
          oneLiner: s.one_liner,
          description: s.description,
          industry: s.industry,
          subindustry: s.subindustry,
          tags: s.tags,
          headquarters: s.headquarters,
          stage: s.stage,
          careersPage: s.careers_page,
        },
        {
          name: f.name,
          designation: f.designation,
          background: f.background,
        }
      );

      matchRows.push({
        userId: user.id,
        founderId: founder.id,
        totalScore: matchRes.totalScore,
        skillScore: matchRes.skillScore,
        domainScore: matchRes.domainScore,
        experienceScore: matchRes.experienceScore,
        roleScore: matchRes.roleScore,
        locationStageScore: matchRes.locationStageScore,
        semanticScore: matchRes.semanticScore,
        primaryConnection: matchRes.primaryConnection,
        reasons: JSON.stringify(matchRes.reasons),
        overlapFacts: JSON.stringify(matchRes.overlapFacts),
      });

      createdFounders.push({
        founderId: founder.id,
        founderName: f.name,
        designation: f.designation,
        background: f.background,
        companyName: s.name,
        oneLiner: s.one_liner,
        description: s.description,
        industry: s.industry,
        headquarters: s.headquarters,
        matchScore: matchRes.totalScore,
        overlapFacts: matchRes.overlapFacts,
      });
    }
  }

  if (matchRows.length > 0) {
    await prisma.match.createMany({ data: matchRows });
  }

  createdFounders.sort((a, b) => b.matchScore - a.matchScore);
  const seenCompanies = new Set<string>();
  const top3: typeof createdFounders = [];
  for (const cf of createdFounders) {
    if (!seenCompanies.has(cf.companyName)) {
      seenCompanies.add(cf.companyName);
      top3.push(cf);
    }
    if (top3.length >= 3) break;
  }

  for (let i = 0; i < top3.length; i++) {
    const target = top3[i];
    await prisma.savedFounder.create({
      data: {
        userId: user.id,
        founderId: target.founderId,
        note: `Top ranked ${target.industry} match (${target.matchScore}/100).`,
      },
    });

    const gen = await generatePersonalizedColdEmail(
      {
        fullName: "Samar Anand",
        institution: "VIT Bhopal University",
        degree: "B.Tech CSE (AI & ML)",
        graduationYear: 2027,
        skills: DEFAULT_SKILLS.map((s) => s.name),
        projects: user.profile!.projects.map((p) => ({ name: p.name, description: p.description })),
        experiences: user.profile!.experiences,
        preferredRoles,
        careerInterests,
      },
      {
        founderName: target.founderName,
        designation: target.designation,
        background: target.background,
        companyName: target.companyName,
        companyOneLiner: target.oneLiner,
        companyDescription: target.description,
        industry: target.industry,
        headquarters: target.headquarters,
      },
      target.overlapFacts,
      "concise"
    );

    const status = i === 0 ? "Reviewed" : "Draft";
    const draft = await prisma.emailDraft.create({
      data: {
        userId: user.id,
        founderId: target.founderId,
        subject: gen.subject,
        body: gen.body,
        highlightedLine: gen.highlightedLine,
        factsUsed: JSON.stringify(gen.factsUsed),
        generationEngine: gen.generationEngine,
        tone: "concise",
        reviewed: i === 0,
        status,
      },
    });

    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + (i + 3));

    await prisma.outreach.create({
      data: {
        userId: user.id,
        founderId: target.founderId,
        draftId: draft.id,
        subject: gen.subject,
        status,
        notes: i === 0 ? "Reviewed personalization and project link; ready for manual copy/test." : "Initial generated draft saved for review.",
        followUpDate,
      },
    });
  }

  console.log(`Seed complete! Startups: ${startups.length}, Founders: ${createdFounders.length}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
