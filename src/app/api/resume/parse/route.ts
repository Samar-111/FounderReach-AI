import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromResumeFile,
  parseResumeText,
  ResumeParseError,
} from "@/lib/resume-parser";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".txt"]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const uploadIdRaw = formData.get("uploadId");
    const uploadId =
      typeof uploadIdRaw === "string" && uploadIdRaw.trim()
        ? uploadIdRaw.trim()
        : crypto.randomUUID();

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF, DOCX, or TXT resume file.", uploadId },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const fileName = file.name || "resume.pdf";
    const lower = fileName.toLowerCase();
    const dotIdx = lower.lastIndexOf(".");
    const ext = dotIdx >= 0 && ALLOWED_EXTENSIONS.has(lower.slice(dotIdx)) ? lower.slice(dotIdx) : "";

    if (!ext) {
      return NextResponse.json(
        {
          error: "Unsupported file format. Only PDF, DOCX, and TXT resumes are allowed.",
          code: "UNSUPPORTED_FORMAT",
          uploadId,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty (0 bytes).", code: "EMPTY_FILE", uploadId },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: "Resume file exceeds the 5 MB limit. Please upload a smaller PDF or DOCX.",
          code: "FILE_TOO_LARGE",
          uploadId,
        },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileHash = crypto.createHash("sha256").update(buffer).digest("hex");

    const { text, engine } = await extractTextFromResumeFile(buffer, fileName);

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough readable text from this file. If it is a scanned image PDF, please upload a text-based PDF/DOCX or enter your details manually.",
          code: "SCANNED_PDF",
          uploadId,
          fileHash,
        },
        { status: 422, headers: { "Cache-Control": "no-store" } }
      );
    }

    const structured = parseResumeText(text, engine);

    return NextResponse.json(
      {
        uploadId,
        fileHash,
        fileName,
        fileSize: file.size,
        parsedAt: new Date().toISOString(),
        parsed: structured,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error) {
    if (error instanceof ResumeParseError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("POST /api/resume/parse error:", error);
    return NextResponse.json(
      {
        error: "Failed to parse resume. Please verify the file is valid and try again.",
        code: "PARSE_ERROR",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
