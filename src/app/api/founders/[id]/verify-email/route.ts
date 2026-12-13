import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyEmailTechnicalChecks } from "@/lib/email-verification";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: founderId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const customEmail = typeof body.email === "string" ? body.email.trim() : "";

    const founder = await prisma.founder.findUnique({
      where: { id: founderId },
      include: { emails: true, startup: true },
    });

    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const existing = founder.emails[0];
    const targetEmail = customEmail || existing?.email || "";

    if (!targetEmail) {
      return NextResponse.json(
        { error: "No email address available to check for this founder." },
        { status: 400 }
      );
    }

    const report = await verifyEmailTechnicalChecks(targetEmail);

    let updatedStatus = existing?.status ?? "Inferred";
    if (!report.syntaxValid || report.disposable) {
      updatedStatus = "Invalid";
    } else if (customEmail && customEmail !== existing?.email) {
      updatedStatus = "Inferred";
    }

    if (existing) {
      await prisma.founderEmail.update({
        where: { id: existing.id },
        data: {
          email: report.email,
          status: updatedStatus,
          syntaxValid: report.syntaxValid,
          mxValid: report.dnsChecked ? report.mxValid : existing.mxValid,
          disposable: report.disposable,
          checkedAt: new Date(),
        },
      });
    } else {
      await prisma.founderEmail.create({
        data: {
          founderId,
          email: report.email,
          status: updatedStatus,
          method: "Manual domain check — not mailbox verified",
          syntaxValid: report.syntaxValid,
          mxValid: report.mxValid,
          disposable: report.disposable,
          sourceUrl: founder.startup.website,
        },
      });
    }

    return NextResponse.json({
      status: updatedStatus,
      report,
    });
  } catch (error) {
    console.error("POST /api/founders/[id]/verify-email error:", error);
    return NextResponse.json({ error: "Failed to run technical email check" }, { status: 500 });
  }
}
