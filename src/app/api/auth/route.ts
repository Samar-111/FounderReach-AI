import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { DEMO_USER_EMAIL, SESSION_COOKIE } from "@/lib/default-user";
import { recomputeUserMatches } from "@/lib/recompute-matches";

const AuthSchema = z.object({
  mode: z.enum(["login", "signup", "demo", "logout"]),
  fullName: z.string().min(2).max(120).optional(),
  email: z.string().email().optional(),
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

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = AuthSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid name and email address." },
        { status: 400 }
      );
    }

    const { mode, fullName, email } = parsed.data;

    if (mode === "logout") {
      const res = NextResponse.json({ authenticated: false, redirectTo: "/login" });
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }

    if (mode === "demo") {
      const demoUser =
        (await prisma.user.findUnique({
          where: { email: DEMO_USER_EMAIL },
          include: { profile: true },
        })) ??
        (await prisma.user.findFirst({
          orderBy: { createdAt: "asc" },
          include: { profile: true },
        }));

      if (!demoUser) {
        return NextResponse.json(
          { error: "Demo workspace is not seeded yet. Please run database seed." },
          { status: 404 }
        );
      }

      const res = NextResponse.json({
        authenticated: true,
        isDemo: true,
        redirectTo: "/dashboard",
        user: {
          id: demoUser.id,
          name: demoUser.profile?.fullName || demoUser.name,
          email: demoUser.profile?.email || demoUser.email,
        },
      });
      return attachSessionCookie(res, demoUser.id);
    }

    if (mode === "login") {
      if (!email) {
        return NextResponse.json({ error: "Email is required." }, { status: 400 });
      }
      const normalized = email.trim().toLowerCase();
      const existing = await prisma.user.findUnique({
        where: { email: normalized },
        include: { profile: true },
      });

      if (!existing) {
        return NextResponse.json(
          {
            error:
              "No workspace found for that email. Create a fresh profile on Sign Up or enter the Demo Workspace.",
          },
          { status: 404 }
        );
      }

      const res = NextResponse.json({
        authenticated: true,
        isDemo: normalized === DEMO_USER_EMAIL,
        redirectTo: "/dashboard",
        user: {
          id: existing.id,
          name: existing.profile?.fullName || existing.name,
          email: existing.email,
        },
      });
      return attachSessionCookie(res, existing.id);
    }

    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Full name and email are required to start onboarding." },
        { status: 400 }
      );
    }

    const cleanName = fullName.trim();
    const normalized = email.trim().toLowerCase();

    if (normalized === DEMO_USER_EMAIL) {
      return NextResponse.json(
        {
          error:
            "That email belongs to the pre-seeded demo workspace. Use 'Try pre-seeded demo profile' or sign up with your own email.",
        },
        { status: 409 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) {
      return NextResponse.json(
        {
          error:
            "An account with this email already exists. Please sign in on the Login page instead.",
        },
        { status: 409 }
      );
    }

    const createdUser = await prisma.user.create({
      data: {
        name: cleanName,
        email: normalized,
        profile: {
          create: {
            fullName: cleanName,
            email: normalized,
            location: "",
            phone: null,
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
            achievements: "[]",
            certifications: "[]",
            onboardingComplete: false,
          },
        },
      },
    });

    await recomputeUserMatches(createdUser.id);

    const res = NextResponse.json({
      authenticated: true,
      isDemo: false,
      redirectTo: "/profile",
      user: { id: createdUser.id, name: cleanName, email: normalized },
    });
    return attachSessionCookie(res, createdUser.id);
  } catch (error) {
    console.error("POST /api/auth error:", error);
    return NextResponse.json({ error: "Authentication request failed." }, { status: 500 });
  }
}
