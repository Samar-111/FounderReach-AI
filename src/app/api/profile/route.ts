import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  computeProfileCompletion,
  getActiveUser,
  isDemoProfile,
  safeJsonParse,
  SESSION_COOKIE,
} from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const ProfileUpdateSchema = z.object({
  fullName: z.string().max(120).optional().default(""),
  email: z.string().max(160).optional().default(""),
  phone: z.string().max(40).optional().nullable(),
  location: z.string().max(120).optional().default(""),
  headline: z.string().max(200).optional().nullable(),
  bio: z.string().max(2500).optional().nullable(),
  githubUrl: z.string().max(300).optional().nullable(),
  linkedinUrl: z.string().max(300).optional().nullable(),
  portfolioUrl: z.string().max(300).optional().nullable(),
  preferredDomains: z.array(z.string()).default([]),
  preferredRoles: z.array(z.string()).default([]),
  preferredLocations: z.array(z.string()).default([]),
  preferredStages: z.array(z.string()).default([]),
  careerInterests: z.array(z.string()).default([]),
  suggestedInterests: z.array(z.string()).default([]),
  suggestedRoles: z.array(z.string()).default([]),
  suggestedDomains: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
  resumeFileName: z.string().optional().nullable(),
  resumeText: z.string().optional().nullable(),
  onboardingComplete: z.boolean().optional(),
  clearDrafts: z.boolean().optional(),
  ensureIsolatedSession: z.boolean().optional(),
  skipRecompute: z.boolean().optional(),
  educations: z
    .array(
      z.object({
        institution: z.string().min(1),
        degree: z.string().min(1),
        fieldOfStudy: z.string().optional().nullable(),
        graduationYear: z.number().int().min(1980).max(2040).optional().nullable(),
        cgpa: z.string().optional().nullable(),
      })
    )
    .default([]),
  experiences: z
    .array(
      z.object({
        company: z.string().min(1),
        role: z.string().min(1),
        duration: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        isInternship: z.boolean().default(true),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().min(1),
        description: z.string().optional().nullable(),
        techStack: z.array(z.string()).default([]),
        url: z.string().optional().nullable(),
      })
    )
    .default([]),
  skills: z
    .array(
      z.object({
        name: z.string().min(1),
        category: z.string().default("Technical"),
      })
    )
    .default([]),
});

function attachSessionCookie(res: NextResponse, userId: string) {
  res.cookies.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function GET() {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const p = user.profile;
    return NextResponse.json(
      {
        id: p.id,
        userId: user.id,
        isDemo: isDemoProfile(user),
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        location: p.location,
        headline: p.headline,
        bio: p.bio,
        githubUrl: p.githubUrl,
        linkedinUrl: p.linkedinUrl,
        portfolioUrl: p.portfolioUrl,
        preferredDomains: safeJsonParse<string[]>(p.preferredDomains, []),
        preferredRoles: safeJsonParse<string[]>(p.preferredRoles, []),
        preferredLocations: safeJsonParse<string[]>(p.preferredLocations, []),
        preferredStages: safeJsonParse<string[]>(p.preferredStages, []),
        careerInterests: safeJsonParse<string[]>(p.careerInterests, []),
        suggestedInterests: safeJsonParse<string[]>(p.suggestedInterests, []),
        suggestedRoles: safeJsonParse<string[]>(p.suggestedRoles, []),
        suggestedDomains: safeJsonParse<string[]>(p.suggestedDomains, []),
        achievements: safeJsonParse<string[]>(p.achievements, []),
        certifications: safeJsonParse<string[]>(p.certifications, []),
        resumeFileName: p.resumeFileName,
        onboardingComplete: p.onboardingComplete,
        completion: computeProfileCompletion(p),
        educations: p.educations,
        experiences: p.experiences,
        projects: p.projects.map((proj) => ({
          ...proj,
          techStack: safeJsonParse<string[]>(proj.techStack, []),
        })),
        skills: p.skills,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const activeUser = await getActiveUser();
    if (!activeUser || !activeUser.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Validation failed";
      return NextResponse.json(
        { error: firstIssue, issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isFinalSave = data.onboardingComplete === true;
    const cleanFullName = data.fullName.trim();
    const cleanEmail = data.email.trim().toLowerCase();

    if (isFinalSave) {
      if (cleanFullName.length < 2) {
        return NextResponse.json(
          { error: "Full name is required before saving your profile." },
          { status: 400 }
        );
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return NextResponse.json(
          { error: "Please enter a valid email address before saving your profile." },
          { status: 400 }
        );
      }
    }

    const uniqueSkills = Array.from(
      new Map(data.skills.map((s) => [s.name.trim().toLowerCase(), s])).values()
    );

    let targetUserId = activeUser.id;
    let targetProfileId = activeUser.profile.id;
    let switchedSession = false;

    if (data.ensureIsolatedSession && isDemoProfile(activeUser)) {
      const sessionEmail = `onboarding-${crypto.randomUUID()}@session.local`;
      const created = await prisma.user.create({
        data: {
          name: cleanFullName || "Candidate",
          email: sessionEmail,
          profile: {
            create: {
              fullName: cleanFullName,
              email: cleanEmail,
              phone: data.phone ? data.phone.trim() : null,
              location: data.location.trim(),
              headline: data.headline?.trim() || null,
              bio: data.bio?.trim() || null,
              githubUrl: data.githubUrl?.trim() || null,
              linkedinUrl: data.linkedinUrl?.trim() || null,
              portfolioUrl: data.portfolioUrl?.trim() || null,
              preferredDomains: JSON.stringify(data.preferredDomains),
              preferredRoles: JSON.stringify(data.preferredRoles),
              preferredLocations: JSON.stringify(data.preferredLocations),
              preferredStages: JSON.stringify(data.preferredStages),
              careerInterests: JSON.stringify(data.careerInterests),
              suggestedInterests: JSON.stringify(data.suggestedInterests),
              suggestedRoles: JSON.stringify(data.suggestedRoles),
              suggestedDomains: JSON.stringify(data.suggestedDomains),
              achievements: JSON.stringify(data.achievements),
              certifications: JSON.stringify(data.certifications),
              resumeFileName: data.resumeFileName ?? null,
              resumeText: data.resumeText ?? null,
              onboardingComplete: data.onboardingComplete ?? false,
            },
          },
        },
        include: { profile: true },
      });

      targetUserId = created.id;
      targetProfileId = created.profile!.id;
      switchedSession = true;

      const childOps = [
        ...(data.educations.length > 0
          ? [
              prisma.education.createMany({
                data: data.educations.map((e) => ({
                  profileId: targetProfileId,
                  institution: e.institution.trim(),
                  degree: e.degree.trim(),
                  fieldOfStudy: e.fieldOfStudy?.trim() || null,
                  graduationYear: e.graduationYear ?? null,
                  cgpa: e.cgpa?.trim() || null,
                })),
              }),
            ]
          : []),
        ...(data.experiences.length > 0
          ? [
              prisma.experience.createMany({
                data: data.experiences.map((ex) => ({
                  profileId: targetProfileId,
                  company: ex.company.trim(),
                  role: ex.role.trim(),
                  duration: ex.duration?.trim() || null,
                  description: ex.description?.trim() || null,
                  isInternship: ex.isInternship,
                })),
              }),
            ]
          : []),
        ...(data.projects.length > 0
          ? [
              prisma.project.createMany({
                data: data.projects.map((proj) => ({
                  profileId: targetProfileId,
                  name: proj.name.trim(),
                  description: proj.description?.trim() || null,
                  techStack: JSON.stringify(proj.techStack),
                  url: proj.url?.trim() || null,
                })),
              }),
            ]
          : []),
        ...(uniqueSkills.length > 0
          ? [
              prisma.skill.createMany({
                data: uniqueSkills.map((s) => ({
                  profileId: targetProfileId,
                  name: s.name.trim(),
                  category: s.category,
                })),
              }),
            ]
          : []),
      ];
      if (childOps.length > 0) {
        await prisma.$transaction(childOps);
      }
    } else {
      const nextResumeFileName =
        data.resumeFileName !== undefined
          ? data.resumeFileName
          : activeUser.profile.resumeFileName;
      const nextResumeText =
        data.resumeFileName === null
          ? null
          : data.resumeText !== undefined
          ? data.resumeText
          : activeUser.profile.resumeText;

      const ops = [
        prisma.user.update({
          where: { id: targetUserId },
          data: { name: cleanFullName || activeUser.name },
        }),
        prisma.userProfile.update({
          where: { id: targetProfileId },
          data: {
            fullName: cleanFullName,
            email: cleanEmail,
            phone: data.phone ? data.phone.trim() : null,
            location: data.location.trim(),
            headline: data.headline?.trim() || null,
            bio: data.bio?.trim() || null,
            githubUrl: data.githubUrl?.trim() || null,
            linkedinUrl: data.linkedinUrl?.trim() || null,
            portfolioUrl: data.portfolioUrl?.trim() || null,
            preferredDomains: JSON.stringify(data.preferredDomains),
            preferredRoles: JSON.stringify(data.preferredRoles),
            preferredLocations: JSON.stringify(data.preferredLocations),
            preferredStages: JSON.stringify(data.preferredStages),
            careerInterests: JSON.stringify(data.careerInterests),
            suggestedInterests: JSON.stringify(data.suggestedInterests),
            suggestedRoles: JSON.stringify(data.suggestedRoles),
            suggestedDomains: JSON.stringify(data.suggestedDomains),
            achievements: JSON.stringify(data.achievements),
            certifications: JSON.stringify(data.certifications),
            resumeFileName: nextResumeFileName,
            resumeText: nextResumeText,
            onboardingComplete: data.onboardingComplete ?? activeUser.profile.onboardingComplete,
          },
        }),
        prisma.education.deleteMany({ where: { profileId: targetProfileId } }),
        ...(data.educations.length > 0
          ? [
              prisma.education.createMany({
                data: data.educations.map((e) => ({
                  profileId: targetProfileId,
                  institution: e.institution.trim(),
                  degree: e.degree.trim(),
                  fieldOfStudy: e.fieldOfStudy?.trim() || null,
                  graduationYear: e.graduationYear ?? null,
                  cgpa: e.cgpa?.trim() || null,
                })),
              }),
            ]
          : []),
        prisma.experience.deleteMany({ where: { profileId: targetProfileId } }),
        ...(data.experiences.length > 0
          ? [
              prisma.experience.createMany({
                data: data.experiences.map((ex) => ({
                  profileId: targetProfileId,
                  company: ex.company.trim(),
                  role: ex.role.trim(),
                  duration: ex.duration?.trim() || null,
                  description: ex.description?.trim() || null,
                  isInternship: ex.isInternship,
                })),
              }),
            ]
          : []),
        prisma.project.deleteMany({ where: { profileId: targetProfileId } }),
        ...(data.projects.length > 0
          ? [
              prisma.project.createMany({
                data: data.projects.map((proj) => ({
                  profileId: targetProfileId,
                  name: proj.name.trim(),
                  description: proj.description?.trim() || null,
                  techStack: JSON.stringify(proj.techStack),
                  url: proj.url?.trim() || null,
                })),
              }),
            ]
          : []),
        prisma.skill.deleteMany({ where: { profileId: targetProfileId } }),
        ...(uniqueSkills.length > 0
          ? [
              prisma.skill.createMany({
                data: uniqueSkills.map((s) => ({
                  profileId: targetProfileId,
                  name: s.name.trim(),
                  category: s.category,
                })),
              }),
            ]
          : []),
        ...(data.clearDrafts
          ? [prisma.emailDraft.deleteMany({ where: { userId: targetUserId } })]
          : []),
      ];

      await prisma.$transaction(ops);
    }

    const recomputedCount = data.skipRecompute
      ? 0
      : await recomputeUserMatches(targetUserId);

    const completion = computeProfileCompletion({
      fullName: cleanFullName,
      email: cleanEmail,
      location: data.location.trim(),
      bio: data.bio?.trim() || null,
      githubUrl: data.githubUrl?.trim() || null,
      linkedinUrl: data.linkedinUrl?.trim() || null,
      careerInterests: JSON.stringify(data.careerInterests),
      preferredRoles: JSON.stringify(data.preferredRoles),
      educations: data.educations,
      experiences: data.experiences,
      projects: data.projects,
      skills: uniqueSkills,
    });

    const res = NextResponse.json({
      success: true,
      userId: targetUserId,
      isDemo: false,
      recomputedMatches: recomputedCount,
      completion,
    });
    if (switchedSession) {
      attachSessionCookie(res, targetUserId);
    }
    return res;
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (isDemoProfile(user)) {
      const sessionEmail = `onboarding-${crypto.randomUUID()}@session.local`;
      const created = await prisma.user.create({
        data: {
          name: "Candidate",
          email: sessionEmail,
          profile: {
            create: {
              fullName: "",
              email: "",
              location: "",
              onboardingComplete: false,
            },
          },
        },
      });
      await recomputeUserMatches(created.id);
      const res = NextResponse.json({ success: true, userId: created.id, isDemo: false });
      return attachSessionCookie(res, created.id);
    }

    const profileId = user.profile.id;

    await prisma.$transaction([
      prisma.education.deleteMany({ where: { profileId } }),
      prisma.experience.deleteMany({ where: { profileId } }),
      prisma.project.deleteMany({ where: { profileId } }),
      prisma.skill.deleteMany({ where: { profileId } }),
      prisma.emailDraft.deleteMany({ where: { userId: user.id } }),
      prisma.userProfile.update({
        where: { id: profileId },
        data: {
          fullName: "",
          email: "",
          phone: null,
          location: "",
          headline: null,
          bio: null,
          githubUrl: null,
          linkedinUrl: null,
          portfolioUrl: null,
          preferredDomains: "[]",
          preferredRoles: "[]",
          preferredLocations: "[]",
          preferredStages: "[]",
          careerInterests: "[]",
          suggestedInterests: "[]",
          suggestedRoles: "[]",
          suggestedDomains: "[]",
          achievements: "[]",
          certifications: "[]",
          resumeFileName: null,
          resumeText: null,
          onboardingComplete: false,
        },
      }),
    ]);

    await recomputeUserMatches(user.id);
    return NextResponse.json({ success: true, userId: user.id, isDemo: false });
  } catch (error) {
    console.error("DELETE /api/profile error:", error);
    return NextResponse.json({ error: "Failed to clear profile" }, { status: 500 });
  }
}
