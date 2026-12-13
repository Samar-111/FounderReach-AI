import { cookies } from "next/headers";
import { prisma } from "./db";

export const SESSION_COOKIE = "fr_user_id";
export const DEMO_USER_EMAIL = "samar.anand@vitbhopal.ac.in";

const PROFILE_INCLUDE = {
  profile: {
    include: {
      educations: true,
      experiences: true,
      projects: true,
      skills: true,
    },
  },
} as const;

export async function getActiveUser(explicitUserId?: string) {
  let sessionUserId = explicitUserId;
  if (!sessionUserId) {
    try {
      const store = await cookies();
      sessionUserId = store.get(SESSION_COOKIE)?.value || undefined;
    } catch {
      sessionUserId = undefined;
    }
  }

  if (sessionUserId) {
    const cookieUser = await prisma.user.findUnique({
      where: { id: sessionUserId },
      include: PROFILE_INCLUDE,
    });
    if (cookieUser) return cookieUser;
  }

  const user = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
    include: PROFILE_INCLUDE,
  });
  return user;
}

export function isDemoProfile(user: { email: string } | null): boolean {
  if (!user) return false;
  return user.email.toLowerCase() === DEMO_USER_EMAIL;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function computeProfileCompletion(profile: {
  fullName: string;
  email: string;
  location: string;
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  careerInterests: string;
  preferredRoles: string;
  educations: unknown[];
  experiences: unknown[];
  projects: unknown[];
  skills: unknown[];
} | null): number {
  if (!profile) return 0;
  const interests = safeJsonParse<string[]>(profile.careerInterests, []);
  const roles = safeJsonParse<string[]>(profile.preferredRoles, []);
  const checks = [
    Boolean(profile.fullName.trim()),
    Boolean(profile.email.trim()),
    Boolean(profile.location.trim()),
    Boolean(profile.bio?.trim()),
    Boolean(profile.githubUrl?.trim() || profile.linkedinUrl?.trim()),
    profile.educations.length > 0,
    profile.skills.length >= 3,
    profile.projects.length > 0,
    profile.experiences.length > 0,
    interests.length > 0 && roles.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
