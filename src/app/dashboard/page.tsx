"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  ArrowRight,
  Bookmark,
  Clock,
  Sparkles,
  FileText,
  Send,
  MapPin,
} from "lucide-react";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { EmailStatusBadge, OutreachStatusBadge } from "@/components/Badges";
import { AmbientGlow } from "@/components/background";
import {
  AnimatedCounter,
  AnimatedProgress,
  EASE_EDITORIAL,
  HoverCard,
  MotionButton,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion";

interface OverviewData {
  profile: {
    fullName: string;
    headline: string | null;
    completion: number;
    onboardingComplete: boolean;
  };
  metrics: {
    totalStartups: number;
    totalFounders: number;
    highMatchCount: number;
    savedCount: number;
    draftsCount: number;
    contactedCount: number;
    publicEmailsCount: number;
    verifiedEmailsCount: number;
  };
  pipelineCounts: Array<{ status: string; count: number }>;
  recommendedFounders: Array<{
    id: string;
    name: string;
    designation: string;
    companyName: string;
    industry: string;
    headquarters: string;
    website: string | null;
    linkedinUrl: string | null;
    totalScore: number;
    primaryConnection: string;
    reasons: string[];
    emailStatus: string;
    saved: boolean;
  }>;
  recentlySaved: Array<{
    id: string;
    name: string;
    designation: string;
    companyName: string;
    industry: string;
    headquarters: string;
    totalScore: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: "draft" | "outreach";
    title: string;
    subtitle: string;
    founderId: string;
    timestamp: string;
  }>;
  upcomingFollowUps: Array<{
    id: string;
    founderName: string;
    companyName: string;
    status: string;
    followUpDate: string;
  }>;
}

export default function OverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/overview", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          setData(d);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };
    load();
    window.addEventListener("fr-profile-updated", load);
    return () => window.removeEventListener("fr-profile-updated", load);
  }, []);

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/discover?search=${encodeURIComponent(q)}` : "/discover");
  }

  async function handleQuickDraft(founderId: string) {
    setGeneratingId(founderId);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId, tone: "professional", createDraft: true }),
      });
      if (res.ok) router.push(`/drafts?founderId=${founderId}`);
    } finally {
      setGeneratingId(null);
    }
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-stone-200/60" />
          ))}
        </div>
      </div>
    );
  }

  const totalOutreach = data.pipelineCounts.reduce((acc, p) => acc + p.count, 0);
  const activePipeline = data.pipelineCounts.filter((p) => p.count > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-indigo-100/90 bg-white/88 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_rgba(67,56,202,0.05)] backdrop-blur-xs sm:p-10">
        <AmbientGlow variant="hero" position="top" />
        <StaggerContainer stagger={0.07} delayChildren={0.03} className="relative z-10 max-w-3xl">
          <StaggerItem y={10}>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F7] px-3 py-1 text-[11px] font-medium text-zinc-600">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              {data.profile.fullName || "Your Workspace"} · {data.metrics.totalFounders} Indian startup founders
              indexed
            </div>
          </StaggerItem>

          <StaggerItem y={14}>
            <h1 className="font-editorial mt-4 text-3xl font-medium leading-[1.15] text-zinc-900 sm:text-4xl">
              Your next opportunity starts with a conversation.
            </h1>
          </StaggerItem>

          <StaggerItem y={12}>
            <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
              Discover founders building companies aligned with your skills and interests.
            </p>
          </StaggerItem>

          <StaggerItem y={12}>
            <form onSubmit={handleHeroSearch} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search founders, startups, AI/ML, SaaS, Bengaluru..."
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-3 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <MotionButton
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Explore matches
                <ArrowRight className="h-4 w-4" />
              </MotionButton>
            </form>

            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>Popular:</span>
              {["AI/ML", "SaaS", "Developer Tools", "Fintech", "Bengaluru"].map((tag) => (
                <Link
                  key={tag}
                  href={`/discover?search=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-stone-200 bg-[#FAF9F7] px-2.5 py-0.5 text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </StaggerItem>
        </StaggerContainer>

        <StaggerContainer
          stagger={0.06}
          delayChildren={0.22}
          className="mt-8 grid grid-cols-2 gap-6 border-t border-stone-200/80 pt-6 sm:grid-cols-5"
        >
          <StaggerItem y={10}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Startups indexed
            </div>
            <div className="mt-1 font-mono text-2xl font-medium text-zinc-900">
              <AnimatedCounter value={data.metrics.totalStartups} />
            </div>
          </StaggerItem>
          <StaggerItem y={10}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              High-fit matches
            </div>
            <div className="mt-1 font-mono text-2xl font-medium text-indigo-700">
              <AnimatedCounter value={data.metrics.highMatchCount} />
            </div>
          </StaggerItem>
          <StaggerItem y={10}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Saved prospects
            </div>
            <div className="mt-1 font-mono text-2xl font-medium text-zinc-900">
              <AnimatedCounter value={data.metrics.savedCount} />
            </div>
          </StaggerItem>
          <StaggerItem y={10}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Drafts prepared
            </div>
            <div className="mt-1 font-mono text-2xl font-medium text-zinc-900">
              <AnimatedCounter value={data.metrics.draftsCount} />
            </div>
          </StaggerItem>
          <StaggerItem y={10}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Profile readiness
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-2xl font-medium text-zinc-900">
                <AnimatedCounter value={data.profile.completion} suffix="%" />
              </span>
              <Link
                href="/profile"
                className="text-xs font-medium text-indigo-700 hover:underline"
              >
                Refine
              </Link>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </section>

      <Reveal y={18}>
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">Outreach progress</h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Real pipeline breakdown across {totalOutreach} active founder conversations
                </p>
              </div>
              <Link
                href="/tracker"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
              >
                Open pipeline <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {totalOutreach === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-stone-200 bg-[#FAF9F7] p-5 text-center text-xs text-zinc-500">
                No outreach drafts yet. Pick a founder below to write your first introduction.
              </div>
            ) : (
              <>
                <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                  {activePipeline.map((stage, i) => {
                    const pct = (stage.count / totalOutreach) * 100;
                    const colors = [
                      "bg-zinc-400",
                      "bg-indigo-600",
                      "bg-violet-500",
                      "bg-sky-500",
                      "bg-blue-600",
                      "bg-emerald-500",
                      "bg-amber-500",
                      "bg-rose-400",
                    ];
                    return (
                      <motion.div
                        key={stage.status}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.6, delay: i * 0.06, ease: EASE_EDITORIAL }}
                        className={`${colors[i % colors.length]}`}
                        title={`${stage.status}: ${stage.count}`}
                      />
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {data.pipelineCounts
                    .filter((p) =>
                      [
                        "Draft",
                        "Reviewed",
                        "Ready to Send",
                        "Contacted",
                        "Replied",
                        "Follow-up Needed",
                      ].includes(p.status)
                    )
                    .map((p) => (
                      <div
                        key={p.status}
                        className="flex items-center gap-2 rounded-lg border border-stone-200/80 bg-[#FAF9F7] px-3 py-1.5 text-xs"
                      >
                        <span className="text-zinc-600">{p.status}</span>
                        <span className="font-mono font-semibold text-zinc-900">
                          <AnimatedCounter value={p.count} />
                        </span>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900">Your matching profile</h2>
                <span className="font-mono text-xs font-semibold text-indigo-700">
                  <AnimatedCounter value={data.profile.completion} suffix="%" />
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                {data.profile.headline ||
                  "Keep your resume, projects, and interests updated for sharper founder ranking."}
              </p>
              <div className="mt-4">
                <AnimatedProgress percent={data.profile.completion} />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <Link
                href="/profile"
                className="flex-1 rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-center text-xs font-medium text-zinc-800 transition-colors hover:bg-stone-100"
              >
                Guided onboarding
              </Link>
              <Link
                href="/drafts"
                className="flex-1 rounded-lg bg-indigo-700 px-3 py-2 text-center text-xs font-medium text-white transition-colors hover:bg-indigo-800"
              >
                Review drafts
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      <section className="space-y-4">
        <Reveal y={14}>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                People worth knowing
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Top Indian startup founders matched to your projects, stack, and career interests.
              </p>
            </div>
            <Link
              href="/discover"
              className="group inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
            >
              View all founders
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <StaggerContainer
          inView
          stagger={0.055}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {data.recommendedFounders.map((f) => (
            <StaggerItem key={f.id}>
              <HoverCard className="group flex h-full flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition-shadow duration-200 hover:border-stone-300 hover:shadow-md">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FounderAvatar name={f.name} size="md" />
                      <div className="min-w-0">
                        <Link
                          href={`/founders/${f.id}`}
                          className="block truncate text-sm font-semibold text-zinc-900 transition-colors group-hover:text-indigo-700"
                        >
                          {f.name}
                        </Link>
                        <div className="truncate text-xs text-zinc-500">{f.designation}</div>
                      </div>
                    </div>
                    <MatchRing score={f.totalScore} size={42} />
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <StartupMonogram name={f.companyName} size="xs" />
                    <span className="text-xs font-medium text-zinc-800">{f.companyName}</span>
                    <span className="text-zinc-300">·</span>
                    <span className="text-xs text-zinc-500">{f.industry}</span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {f.headquarters}
                    </span>
                    <EmailStatusBadge status={f.emailStatus} />
                  </div>

                  <div className="mt-3.5 rounded-xl border border-stone-100 bg-[#FAF9F7] p-3 text-xs leading-relaxed text-zinc-600">
                    <span className="font-medium text-zinc-800">Relevance: </span>
                    {f.reasons[0] || f.primaryConnection}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <Link
                    href={`/founders/${f.id}`}
                    className="text-xs font-medium text-zinc-700 transition-colors hover:text-indigo-700"
                  >
                    Open profile
                  </Link>
                  <MotionButton
                    onClick={() => handleQuickDraft(f.id)}
                    disabled={generatingId === f.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 transition-colors hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700 disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3 text-indigo-600" />
                    {generatingId === f.id ? "Drafting..." : "Write intro"}
                  </MotionButton>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      <Reveal y={18}>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-indigo-700" />
                <h2 className="text-sm font-semibold text-zinc-900">Recently saved founders</h2>
              </div>
              <Link href="/saved" className="text-xs font-medium text-indigo-700 hover:underline">
                View collection
              </Link>
            </div>
            {data.recentlySaved.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                Bookmark promising founders on the Discover page to build your shortlist.
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.recentlySaved.map((sv) => (
                  <Link
                    key={sv.id}
                    href={`/founders/${sv.id}`}
                    className="group -mx-2 flex items-center justify-between rounded-lg px-2 py-3 transition-colors hover:bg-stone-50/80"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FounderAvatar name={sv.name} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-zinc-900 group-hover:text-indigo-700">
                          {sv.name}
                        </div>
                        <div className="truncate text-[11px] text-zinc-500">
                          {sv.designation} · {sv.companyName} ({sv.industry})
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium text-indigo-700">
                      {sv.totalScore}%
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-zinc-500" />
                <h2 className="text-sm font-semibold text-zinc-900">Recent activity</h2>
              </div>
              <Link href="/drafts" className="text-xs font-medium text-indigo-700 hover:underline">
                Email workspace
              </Link>
            </div>
            {data.recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                Your generated drafts and outreach updates will appear here.
              </p>
            ) : (
              <StaggerContainer inView stagger={0.05} className="space-y-3">
                {data.recentActivity.map((act) => (
                  <StaggerItem key={act.id} y={10}>
                    <Link
                      href={
                        act.type === "draft" ? `/drafts?founderId=${act.founderId}` : "/tracker"
                      }
                      className="flex items-start justify-between gap-3 rounded-xl border border-stone-100 bg-[#FAF9F7] p-3 transition-colors hover:border-stone-200 hover:bg-white"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {act.type === "draft" ? (
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                        ) : (
                          <Send className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-zinc-900">
                            {act.title}
                          </div>
                          <div className="truncate text-[11px] text-zinc-500">{act.subtitle}</div>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] text-zinc-400">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}

            {data.upcomingFollowUps.length > 0 && (
              <div className="mt-4 border-t border-stone-100 pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Next follow-up
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="text-zinc-700">
                    {data.upcomingFollowUps[0].founderName} ({data.upcomingFollowUps[0].companyName})
                  </span>
                  <OutreachStatusBadge status={data.upcomingFollowUps[0].status} />
                </div>
              </div>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
