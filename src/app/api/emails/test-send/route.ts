import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getActiveUser } from "@/lib/default-user";

const TestSendSchema = z.object({
  draftId: z.string().min(1),
  recipientEmail: z.string().email(),
  confirmOwnEmail: z.literal(true),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getActiveUser();
    if (!user || !user.profile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const json = await req.json();
    const parsed = TestSendSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Explicit confirmation and a valid own email address are required." },
        { status: 400 }
      );
    }

    const { draftId, recipientEmail } = parsed.data;

    if (recipientEmail.trim().toLowerCase() !== user.profile.email.trim().toLowerCase()) {
      return NextResponse.json(
        {
          error:
            "Safety policy: Test emails may only be sent to your own verified profile email address, never to founders.",
        },
        { status: 403 }
      );
    }

    const draft = await prisma.emailDraft.findFirst({
      where: { id: draftId, userId: user.id },
      include: { founder: { include: { startup: true } } },
    });
    if (!draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    const host = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const smtpFrom = process.env.SMTP_FROM || smtpUser;

    if (!host || !smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          sent: false,
          smtpConfigured: false,
          message:
            "SMTP is not configured in .env. No email was sent. Use Copy to Clipboard or Open in Mail Client (mailto:) to review/send manually.",
        },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: recipientEmail,
      subject: `[FounderReach Test Preview] ${draft.subject}`,
      text: `--- TEST PREVIEW ONLY (Intended Founder: ${draft.founder.name}, ${draft.founder.startup.name}) ---\n\n${draft.body}`,
    });

    await prisma.emailDraft.update({
      where: { id: draft.id },
      data: { status: "Test Sent", reviewed: true },
    });

    await prisma.outreach.updateMany({
      where: { userId: user.id, founderId: draft.founderId },
      data: { status: "Test Sent", lastActionAt: new Date() },
    });

    return NextResponse.json({
      sent: true,
      smtpConfigured: true,
      recipientEmail,
      message: `Test preview sent to your own email (${recipientEmail}).`,
    });
  } catch (error) {
    console.error("POST /api/emails/test-send error:", error);
    return NextResponse.json(
      {
        sent: false,
        error: "SMTP delivery failed. Check your SMTP credentials or use Copy / mailto: instead.",
      },
      { status: 500 }
    );
  }
}
