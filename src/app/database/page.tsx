"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Plus,
  Download,
  Upload,
  ExternalLink,
  X,
  LayoutGrid,
  Table2,
  MapPin,
} from "lucide-react";
import { EmailStatusBadge } from "@/components/Badges";
import { StartupMonogram } from "@/components/ui";
import {
  AnimatedProgress,
  HoverCard,
  MotionButton,
  MotionModal,
  MotionToast,
  Reveal,
  SPRING_SNAPPY,
} from "@/components/motion";

interface StartupRow {
  id: string;
  name: string;
  slug: string;
  oneLiner: string | null;
  description: string;
  industry: string;
  website: string | null;
  headquarters: string;
  foundedYear: number | null;
  stage: string | null;
  careersPage: string | null;
  sourceUrl: string;
  mxValid: boolean;
  completeness: number;
  founders: Array<{
    id: string;
    name: string;
    designation: string;
    linkedinUrl: string | null;
    email: string | null;
    emailStatus: string;
  }>;
}

export default function StartupDatabasePage() {
  const [items, setItems] = useState<StartupRow[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("All");
  const [verification, setVerification] = useState("All");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    industry: "AI/ML",
    headquarters: "Bengaluru, KA, India",
    website: "",
    foundedYear: "2024",
    stage: "Seed",
    careersPage: "",
    sourceUrl: "https://www.ycombinator.com/companies",
    description: "",
    founderName: "",
    founderDesignation: "Co-Founder & CEO",
    founderBackground: "",
    founderLinkedin: "",
    founderEmail: "",
    emailStatus: "Unknown",
  });

  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState("");

  const loadStartups = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, industry, verification });
      const res = await fetch(`/api/startups?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      if (data.industries) setIndustries(data.industries);
    } finally {
      setLoading(false);
    }
  }, [search, industry, verification]);

  useEffect(() => {
    loadStartups();
  }, [loadStartups]);

  async function handleAddStartup(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/startups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...addForm,
        foundedYear: addForm.foundedYear ? Number(addForm.foundedYear) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Could not add startup." });
    } else {
      setAddOpen(false);
      setFeedback({ type: "success", text: `Added ${addForm.name} and recomputed matches.` });
      await loadStartups();
    }
  }

  async function handleImportCsv(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/startups/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: csvText }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "CSV import failed." });
    } else {
      setImportOpen(false);
      setCsvText("");
      setFeedback({
        type: "success",
        text: `Imported ${data.createdStartups} startups and ${data.createdFounders} founders (${data.skippedDuplicates} duplicates skipped).`,
      });
      await loadStartups();
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Reveal y={10}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Startup directory
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              {items.length} Indian startups curated with source URLs, completeness scores, and
              transparent email verification labels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative inline-flex rounded-xl border border-stone-200 bg-white p-0.5">
              {(
                [
                  { id: "table", label: "Table", Icon: Table2 },
                  { id: "cards", label: "Cards", Icon: LayoutGrid },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    onClick={() => setViewMode(id)}
                    className={`relative z-10 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active ? "text-zinc-900" : "text-zinc-500"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="db-view-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-lg bg-stone-100"
                      />
                    )}
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                );
              })}
            </div>
            <a
              href="/api/startups/export"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </a>
            <MotionButton
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
            >
              <Upload className="h-3.5 w-3.5" /> Import CSV
            </MotionButton>
            <MotionButton
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" /> Add startup
            </MotionButton>
          </div>
        </div>
      </Reveal>

      <MotionToast message={feedback} />

      <Reveal delay={0.04} y={10}>
        <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-xs sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search startup, founder, or city..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700"
          >
            <option value="All">Industry: All</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
          <select
            value={verification}
            onChange={(e) => setVerification(e.target.value)}
            className="rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-zinc-700"
          >
            <option value="All">Email Verification: All</option>
            <option value="Publicly listed">Publicly listed</option>
            <option value="Inferred">Inferred</option>
            <option value="Unknown">Unknown</option>
          </select>
        </div>
      </Reveal>

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-stone-200/60" />
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <HoverCard
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition-[border-color,box-shadow] hover:border-stone-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <StartupMonogram name={s.name} size="md" />
                    <div>
                      <div className="text-sm font-semibold text-zinc-900">{s.name}</div>
                      <div className="text-[11px] text-zinc-500">{s.industry}</div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500">{s.completeness}%</span>
                </div>
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                  {s.oneLiner || s.description}
                </p>
                <div className="mt-2.5 flex items-center gap-1 text-[11px] text-zinc-500">
                  <MapPin className="h-3 w-3" /> {s.headquarters}
                </div>
                <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3">
                  {s.founders.map((f) => (
                    <div key={f.id} className="flex items-center justify-between gap-2 text-xs">
                      <Link
                        href={`/founders/${f.id}`}
                        className="truncate font-medium text-zinc-800 hover:text-indigo-700"
                      >
                        {f.name}
                      </Link>
                      <EmailStatusBadge status={f.emailStatus} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                <a
                  href={s.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-700 hover:underline"
                >
                  Source <ExternalLink className="h-3 w-3" />
                </a>
                {s.website && (
                  <a
                    href={s.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-600 hover:underline"
                  >
                    Website <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </HoverCard>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Industry & HQ</th>
                  <th className="px-5 py-3.5">Founders & Verification</th>
                  <th className="px-5 py-3.5">Completeness</th>
                  <th className="px-5 py-3.5">Sources</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-[#FAF9F7]/70">
                    <td className="px-5 py-4 align-top max-w-xs">
                      <div className="flex items-center gap-2.5">
                        <StartupMonogram name={s.name} size="sm" />
                        <span className="text-sm font-semibold text-zinc-900">{s.name}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-zinc-600">
                        {s.oneLiner || s.description}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="inline-block rounded-full border border-stone-200 bg-[#FAF9F7] px-2.5 py-0.5 font-medium text-zinc-700">
                        {s.industry}
                      </span>
                      <div className="mt-1.5 text-zinc-600">{s.headquarters}</div>
                      {s.foundedYear && (
                        <div className="text-[11px] text-zinc-400">Est. {s.foundedYear}</div>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top space-y-1.5">
                      {s.founders.map((f) => (
                        <div key={f.id} className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/founders/${f.id}`}
                            className="font-medium text-zinc-900 hover:text-indigo-700"
                          >
                            {f.name}
                          </Link>
                          <EmailStatusBadge status={f.emailStatus} />
                        </div>
                      ))}
                    </td>
                    <td className="px-5 py-4 align-top w-32">
                      <div className="mb-1 font-mono text-[11px] text-zinc-600">
                        {s.completeness}%
                      </div>
                      <AnimatedProgress percent={s.completeness} />
                    </td>
                    <td className="px-5 py-4 align-top space-y-1">
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-700 hover:underline"
                      >
                        Directory <ExternalLink className="h-3 w-3" />
                      </a>
                      {s.website && (
                        <div>
                          <a
                            href={s.website}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-zinc-600 hover:underline"
                          >
                            Website <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <MotionModal open={addOpen} onClose={() => setAddOpen(false)} maxWidth="max-w-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900">
            Add verified startup & founder
          </h3>
          <button onClick={() => setAddOpen(false)} className="text-zinc-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleAddStartup} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Company Name *"
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              placeholder="Industry *"
              value={addForm.industry}
              onChange={(e) => setAddForm({ ...addForm, industry: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              placeholder="Headquarters *"
              value={addForm.headquarters}
              onChange={(e) => setAddForm({ ...addForm, headquarters: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              placeholder="Website (https://...)"
              value={addForm.website}
              onChange={(e) => setAddForm({ ...addForm, website: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
          </div>
          <input
            required
            placeholder="Source URL *"
            value={addForm.sourceUrl}
            onChange={(e) => setAddForm({ ...addForm, sourceUrl: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3 py-2"
          />
          <textarea
            required
            rows={2}
            placeholder="Description (min 10 chars) *"
            value={addForm.description}
            onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-3 border-t border-stone-100 pt-2">
            <input
              required
              placeholder="Founder Name *"
              value={addForm.founderName}
              onChange={(e) => setAddForm({ ...addForm, founderName: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              required
              placeholder="Designation *"
              value={addForm.founderDesignation}
              onChange={(e) =>
                setAddForm({ ...addForm, founderDesignation: e.target.value })
              }
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              placeholder="LinkedIn URL"
              value={addForm.founderLinkedin}
              onChange={(e) => setAddForm({ ...addForm, founderLinkedin: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
            <input
              placeholder="Public Email (optional)"
              value={addForm.founderEmail}
              onChange={(e) => setAddForm({ ...addForm, founderEmail: e.target.value })}
              className="rounded-xl border border-stone-200 px-3 py-2"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Founder Background *"
            value={addForm.founderBackground}
            onChange={(e) => setAddForm({ ...addForm, founderBackground: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3 py-2"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-xl border border-stone-200 px-4 py-2 font-medium text-zinc-700"
            >
              Cancel
            </button>
            <MotionButton
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              Save record
            </MotionButton>
          </div>
        </form>
      </MotionModal>

      <MotionModal open={importOpen} onClose={() => setImportOpen(false)} maxWidth="max-w-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900">Import startups CSV</h3>
          <button onClick={() => setImportOpen(false)} className="text-zinc-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Required headers: <code>startup_name,industry,headquarters,founder_name</code>.
        </p>
        <form onSubmit={handleImportCsv} className="mt-3 space-y-3">
          <input
            type="file"
            accept=".csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) setCsvText(await file.text());
            }}
            className="block w-full text-xs text-zinc-600"
          />
          <textarea
            rows={6}
            required
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="Paste CSV text or select a .csv file..."
            className="w-full rounded-xl border border-stone-200 p-2.5 font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-medium text-zinc-700"
            >
              Cancel
            </button>
            <MotionButton
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Import CSV
            </MotionButton>
          </div>
        </form>
      </MotionModal>
    </div>
  );
}
