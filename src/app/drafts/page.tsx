"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  RefreshCw,
  Save,
  Copy,
  Check,
  CheckCircle2,
  ExternalLink,
  Send,
  AlertTriangle,
  Trash2,
  Mail,
} from "lucide-react";
import { EmailStatusBadge, OutreachStatusBadge } from "@/components/Badges";
import { FounderAvatar, MatchRing, StartupMonogram } from "@/components/ui";
import { AmbientGlow } from "@/components/background";
import {
  EASE_EDITORIAL,
  MotionButton,
  MotionModal,
  MotionToast,
  Reveal,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion";

interface DraftItem {
  id: string;
  founderId: string;
  subject: string;
  body: string;
  highlightedLine: string | null;
  factsUsed: string[];
  generationEngine: string;
  tone: string;
  reviewed: boolean;
  status: string;
  updatedAt: string;
  founder: {
    id: string;
    name: string;
    designation: string;
    background: string;
    linkedinUrl: string | null;
    companyName: string;
    industry: string;
    headquarters: string;
    website: string | null;
    email: string | null;
    emailStatus: string;
    matchScore: number;
    primaryConnection: string;
  };
}

type ComposerTone = "professional" | "friendly" | "direct";

function toComposerTone(raw: string): ComposerTone {
  if (raw === "friendly" || raw === "curious") return "friendly";
  if (raw === "direct" || raw === "technical") return "direct";
  return "professional";
}

function DraftsWorkspaceInner() {
  const searchParams = useSearchParams();
  const targetFounderId = searchParams.get("founderId");

  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tone, setTone] = useState<ComposerTone>("professional");
  const [contentVersion, setContentVersion] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "info" | "error"; text: string } | null>(
    null
  );

  const [testModalOpen, setTestModalOpen] = useState(false);
  const [ownEmail, setOwnEmail] = useState("");
  const [confirmOwn, setConfirmOwn] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    try {
      const [draftsRes, settingsRes] = await Promise.all([
        fetch("/api/emails/drafts"),
        fetch("/api/settings"),
      ]);
      const data = await draftsRes.json();
      const sData = await settingsRes.json();
      const list: DraftItem[] = data.drafts || [];
      setDrafts(list);
      if (sData?.profileEmail) setOwnEmail(sData.profileEmail);

      if (list.length > 0) {
        const matchByFounder = targetFounderId
          ? list.find((d) => d.founderId === targetFounderId)
          : null;
        const pick = matchByFounder || list[0];
        setSelectedId(pick.id);
        setSubject(pick.subject);
        setBody(pick.body);
        setTone(toComposerTone(pick.tone));
      }
    } finally {
      setLoading(false);
    }
  }, [targetFounderId]);

  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const selected = drafts.find((d) => d.id === selectedId) || null;

  function showToast(text: string, type: "success" | "info" | "error" = "success") {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2600);
  }

  function selectDraft(d: DraftItem) {
    setSelectedId(d.id);
    setSubject(d.subject);
    setBody(d.body);
    setTone(toComposerTone(d.tone));
    setContentVersion((v) => v + 1);
    setToast(null);
  }

  async function handleSave(markReviewed = false) {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/emails/drafts/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          body,
          reviewed: markReviewed ? true : selected.reviewed,
          status: markReviewed ? "Reviewed" : selected.status,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id
              ? {
                  ...d,
                  subject: data.draft.subject,
                  body: data.draft.body,
                  reviewed: data.draft.reviewed,
                  status: data.draft.status,
                }
              : d
          )
        );
        showToast(
          markReviewed ? "Marked as reviewed and synced to Outreach." : "Draft saved.",
          "success"
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerate(nextTone: ComposerTone = tone) {
    if (!selected) return;
    setTone(nextTone);
    setRegenerating(true);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderId: selected.founderId,
          tone: nextTone,
          createDraft: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.draft) {
        setSubject(data.draft.subject);
        setBody(data.draft.body);
        setContentVersion((v) => v + 1);
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id
              ? {
                  ...d,
                  subject: data.draft.subject,
                  body: data.draft.body,
                  highlightedLine: data.draft.highlightedLine,
                  factsUsed: data.draft.factsUsed,
                  generationEngine: data.draft.generationEngine,
                  tone: nextTone,
                  reviewed: false,
                  status: "Draft",
                }
              : d
          )
        );
        showToast(`Refreshed in ${nextTone} tone using verified facts.`, "success");
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/emails/drafts/${id}`, { method: "DELETE" });
    if (res.ok) {
      const next = drafts.filter((d) => d.id !== id);
      setDrafts(next);
      if (next.length > 0) selectDraft(next[0]);
      else setSelectedId(null);
      showToast("Draft deleted.", "info");
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleTestSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !confirmOwn) return;
    setSendingTest(true);
    try {
      const res = await fetch("/api/emails/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftId: selected.id,
          recipientEmail: ownEmail,
          confirmOwnEmail: true,
        }),
      });
      const data = await res.json();
      setTestModalOpen(false);
      setConfirmOwn(false);
      if (data.sent) {
        showToast(data.message, "success");
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === selected.id ? { ...d, status: "Test Sent", reviewed: true } : d
          )
        );
      } else {
        showToast(
          data.message || data.error || "Test send was not performed.",
          res.ok ? "info" : "error"
        );
      }
    } finally {
      setSendingTest(false);
    }
  }

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  const mailtoHref = selected?.founder.email
    ? `mailto:${encodeURIComponent(selected.founder.email)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`
    : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-20 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="h-[520px] animate-pulse rounded-2xl bg-stone-200/60" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Reveal y={10}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Start a meaningful conversation.
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Craft concise, grounded introductions—every line ties back to real facts in your
              profile and the founder&apos;s work.
            </p>
          </div>
          <Link
            href="/discover"
            className="self-start rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-stone-50 sm:self-auto"
          >
            + Draft for another founder
          </Link>
        </div>
      </Reveal>

      <MotionToast message={toast} />

      {drafts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-stone-200 bg-white p-14 text-center shadow-xs"
        >
          <Mail className="mx-auto h-7 w-7 text-zinc-400" />
          <h2 className="font-editorial mt-4 text-2xl font-medium text-zinc-900">
            Your writing desk is empty
          </h2>
          <p className="mt-1.5 text-sm text-zinc-500">
            Open Discover or a Founder Profile and choose &ldquo;Write a personalized
            introduction&rdquo;.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-block rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Discover founders
          </Link>
        </motion.div>
      ) : (
        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12">
          <AmbientGlow variant="email" position="center" className="-top-6" />
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="rounded-2xl border border-stone-200/90 bg-white p-3 shadow-xs lg:col-span-3"
          >
            <div className="px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Drafts ({drafts.length})
            </div>
            <div className="max-h-[580px] space-y-1.5 overflow-y-auto">
              {drafts.map((d) => {
                const active = d.id === selectedId;
                return (
                  <button
                    key={d.id}
                    onClick={() => selectDraft(d)}
                    className={`relative w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-indigo-200 bg-[#FAF9F7] shadow-xs"
                        : "border-transparent hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-zinc-900">
                        {d.founder.name}
                      </span>
                      <span className="font-mono text-[10px] font-medium text-indigo-700">
                        {d.founder.matchScore}%
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {d.founder.companyName}
                    </div>
                    <div className="mt-2">
                      <OutreachStatusBadge status={d.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06, ease: EASE_EDITORIAL }}
              className="relative z-10 flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-xs lg:col-span-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div className="flex items-center gap-3">
                    <FounderAvatar name={selected.founder.name} size="sm" />
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/founders/${selected.founder.id}`}
                          className="text-sm font-semibold text-zinc-900 hover:text-indigo-700"
                        >
                          {selected.founder.name}
                        </Link>
                        <MatchRing score={selected.founder.matchScore} size={30} />
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {selected.founder.designation} · {selected.founder.companyName}
                      </div>
                    </div>
                  </div>

                  <div className="relative inline-flex items-center rounded-xl border border-stone-200 bg-[#FAF9F7] p-0.5">
                    {(["professional", "friendly", "direct"] as ComposerTone[]).map((t) => {
                      const active = tone === t;
                      return (
                        <button
                          key={t}
                          onClick={() => handleRegenerate(t)}
                          disabled={regenerating}
                          className={`relative z-10 rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                            active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-800"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="composer-tone-pill"
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 -z-10 rounded-lg bg-white shadow-xs"
                            />
                          )}
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {regenerating ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="my-8 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-indigo-700">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Writing grounded introduction in {tone} tone</span>
                        <span className="inline-flex gap-0.5">
                          <motion.span
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{ repeat: Infinity, duration: 1.1, delay: 0 }}
                          >
                            .
                          </motion.span>
                          <motion.span
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{ repeat: Infinity, duration: 1.1, delay: 0.2 }}
                          >
                            .
                          </motion.span>
                          <motion.span
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{ repeat: Infinity, duration: 1.1, delay: 0.4 }}
                          >
                            .
                          </motion.span>
                        </span>
                      </div>
                      <div className="h-9 animate-pulse rounded-lg bg-stone-100" />
                      <div className="h-56 animate-pulse rounded-xl bg-stone-100" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`${selected.id}-${contentVersion}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                          Subject
                        </label>
                        <input
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="mt-1 w-full border-b border-stone-200 bg-transparent pb-2 text-base font-medium text-zinc-900 transition-colors focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                            Message
                          </label>
                          <span
                            className={`font-mono text-[11px] transition-colors ${
                              wordCount >= 75 && wordCount <= 135
                                ? "text-emerald-700"
                                : "text-amber-700"
                            }`}
                          >
                            {wordCount} words
                          </span>
                        </div>
                        <textarea
                          rows={11}
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          className="mt-2 w-full resize-y rounded-xl border border-stone-200/80 bg-[#FAF9F7]/60 p-4 text-[14.5px] leading-[1.7] text-zinc-800 transition-colors focus:border-indigo-400 focus:bg-white focus:outline-none"
                        />
                      </div>

                      {selected.highlightedLine && (
                        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3.5 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-indigo-800">
                            <Sparkles className="h-3.5 w-3.5" />
                            Highlighted personal connection
                          </div>
                          <p className="mt-1 leading-relaxed text-indigo-950">
                            {selected.highlightedLine}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <MotionButton
                    onClick={() => handleRegenerate(tone)}
                    disabled={regenerating}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
                    Regenerate
                  </MotionButton>
                  <MotionButton
                    onClick={() => handleSave(false)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    <Save className="h-3.5 w-3.5" /> Save draft
                  </MotionButton>
                  <MotionButton
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copied ? (
                        <motion.span
                          key="check"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center gap-1 text-emerald-600"
                        >
                          <Check className="h-3.5 w-3.5" /> Copied
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center gap-1"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </MotionButton>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:text-rose-600"
                    title="Delete draft"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <MotionButton
                    onClick={() => handleSave(true)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark reviewed
                  </MotionButton>
                  <MotionButton
                    onClick={() => setTestModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    <Send className="h-3.5 w-3.5" /> Test to self
                  </MotionButton>
                </div>
              </div>
            </motion.div>
          )}

          {selected && (
            <motion.aside
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.12, ease: EASE_EDITORIAL }}
              className="space-y-5 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs lg:col-span-3"
            >
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Why this email feels personal
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Only verified profile and startup facts are used.
                </p>
              </div>

              <StaggerContainer stagger={0.05} delayChildren={0.14} className="space-y-2.5">
                {selected.factsUsed.map((fact, idx) => {
                  const [label, ...rest] = fact.split(":");
                  return (
                    <StaggerItem key={idx} y={8}>
                      <div className="rounded-xl border border-stone-200/70 bg-[#FAF9F7] p-3 text-xs">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                          {rest.length > 0 ? label : "Grounded Fact"}
                        </div>
                        <div className="mt-0.5 text-zinc-800">
                          {rest.length > 0 ? rest.join(":").trim() : fact}
                        </div>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>

              <div className="border-t border-stone-100 pt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-700">Email status</span>
                  <EmailStatusBadge status={selected.founder.emailStatus} />
                </div>
                <div className="rounded-lg bg-[#FAF9F7] p-2.5 font-mono text-[11px] text-zinc-700 break-all">
                  {selected.founder.email || "Not publicly available"}
                </div>
                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-50"
                  >
                    Open in mail client <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="border-t border-stone-100 pt-4 text-xs">
                <div className="flex items-center gap-2 font-medium text-zinc-800">
                  <StartupMonogram name={selected.founder.companyName} size="xs" />
                  {selected.founder.companyName}
                </div>
                <p className="mt-1.5 line-clamp-4 text-[11px] leading-relaxed text-zinc-500">
                  {selected.founder.background}
                </p>
                <Link
                  href={`/founders/${selected.founder.id}`}
                  className="mt-2.5 inline-block text-xs font-medium text-indigo-700 hover:underline"
                >
                  View full founder profile →
                </Link>
              </div>
            </motion.aside>
          )}
        </div>
      )}

      <MotionModal open={testModalOpen} onClose={() => setTestModalOpen(false)} maxWidth="max-w-md">
        <div className="flex items-center gap-2 text-amber-700">
          <AlertTriangle className="h-5 w-5" />
          <h3 className="text-base font-semibold text-zinc-900">
            Send test preview to your own email
          </h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600">
          FounderReach never sends automated emails to actual founders. This sends a preview only
          to your own profile email if SMTP is configured in <code>.env</code>.
        </p>
        <form onSubmit={handleTestSend} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700">
              Your profile email address
            </label>
            <input
              type="email"
              required
              value={ownEmail}
              onChange={(e) => setOwnEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-start gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={confirmOwn}
              onChange={(e) => setConfirmOwn(e.target.checked)}
              className="mt-0.5 rounded border-stone-300"
            />
            <span>
              I confirm this is my own email address and understand no founder will be contacted.
            </span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTestModalOpen(false)}
              className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-medium text-zinc-700"
            >
              Cancel
            </button>
            <MotionButton
              type="submit"
              disabled={!confirmOwn || sendingTest}
              className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {sendingTest ? "Sending..." : "Send test preview"}
            </MotionButton>
          </div>
        </form>
      </MotionModal>
    </div>
  );
}

export default function DraftsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="h-20 animate-pulse rounded-2xl bg-stone-200/60" />
          <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />
        </div>
      }
    >
      <DraftsWorkspaceInner />
    </Suspense>
  );
}
