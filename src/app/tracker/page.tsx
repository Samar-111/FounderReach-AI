"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Kanban, Table2, Calendar, Check } from "lucide-react";
import { OUTREACH_STATUSES } from "@/lib/types";
import { EmailStatusBadge, OutreachStatusBadge } from "@/components/Badges";
import { FounderAvatar, StartupMonogram } from "@/components/ui";
import { AmbientGlow } from "@/components/background";
import {
  AnimatedCounter,
  EASE_EDITORIAL,
  Reveal,
  SPRING_GENTLE,
  SPRING_SNAPPY,
} from "@/components/motion";

interface OutreachRow {
  id: string;
  founderId: string;
  founderName: string;
  designation: string;
  companyName: string;
  industry: string;
  email: string | null;
  emailStatus: string;
  matchScore: number;
  subject: string;
  status: string;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string;
  updatedAt: string;
}

const PIPELINE_COLUMNS = [
  "Draft",
  "Reviewed",
  "Test Sent",
  "Ready to Send",
  "Contacted",
  "Replied",
  "Follow-up Needed",
  "Not Interested",
];

export default function OutreachTrackerPage() {
  const [items, setItems] = useState<OutreachRow[]>([]);
  const [stats, setStats] = useState<Array<{ status: string; count: number }>>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"pipeline" | "table">("pipeline");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedPing, setSavedPing] = useState<string | null>(null);

  const loadOutreach = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        status: viewMode === "pipeline" ? "All" : statusFilter,
        search,
      });
      const res = await fetch(`/api/outreach?${qs.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setStats(data.stats || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, viewMode]);

  useEffect(() => {
    loadOutreach();
  }, [loadOutreach]);

  async function updateRecord(
    id: string,
    patch: { status?: string; notes?: string; followUpDate?: string | null }
  ) {
    if (patch.status) {
      setItems((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status: patch.status! } : row))
      );
    }
    setSavingId(id);
    try {
      const res = await fetch(`/api/outreach/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setSavedPing(id);
        setTimeout(() => setSavedPing(null), 1400);
        await loadOutreach();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="relative mx-auto max-w-7xl space-y-6">
      <AmbientGlow variant="dashboard" position="top" className="-top-10 h-60" />
      <Reveal y={10}>
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Outreach pipeline
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Track drafts, manual outreach status, replies, and follow-ups. No real founder
              emails are sent automatically.
            </p>
          </div>

          <div className="relative inline-flex self-start rounded-xl border border-stone-200 bg-white p-0.5 sm:self-auto">
            {(
              [
                { id: "pipeline", label: "Pipeline", Icon: Kanban },
                { id: "table", label: "Table", Icon: Table2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  onClick={() => setViewMode(id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tracker-view-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 -z-10 rounded-lg bg-stone-100"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.04} y={10}>
        <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search founder, company, subject, or notes..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF9F7] py-2 pl-9 pr-3 text-xs transition-all focus:border-indigo-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {stats
              .filter(
                (s) =>
                  s.count > 0 || ["Draft", "Reviewed", "Contacted", "Replied"].includes(s.status)
              )
              .map((st) => (
                <button
                  key={st.status}
                  onClick={() => {
                    if (viewMode === "table") {
                      setStatusFilter(statusFilter === st.status ? "All" : st.status);
                    }
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    viewMode === "table" && statusFilter === st.status
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-stone-200 bg-[#FAF9F7] text-zinc-600"
                  }`}
                >
                  {st.status}{" "}
                  <span className="ml-0.5 font-mono text-zinc-900">
                    <AnimatedCounter value={st.count} />
                  </span>
                </button>
              ))}
          </div>
        </div>
      </Reveal>

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-stone-200/60" />
      ) : items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-stone-200 bg-white p-14 text-center shadow-xs"
        >
          <Kanban className="mx-auto h-7 w-7 text-zinc-400" />
          <h2 className="font-editorial mt-4 text-2xl font-medium text-zinc-900">
            No conversations tracked yet
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500">
            Generate an email draft for any founder to start tracking your pipeline.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-block rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Discover founders
          </Link>
        </motion.div>
      ) : viewMode === "pipeline" ? (
        <motion.div layout className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_COLUMNS.map((col) => {
            const colItems = items.filter((i) => i.status === col);
            return (
              <div
                key={col}
                className="flex w-72 shrink-0 flex-col rounded-2xl border border-stone-200/90 bg-[#F4F3EF]/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-zinc-800">{col}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 shadow-2xs">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <AnimatePresence mode="popLayout">
                    {colItems.length === 0 ? (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-xl border border-dashed border-stone-300/80 py-8 text-center text-[11px] text-zinc-400"
                      >
                        Empty stage
                      </motion.div>
                    ) : (
                      colItems.map((row) => (
                        <motion.div
                          key={row.id}
                          layout
                          layoutId={`outreach-card-${row.id}`}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          whileHover={{ y: -2 }}
                          transition={SPRING_GENTLE}
                          className="rounded-xl border border-stone-200/90 bg-white p-3.5 shadow-xs transition-shadow hover:border-stone-300 hover:shadow-sm space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <FounderAvatar name={row.founderName} size="sm" />
                              <div className="min-w-0">
                                <Link
                                  href={`/founders/${row.founderId}`}
                                  className="block truncate text-xs font-semibold text-zinc-900 hover:text-indigo-700"
                                >
                                  {row.founderName}
                                </Link>
                                <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                                  <StartupMonogram name={row.companyName} size="xs" />
                                  <span className="truncate">{row.companyName}</span>
                                </div>
                              </div>
                            </div>
                            <span className="font-mono text-[10px] font-semibold text-indigo-700">
                              {row.matchScore}%
                            </span>
                          </div>

                          <p className="line-clamp-2 text-[11px] font-medium text-zinc-700">
                            {row.subject}
                          </p>

                          <div className="flex items-center justify-between text-[10px] text-zinc-400">
                            <span>Updated {new Date(row.updatedAt).toLocaleDateString()}</span>
                            {row.followUpDate && (
                              <span className="inline-flex items-center gap-0.5 text-amber-700">
                                <Calendar className="h-2.5 w-2.5" />
                                {new Date(row.followUpDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 border-t border-stone-100 pt-2">
                            <select
                              value={row.status}
                              disabled={savingId === row.id}
                              onChange={(e) => updateRecord(row.id, { status: e.target.value })}
                              className="flex-1 rounded-lg border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-[11px] font-medium text-zinc-700"
                            >
                              {OUTREACH_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  Move: {st}
                                </option>
                              ))}
                            </select>
                            <Link
                              href={`/drafts?founderId=${row.founderId}`}
                              className="rounded-lg border border-stone-200 px-2 py-1 text-[11px] font-medium text-indigo-700 transition-colors hover:bg-indigo-50"
                            >
                              Draft
                            </Link>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
          className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-4 py-3.5">Founder & Startup</th>
                  <th className="px-4 py-3.5">Subject</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Follow-up</th>
                  <th className="px-4 py-3.5">Notes</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#FAF9F7]/60">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/founders/${row.founderId}`}
                        className="font-semibold text-zinc-900 hover:text-indigo-700"
                      >
                        {row.founderName}
                      </Link>
                      <div className="text-[11px] text-zinc-500">{row.companyName}</div>
                      <div className="mt-1">
                        <EmailStatusBadge status={row.emailStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="line-clamp-2 text-zinc-800">{row.subject}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={row.status}
                        disabled={savingId === row.id}
                        onChange={(e) => updateRecord(row.id, { status: e.target.value })}
                        className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-xs font-medium"
                      >
                        {OUTREACH_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <div className="mt-1">
                        <OutreachStatusBadge status={row.status} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="date"
                        defaultValue={
                          row.followUpDate
                            ? new Date(row.followUpDate).toISOString().slice(0, 10)
                            : ""
                        }
                        onChange={(e) =>
                          updateRecord(row.id, {
                            followUpDate: e.target.value ? e.target.value : null,
                          })
                        }
                        className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <div className="flex items-center gap-1">
                        <input
                          defaultValue={row.notes || ""}
                          onBlur={(e) => {
                            if (e.target.value !== (row.notes || "")) {
                              updateRecord(row.id, { notes: e.target.value });
                            }
                          }}
                          placeholder="Add note..."
                          className="w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-1 text-xs"
                        />
                        {savedPing === row.id && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/drafts?founderId=${row.founderId}`}
                        className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                      >
                        Edit draft
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
