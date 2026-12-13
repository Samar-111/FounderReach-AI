"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Briefcase,
  Globe,
} from "lucide-react";
import { EmailStatusBadge } from "@/components/Badges";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { AmbientGlow } from "@/components/background";
import {
  AnimatedProgress,
  EASE_EDITORIAL,
  MotionButton,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion";

interface FounderDetail {
  id: string;
  name: string;
  designation: string;
  background: string;
  education: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  sourceUrl: string;
  startup: {
    id: string;
    name: string;
    oneLiner: string | null;
    description: string;
    industry: string;
    subindustry: string | null;
    tags: string[];
    website: string | null;
    headquarters: string;
    foundedYear: number | null;
    stage: string | null;
    teamSize: number | null;
    careersPage: string | null;
    sourceUrl: string;
    founders: Array<{ id: string; name: string; designation: string }>;
  };
  sources: Array<{ id: string; sourceName: string; sourceUrl: string }>;
  emails: Array<{
    id: string;
    email: string | null;
    status: string;
    method: string;
    syntaxValid: boolean;
    mxValid: boolean;
    disposable: boolean;
    sourceUrl: string | null;
  }>;
  match: {
    totalScore: number;
    skillScore: number;
    domainScore: number;
    experienceScore: number;
    roleScore: number;
    locationStageScore: number;
    semanticScore: number;
    primaryConnection: string;
    reasons: string[];
    overlapFacts: {
      matchedSkills?: string[];
      matchedDomains?: string[];
      matchedProjects?: string[];
      matchedExperiences?: string[];
      locationMatch?: string | null;
    };
  } | null;
  saved: boolean;
}

export default function FounderProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<FounderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [emailCheckNote, setEmailCheckNote] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/founders/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  async function toggleSave() {
    if (!data) return;
    const nextSaved = !data.saved;
    setData({ ...data, saved: nextSaved });
    await fetch(`/api/founders/${data.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: nextSaved ? "save" : "unsave" }),
    });
  }

  async function handleWriteIntro() {
    if (!data) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderId: data.id,
          tone: "professional",
          createDraft: true,
        }),
      });
      if (res.ok) router.push(`/drafts?founderId=${data.id}`);
    } finally {
      setGenerating(false);
    }
  }

  async function handleCheckEmail() {
    if (!data) return;
    setCheckingEmail(true);
    setEmailCheckNote(null);
    try {
      const res = await fetch(`/api/founders/${data.id}/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const out = await res.json();
      if (res.ok && out.report) {
        setEmailCheckNote(out.report.note);
        const refreshed = await fetch(`/api/founders/${data.id}`).then((r) => r.json());
        setData(refreshed);
      } else {
        setEmailCheckNote(out.error || "Could not check email.");
      }
    } finally {
      setCheckingEmail(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-40 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60 lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-14 text-center">
        <h1 className="font-editorial text-2xl font-medium text-zinc-900">Founder not found</h1>
        <Link
          href="/discover"
          className="mt-4 inline-block text-sm font-medium text-indigo-700 hover:underline"
        >
          Return to Discover
        </Link>
      </div>
    );
  }

  const primaryEmail = data.emails[0];
  const scoreBars = data.match
    ? [
        { label: "Skills", val: data.match.skillScore, max: 30 },
        { label: "Domain", val: data.match.domainScore, max: 25 },
        { label: "Projects & Experience", val: data.match.experienceScore, max: 20 },
        { label: "Role Fit", val: data.match.roleScore, max: 15 },
        { label: "Location & Stage", val: data.match.locationStageScore, max: 10 },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <Link
        href="/discover"
        className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />{" "}
        Back to Discover
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
        className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-xs sm:p-8"
      >
        <AmbientGlow variant="profile" position="left" />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
            >
              <FounderAvatar name={data.name} size="lg" />
            </motion.div>

            <StaggerContainer stagger={0.06} delayChildren={0.05}>
              <StaggerItem y={10}>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
                    {data.name}
                  </h1>
                  {data.match && (
                    <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-0.5 text-xs font-medium text-indigo-700">
                      {data.match.primaryConnection}
                    </span>
                  )}
                </div>
              </StaggerItem>

              <StaggerItem y={8}>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
                  <span>{data.designation}</span>
                  <span className="text-zinc-300">·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
                    <StartupMonogram name={data.startup.name} size="xs" />
                    {data.startup.name}
                  </span>
                  <span className="text-zinc-300">·</span>
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {data.startup.headquarters}
                  </span>
                </div>
              </StaggerItem>

              <StaggerItem y={6}>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  {data.linkedinUrl && (
                    <a
                      href={data.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-zinc-700 transition-colors hover:text-indigo-700"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {data.startup.website && (
                    <a
                      href={data.startup.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-zinc-700 transition-colors hover:text-indigo-700"
                    >
                      <Globe className="h-3 w-3" /> Company website{" "}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </StaggerItem>
            </StaggerContainer>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <MotionButton
              onClick={toggleSave}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors ${
                data.saved
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-stone-200 bg-white text-zinc-700 hover:bg-stone-50"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={data.saved ? "currentColor" : "none"} />
              {data.saved ? "Saved" : "Save founder"}
            </MotionButton>
            <MotionButton
              onClick={handleWriteIntro}
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {generating ? "Drafting introduction..." : "Write a personalized introduction"}
            </MotionButton>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Reveal y={14}>
            <section className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  About the founder
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-zinc-700 whitespace-pre-line">
                  {data.background}
                </p>
              </div>

              <div className="border-t border-stone-100 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Education & verified highlights
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  {data.education
                    ? data.education
                    : "Not separately indexed beyond the public founder bio above."}
                </p>
              </div>

              {data.startup.founders.length > 1 && (
                <div className="border-t border-stone-100 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Co-founders at {data.startup.name}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {data.startup.founders
                      .filter((f) => f.id !== data.id)
                      .map((cf) => (
                        <Link
                          key={cf.id}
                          href={`/founders/${cf.id}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs font-medium text-zinc-800 transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white"
                        >
                          <FounderAvatar name={cf.name} size="sm" />
                          <span>
                            {cf.name} · <span className="text-zinc-500">{cf.designation}</span>
                          </span>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </section>
          </Reveal>

          <Reveal delay={0.08} y={16}>
            <section className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <StartupMonogram name={data.startup.name} size="md" />
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{data.startup.name}</h2>
                    <div className="text-xs text-zinc-500">
                      {data.startup.industry}
                      {data.startup.subindustry ? ` · ${data.startup.subindustry}` : ""}
                    </div>
                  </div>
                </div>
                {data.startup.stage && (
                  <span className="rounded-full border border-stone-200 bg-[#FAF9F7] px-3 py-1 text-xs font-medium text-zinc-700">
                    {data.startup.stage}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-zinc-700">{data.startup.description}</p>

              <div className="grid grid-cols-2 gap-4 border-t border-stone-100 pt-4 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-zinc-400">Headquarters</div>
                  <div className="mt-0.5 font-medium text-zinc-800">
                    {data.startup.headquarters}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-400">Founded</div>
                  <div className="mt-0.5 font-medium text-zinc-800">
                    {data.startup.foundedYear || "Not publicly listed"}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-400">Team size</div>
                  <div className="mt-0.5 font-medium text-zinc-800">
                    {data.startup.teamSize ? `${data.startup.teamSize} people` : "Not publicly listed"}
                  </div>
                </div>
              </div>

              {data.startup.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {data.startup.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-stone-200/80 bg-[#FAF9F7] px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-4 text-xs">
                {data.startup.careersPage && (
                  <a
                    href={data.startup.careersPage}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                  >
                    <Briefcase className="h-3.5 w-3.5" /> Careers / Open roles{" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {data.sources.map((src) => (
                  <a
                    key={src.id}
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-medium text-zinc-600 transition-colors hover:text-indigo-700"
                  >
                    {src.sourceName} <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </section>
          </Reveal>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {data.match && (
            <Reveal delay={0.06} y={14}>
              <section className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-900">
                      Why this founder is relevant
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      TF-IDF cosine overlap: {(data.match.semanticScore * 100).toFixed(1)}%
                    </p>
                  </div>
                  <MatchRing score={data.match.totalScore} size={50} />
                </div>

                <div className="space-y-2.5">
                  {scoreBars.map((b, i) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-600">{b.label}</span>
                        <span className="font-mono font-medium text-zinc-900">
                          {b.val}/{b.max}
                        </span>
                      </div>
                      <div className="mt-1">
                        <AnimatedProgress
                          percent={Math.round((b.val / b.max) * 100)}
                          delay={i * 0.08}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-stone-100 pt-4 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Shared interests & relevant skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(data.match.overlapFacts.matchedSkills || []).map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700"
                      >
                        {sk}
                      </span>
                    ))}
                    {(data.match.overlapFacts.matchedProjects || []).map((pr) => (
                      <span
                        key={pr}
                        className="rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                      >
                        Project: {pr}
                      </span>
                    ))}
                    {(data.match.overlapFacts.matchedDomains || []).map((dm) => (
                      <span
                        key={dm}
                        className="rounded-full border border-stone-200 bg-[#FAF9F7] px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                      >
                        {dm}
                      </span>
                    ))}
                  </div>
                </div>

                <StaggerContainer inView stagger={0.06} className="border-t border-stone-100 pt-4 space-y-2">
                  {data.match.reasons.map((r, i) => (
                    <StaggerItem key={i} y={8}>
                      <div className="rounded-xl border border-stone-100 bg-[#FAF9F7] p-3 text-xs leading-relaxed text-zinc-700">
                        {r}
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              </section>
            </Reveal>
          )}

          <Reveal delay={0.12} y={16}>
            <section className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <ShieldCheck className="h-4 w-4 text-indigo-700" />
                  Email verification
                </div>
                <EmailStatusBadge status={primaryEmail?.status || "Unknown"} />
              </div>

              <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-3.5 text-xs space-y-1.5">
                <div>
                  <span className="text-zinc-500">Address: </span>
                  <span className="font-mono font-medium text-zinc-900">
                    {primaryEmail?.email || "Not publicly available"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500">Discovery: </span>
                  <span className="text-zinc-700">
                    {primaryEmail?.method || "Not publicly available"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500">Technical check: </span>
                  <span className="text-zinc-700">
                    Syntax {primaryEmail?.syntaxValid ? "valid" : "N/A"} · DNS MX{" "}
                    {primaryEmail?.mxValid ? "resolved" : "unverified"}
                  </span>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-zinc-500">
                Inferred addresses are never labeled verified. Syntax and MX resolution confirm
                domain mail routing, not individual mailbox existence.
              </p>

              {primaryEmail?.email && (
                <MotionButton
                  onClick={handleCheckEmail}
                  disabled={checkingEmail}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-stone-50 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${checkingEmail ? "animate-spin" : ""}`} />
                  {checkingEmail ? "Checking DNS MX..." : "Run live syntax & DNS MX check"}
                </MotionButton>
              )}

              {emailCheckNote && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900"
                >
                  {emailCheckNote}
                </motion.div>
              )}
            </section>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
