"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Bookmark,
  ExternalLink,
  MapPin,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  ArrowUpRight,
} from "lucide-react";
import { EmailStatusBadge } from "@/components/Badges";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { AmbientGlow } from "@/components/background";
import {
  EASE_EDITORIAL,
  MotionButton,
  MotionToast,
  Reveal,
  SPRING_GENTLE,
  SPRING_SNAPPY,
} from "@/components/motion";

interface FounderItem {
  id: string;
  name: string;
  designation: string;
  background: string;
  linkedinUrl: string | null;
  sourceUrl: string;
  startup: {
    id: string;
    name: string;
    oneLiner: string | null;
    description: string;
    industry: string;
    tags: string[];
    website: string | null;
    headquarters: string;
    stage: string | null;
    foundedYear: number | null;
    careersPage: string | null;
  };
  email: {
    address: string | null;
    status: string;
    mxValid: boolean;
  } | null;
  match: {
    totalScore: number;
    skillScore: number;
    domainScore: number;
    experienceScore: number;
    roleScore: number;
    locationStageScore: number;
    primaryConnection: string;
    reasons: string[];
    overlapFacts?: {
      matchedSkills?: string[];
      matchedDomains?: string[];
      matchedProjects?: string[];
    };
    dismissed: boolean;
  };
  saved: boolean;
}

const PRIMARY_INDUSTRIES: Array<{ label: string; value: string }> = [
  { label: "All industries", value: "All" },
  { label: "AI & ML", value: "AI/ML" },
  { label: "SaaS", value: "SaaS" },
  { label: "Fintech", value: "Fintech" },
  { label: "Healthtech", value: "Healthtech" },
  { label: "Developer tools", value: "Developer Tools" },
  { label: "Edtech", value: "Edtech" },
  { label: "B2B Technology", value: "B2B Technology" },
  { label: "E-commerce", value: "E-commerce" },
  { label: "Climate Tech", value: "Climate Tech" },
];

function DiscoverFoundersInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [industry, setIndustry] = useState("All");
  const [location, setLocation] = useState("All");
  const [minScore, setMinScore] = useState("0");
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<FounderItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type?: "success" | "info" } | null>(null);

  const loadFounders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        search,
        industry,
        location,
        minScore,
        sortBy,
        page: String(page),
        limit: viewMode === "list" ? "15" : "12",
      });
      const res = await fetch(`/api/founders?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
      if (data.facets?.locations) setLocations(data.facets.locations);
    } finally {
      setLoading(false);
    }
  }, [search, industry, location, minScore, sortBy, page, viewMode]);

  useEffect(() => {
    loadFounders();
  }, [loadFounders]);

  useEffect(() => {
    const q = searchParams.get("search") || "";
    if (q !== search) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  function showToast(text: string, type: "success" | "info" = "success") {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2400);
  }

  async function toggleSave(item: FounderItem) {
    const action = item.saved ? "unsave" : "save";
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, saved: !item.saved } : x))
    );
    await fetch(`/api/founders/${item.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    showToast(
      action === "save"
        ? `Saved ${item.name} (${item.startup.name})`
        : `Removed ${item.name} from saved`,
      action === "save" ? "success" : "info"
    );
  }

  async function dismissFounder(item: FounderItem) {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    setTotal((t) => Math.max(0, t - 1));
    await fetch(`/api/founders/${item.id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dismiss" }),
    });
    showToast(`Hidden ${item.name} from discovery feed`, "info");
  }

  async function handleGenerateEmail(founderId: string) {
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

  function resetAll() {
    setSearch("");
    setIndustry("All");
    setLocation("All");
    setMinScore("0");
    setSortBy("relevance");
    setPage(1);
  }

  return (
    <div className="relative mx-auto max-w-6xl space-y-7">
      <AmbientGlow variant="discovery" position="top" className="-top-10 h-64" />
      <Reveal y={12}>
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Find your next connection.
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Meet founders whose work aligns with what you&apos;re building and where you want to
              go.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-mono text-xs text-zinc-500">{total} founders</span>
            <div className="relative inline-flex rounded-lg border border-stone-200 bg-white p-0.5">
              {(
                [
                  { id: "grid", label: "Grid", Icon: LayoutGrid },
                  { id: "list", label: "List", Icon: List },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    onClick={() => setViewMode(id)}
                    className={`relative z-10 inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-800"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="discover-view-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-md bg-stone-100"
                      />
                    )}
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>

      <MotionToast message={toast} />

      <Reveal delay={0.05} y={12}>
        <div className="space-y-3 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search founders, startups, industries or skills..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2.5 pl-10 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700 transition-colors focus:border-indigo-400 focus:outline-none"
              >
                <option value="All">All locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>

              <select
                value={minScore}
                onChange={(e) => {
                  setMinScore(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700 transition-colors focus:border-indigo-400 focus:outline-none"
              >
                <option value="0">Match score: Any</option>
                <option value="60">60%+ match</option>
                <option value="70">70%+ match</option>
                <option value="80">80%+ strong match</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700 transition-colors focus:border-indigo-400 focus:outline-none"
              >
                <option value="relevance">Sort: Best match</option>
                <option value="recent">Sort: Recently added</option>
                <option value="stage">Sort: Company stage</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {PRIMARY_INDUSTRIES.map((ind) => {
              const active = industry === ind.value;
              return (
                <button
                  key={ind.value}
                  onClick={() => {
                    setIndustry(ind.value);
                    setPage(1);
                  }}
                  className={`relative rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    active
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-stone-200/80 bg-[#FAF9F7] text-zinc-600 hover:border-stone-300 hover:text-zinc-900"
                  }`}
                >
                  {ind.label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-stone-200/60 bg-white p-6"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-stone-200/70" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40 rounded bg-stone-200/70" />
                  <div className="h-3 w-28 rounded bg-stone-200/50" />
                </div>
              </div>
              <div className="mt-6 h-16 rounded-xl bg-stone-100" />
              <div className="mt-4 h-20 rounded-xl bg-stone-100" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-stone-200 bg-white p-14 text-center shadow-xs"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-zinc-500">
            <Search className="h-5 w-5" />
          </div>
          <h2 className="font-editorial mt-4 text-2xl font-medium text-zinc-900">
            No connections match those filters
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-500">
            Try broadening your industry or lowering the minimum match score to explore more
            Indian startup founders.
          </p>
          <MotionButton
            onClick={resetAll}
            className="mt-5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Reset all filters
          </MotionButton>
        </motion.div>
      ) : viewMode === "grid" ? (
        <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const matchedSkills = item.match.overlapFacts?.matchedSkills || [];
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                  whileHover={{ y: -3 }}
                  transition={{
                    ...SPRING_GENTLE,
                    opacity: { duration: 0.25, delay: Math.min(idx * 0.03, 0.2) },
                  }}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-stone-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <FounderAvatar name={item.name} size="md" />
                        <div className="min-w-0">
                          <Link
                            href={`/founders/${item.id}`}
                            className="block truncate text-base font-semibold tracking-tight text-zinc-900 transition-colors group-hover:text-indigo-700"
                          >
                            {item.name}
                          </Link>
                          <div className="truncate text-xs text-zinc-500">{item.designation}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <MatchRing score={item.match.totalScore} size={44} />
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          animate={item.saved ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                          transition={{ duration: 0.25 }}
                          onClick={() => toggleSave(item)}
                          title={item.saved ? "Remove from saved" : "Save founder"}
                          className={`rounded-lg border p-2 transition-colors ${
                            item.saved
                              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                              : "border-stone-200 text-zinc-400 hover:border-stone-300 hover:text-zinc-800"
                          }`}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={item.saved ? "currentColor" : "none"}
                          />
                        </motion.button>
                        <button
                          onClick={() => dismissFounder(item)}
                          title="Hide founder"
                          className="rounded-lg border border-transparent p-1.5 text-zinc-300 transition-colors hover:border-stone-200 hover:text-zinc-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <StartupMonogram name={item.startup.name} size="sm" />
                      <span className="text-sm font-semibold text-zinc-900">
                        {item.startup.name}
                      </span>
                      <span className="rounded-full border border-stone-200 bg-[#FAF9F7] px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        {item.startup.industry}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                        <MapPin className="h-3 w-3" />
                        {item.startup.headquarters}
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                      {item.startup.oneLiner || item.startup.description}
                    </p>

                    <div className="mt-4 rounded-xl border border-stone-200/70 bg-[#FAF9F7] p-3.5 transition-colors group-hover:border-stone-200">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                          Why this connection?
                        </span>
                        <EmailStatusBadge status={item.email?.status || "Unknown"} />
                      </div>
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-zinc-700">
                        {item.match.reasons.slice(0, 2).map((r, i) => (
                          <li key={i} className="line-clamp-2">
                            • {r}
                          </li>
                        ))}
                      </ul>
                      {matchedSkills.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {matchedSkills.slice(0, 4).map((sk) => (
                            <span
                              key={sk}
                              className="rounded-md border border-stone-200/80 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3.5">
                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      {item.linkedinUrl && (
                        <a
                          href={item.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-600 transition-colors hover:text-indigo-700"
                        >
                          LinkedIn <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {item.startup.website && (
                        <a
                          href={item.startup.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-600 transition-colors hover:text-indigo-700"
                        >
                          Website <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/founders/${item.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-all hover:bg-stone-50"
                      >
                        View profile
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                      <MotionButton
                        onClick={() => handleGenerateEmail(item.id)}
                        disabled={generatingId === item.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {generatingId === item.id ? "Drafting..." : "Write intro"}
                      </MotionButton>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
          className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5">Match</th>
                  <th className="px-5 py-3.5">Founder</th>
                  <th className="px-5 py-3.5">Startup</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Why this connection</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item.id} className="group transition-colors hover:bg-[#FAF9F7]/80">
                    <td className="px-5 py-4">
                      <MatchRing score={item.match.totalScore} size={38} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <FounderAvatar name={item.name} size="sm" />
                        <div>
                          <Link
                            href={`/founders/${item.id}`}
                            className="font-semibold text-zinc-900 hover:text-indigo-700"
                          >
                            {item.name}
                          </Link>
                          <div className="text-[11px] text-zinc-500">{item.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <StartupMonogram name={item.startup.name} size="xs" />
                        <div>
                          <div className="font-medium text-zinc-900">{item.startup.name}</div>
                          <div className="text-[11px] text-zinc-500">{item.startup.industry}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-600">{item.startup.headquarters}</td>
                    <td className="px-5 py-4 max-w-xs">
                      <div className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                        {item.match.primaryConnection}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => toggleSave(item)}
                          className={`rounded-lg border p-1.5 ${
                            item.saved
                              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                              : "border-stone-200 text-zinc-400 hover:text-zinc-800"
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={item.saved ? "currentColor" : "none"}
                          />
                        </motion.button>
                        <Link
                          href={`/founders/${item.id}`}
                          className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                        >
                          Profile
                        </Link>
                        <MotionButton
                          onClick={() => handleGenerateEmail(item.id)}
                          disabled={generatingId === item.id}
                          className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                          Write intro
                        </MotionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-5 py-3 shadow-xs">
          <MotionButton
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </MotionButton>
          <span className="font-mono text-xs text-zinc-500">
            Page {page} of {totalPages}
          </span>
          <MotionButton
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </MotionButton>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="h-24 animate-pulse rounded-2xl bg-stone-200/60" />
          <div className="h-72 animate-pulse rounded-2xl bg-stone-200/60" />
        </div>
      }
    >
      <DiscoverFoundersInner />
    </Suspense>
  );
}
