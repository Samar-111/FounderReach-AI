"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  UploadCloud,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Save,
  FileText,
  AlertTriangle,
  RotateCcw,
  Award,
  Info,
} from "lucide-react";
import { OnboardingProvider, useOnboarding } from "@/components/profile/OnboardingContext";
import {
  EASE_EDITORIAL,
  MotionButton,
  MotionToast,
  Reveal,
  SPRING_SNAPPY,
} from "@/components/motion";

const STEPS = [
  { id: 1, title: "Upload & review resume", short: "Resume" },
  { id: 2, title: "Personal details", short: "Details" },
  { id: 3, title: "Skills & experience", short: "Experience" },
  { id: 4, title: "Career interests", short: "Interests" },
  { id: 5, title: "Startup industries", short: "Industries" },
  { id: 6, title: "Review profile", short: "Review" },
];

const GENERAL_INTEREST_OPTIONS = [
  "Software Development",
  "Product Engineering",
  "Backend Engineering",
  "Full-Stack Development",
  "Frontend Engineering",
  "Distributed Systems",
  "Cloud & DevOps",
  "AI/ML",
  "Data Engineering",
  "Developer Tools",
  "Fintech Infrastructure",
  "Mobile Engineering",
];

const GENERAL_ROLE_OPTIONS = [
  "Software Engineer Intern",
  "Backend Developer Intern",
  "Full Stack Developer Intern",
  "Frontend Developer Intern",
  "AI Engineer Intern",
  "ML Engineer Intern",
  "DevOps / Cloud Intern",
  "Founding Engineer Intern",
];

const STARTUP_INDUSTRIES = [
  "AI/ML",
  "SaaS",
  "Developer Tools",
  "Fintech",
  "Healthtech",
  "Edtech",
  "B2B Technology",
  "E-commerce",
  "Climate Tech",
  "Consumer Tech",
];

const SUGGESTED_LOCATIONS = [
  "India",
  "Bengaluru",
  "Mumbai",
  "Gurugram",
  "New Delhi",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Remote",
];

function OnboardingWizardContent() {
  const {
    profile,
    updateProfile,
    step,
    direction,
    goToStep,
    loading,
    parsing,
    saving,
    completion,
    parseError,
    setParseError,
    feedback,
    uploadResume,
    saveProfile,
    resetBlankProfile,
  } = useOnboarding();

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");
  const [newInterest, setNewInterest] = useState("");

  function toggleChip(
    field: "careerInterests" | "preferredRoles" | "preferredDomains" | "preferredLocations",
    value: string
  ) {
    if (!profile) return;
    const current = profile[field];
    const exists = current.includes(value);
    updateProfile({
      [field]: exists ? current.filter((x) => x !== value) : [...current, value],
    });
  }

  if (loading || !profile) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />
      </div>
    );
  }

  const progressPct = Math.round((step / STEPS.length) * 100);
  const hasExtractedResume = Boolean(profile.resumeFileName);

  const selectedInterestsSet = new Set(profile.careerInterests.map((x) => x.toLowerCase()));
  const resumeSuggestedInterests = profile.suggestedInterests.filter(
    (x) => !selectedInterestsSet.has(x.toLowerCase())
  );
  const generalUnselectedInterests = GENERAL_INTEREST_OPTIONS.filter(
    (x) =>
      !selectedInterestsSet.has(x.toLowerCase()) &&
      !profile.suggestedInterests.some((s) => s.toLowerCase() === x.toLowerCase())
  );

  const selectedRolesSet = new Set(profile.preferredRoles.map((x) => x.toLowerCase()));
  const resumeSuggestedRoles = profile.suggestedRoles.filter(
    (x) => !selectedRolesSet.has(x.toLowerCase())
  );
  const generalUnselectedRoles = GENERAL_ROLE_OPTIONS.filter(
    (x) =>
      !selectedRolesSet.has(x.toLowerCase()) &&
      !profile.suggestedRoles.some((s) => s.toLowerCase() === x.toLowerCase())
  );

  const suggestedDomainSet = new Set(profile.suggestedDomains.map((d) => d.toLowerCase()));

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <Reveal y={10}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium text-zinc-900 sm:text-4xl">
              Build your profile
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Step {step} of {STEPS.length} — {STEPS[step - 1].title}. One shared profile drives
              every step, match score, and email draft.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetBlankProfile}
              disabled={saving || parsing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-stone-50 hover:text-zinc-900"
              title="Clear all profile fields to start fresh"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear profile
            </button>
            <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700">
              Completeness:{" "}
              <span className="font-mono font-semibold text-indigo-700">{completion}%</span>
            </div>
          </div>
        </div>
      </Reveal>

      {profile.isDemo && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0" />
            <span>
              Viewing the pre-seeded <strong>Demo Profile</strong>. Uploading your resume below
              creates an isolated onboarding session and replaces all steps with your extracted data.
            </span>
          </div>
          <button
            type="button"
            onClick={resetBlankProfile}
            disabled={saving}
            className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1 font-medium text-amber-900 hover:bg-amber-100/60"
          >
            Start blank
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-xs">
        <div className="h-1 w-full overflow-hidden rounded-full bg-stone-100">
          <motion.div
            className="h-full rounded-full bg-indigo-600"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToStep(s.id)}
                className={`relative rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? "text-indigo-800"
                    : done
                    ? "bg-[#FAF9F7] text-zinc-800 hover:bg-stone-100"
                    : "text-zinc-400 hover:bg-stone-50 hover:text-zinc-600"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-step-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200"
                  />
                )}
                <div className="relative z-10 font-mono text-[10px]">0{s.id}</div>
                <div className="relative z-10 truncate font-medium">{s.short}</div>
              </button>
            );
          })}
        </div>
      </div>

      <MotionToast message={feedback} />

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
          className="rounded-2xl border border-stone-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-xs sm:p-8"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Upload your resume
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Drag and drop a PDF, DOCX, or TXT resume (up to 5 MB). Uploading immediately
                  populates and saves your shared onboarding profile across every step below.
                </p>
              </div>

              <motion.label
                animate={{ scale: dragActive ? 1.015 : 1 }}
                transition={SPRING_SNAPPY}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) uploadResume(f);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-stone-300 bg-[#FAF9F7] hover:border-indigo-300 hover:bg-indigo-50/20"
                }`}
              >
                <motion.div
                  animate={parsing ? { y: [-2, 2, -2] } : { y: 0 }}
                  transition={parsing ? { repeat: Infinity, duration: 1 } : undefined}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs"
                >
                  <UploadCloud className="h-6 w-6 text-indigo-700" />
                </motion.div>
                <span className="mt-3 text-sm font-semibold text-zinc-900">
                  {parsing
                    ? "Extracting text and updating your onboarding profile..."
                    : "Drop your resume here, or click to browse"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">PDF, DOCX, or TXT · Max 5 MB</span>
                {profile.resumeFileName && (
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-[11px] font-medium text-indigo-800">
                    <FileText className="h-3 w-3 text-indigo-600" />
                    Active resume: {profile.resumeFileName}
                  </span>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  disabled={parsing}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      uploadResume(file);
                      e.target.value = "";
                    }
                  }}
                />
              </motion.label>

              {parseError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 space-y-3">
                  <div className="flex items-start gap-2.5 text-rose-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <div className="text-sm font-semibold">Resume extraction unsuccessful</div>
                      <p className="mt-1 text-xs leading-relaxed text-rose-800">{parseError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setParseError(null);
                        fileInputRef.current?.click();
                      }}
                      className="rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-800"
                    >
                      Upload a different file
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setParseError(null);
                        if (profile.isDemo) resetBlankProfile();
                        goToStep(2);
                      }}
                      className="rounded-xl border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-medium text-rose-900 hover:bg-rose-100/50"
                    >
                      Enter profile details manually →
                    </button>
                  </div>
                </div>
              )}

              {hasExtractedResume && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/45 p-5 space-y-4">
                  <div className="flex flex-col justify-between gap-3 border-b border-indigo-200/70 pb-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-indigo-950">
                        <Sparkles className="h-4 w-4 text-indigo-700" />
                        Active profile loaded from {profile.resumeFileName}
                        {profile.parseEngine && (
                          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-700">
                            {profile.parseEngine}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-indigo-900/75">
                        Every step (02 Details → 06 Review) now reads from and edits this exact
                        profile. Click Continue to walk through each step.
                      </p>
                    </div>
                  </div>

                  {profile.isDuplicateUpload && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-900">
                      Same file uploaded again — re-extracted freshly from file bytes (upload ID:{" "}
                      <code className="font-mono">{profile.uploadId?.slice(0, 8)}</code>).
                    </div>
                  )}

                  {profile.reviewFlags.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                        Review notes (nothing invented)
                      </div>
                      <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-amber-900">
                        {profile.reviewFlags.map((flag) => (
                          <li key={flag}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-indigo-100 bg-white p-3.5 text-xs space-y-1">
                      <div className="font-semibold text-zinc-800">Identity & Contact</div>
                      <input
                        value={profile.fullName}
                        placeholder="Full name *"
                        onChange={(e) => updateProfile({ fullName: e.target.value })}
                        className="w-full rounded border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-xs font-medium"
                      />
                      <input
                        type="email"
                        value={profile.email}
                        placeholder="Email *"
                        onChange={(e) => updateProfile({ email: e.target.value })}
                        className="w-full rounded border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-xs"
                      />
                      <input
                        value={profile.phone}
                        placeholder="Phone (not provided)"
                        onChange={(e) => updateProfile({ phone: e.target.value })}
                        className="w-full rounded border border-stone-200 bg-[#FAF9F7] px-2 py-1 text-xs"
                      />
                    </div>

                    <div className="rounded-xl border border-indigo-100 bg-white p-3.5 text-xs space-y-1.5">
                      <div className="font-semibold text-zinc-800">
                        Education ({profile.educations.length}) & Skills ({profile.skills.length})
                      </div>
                      <div className="text-[11px] text-zinc-600">
                        {profile.educations[0]
                          ? `${profile.educations[0].degree} — ${profile.educations[0].institution}`
                          : "No education parsed"}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {profile.skills.slice(0, 8).map((s) => (
                          <span
                            key={s.name}
                            className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-indigo-100 bg-white p-3.5 text-xs space-y-1">
                      <div className="font-semibold text-zinc-800">Extracted Sections</div>
                      <div className="text-[11px] text-zinc-600">
                        • {profile.experiences.length} experiences / internships
                      </div>
                      <div className="text-[11px] text-zinc-600">
                        • {profile.projects.length} projects
                      </div>
                      <div className="text-[11px] text-zinc-600">
                        • {profile.certifications.length} certifications
                      </div>
                      <div className="text-[11px] text-zinc-600">
                        • {profile.careerInterests.length} extracted interests (
                        {profile.suggestedDomains.length} industry suggestions ready)
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Confirm your personal details
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Populated from {profile.resumeFileName ? `"${profile.resumeFileName}"` : "your profile"}. Unavailable details remain blank—nothing is auto-filled from demo profiles.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-zinc-600">Full Name</label>
                  <input
                    value={profile.fullName}
                    onChange={(e) => updateProfile({ fullName: e.target.value })}
                    placeholder="Enter full name"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => updateProfile({ email: e.target.value })}
                    placeholder="Enter your email"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Phone Number</label>
                  <input
                    value={profile.phone}
                    onChange={(e) => updateProfile({ phone: e.target.value })}
                    placeholder="Not provided"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Location</label>
                  <input
                    value={profile.location}
                    onChange={(e) => updateProfile({ location: e.target.value })}
                    placeholder="City / Country (optional)"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">Headline</label>
                  <input
                    value={profile.headline}
                    onChange={(e) => updateProfile({ headline: e.target.value })}
                    placeholder="e.g. Final-year CS student"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-600">GitHub URL</label>
                  <input
                    value={profile.githubUrl}
                    onChange={(e) => updateProfile({ githubUrl: e.target.value })}
                    placeholder="https://github.com/username"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-zinc-600">LinkedIn URL</label>
                  <input
                    value={profile.linkedinUrl}
                    onChange={(e) => updateProfile({ linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-600">
                  Short professional introduction
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => updateProfile({ bio: e.target.value })}
                  placeholder="Optional summary or background bio"
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="border-t border-stone-100 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Education ({profile.educations.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateProfile({
                        educations: [
                          ...profile.educations,
                          {
                            institution: "",
                            degree: "",
                            fieldOfStudy: "",
                            graduationYear: null,
                            cgpa: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add education
                  </button>
                </div>
                {profile.educations.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-stone-200 p-4 text-xs text-zinc-500">
                    No education entries extracted. Click &ldquo;+ Add education&rdquo; to enter your
                    university or degree manually.
                  </div>
                ) : (
                  profile.educations.map((edu, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-2.5"
                    >
                      <div className="flex gap-2">
                        <input
                          placeholder="University / Institution"
                          value={edu.institution}
                          onChange={(e) => {
                            const next = [...profile.educations];
                            next[idx] = { ...next[idx], institution: e.target.value };
                            updateProfile({ educations: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateProfile({
                              educations: profile.educations.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-zinc-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          placeholder="Degree & Branch"
                          value={edu.degree}
                          onChange={(e) => {
                            const next = [...profile.educations];
                            next[idx] = { ...next[idx], degree: e.target.value };
                            updateProfile({ educations: next });
                          }}
                          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs sm:col-span-1"
                        />
                        <input
                          type="number"
                          placeholder="Graduation Year"
                          value={edu.graduationYear ?? ""}
                          onChange={(e) => {
                            const next = [...profile.educations];
                            next[idx] = {
                              ...next[idx],
                              graduationYear: e.target.value ? Number(e.target.value) : null,
                            };
                            updateProfile({ educations: next });
                          }}
                          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                        />
                        <input
                          placeholder="CGPA / Score"
                          value={edu.cgpa}
                          onChange={(e) => {
                            const next = [...profile.educations];
                            next[idx] = { ...next[idx], cgpa: e.target.value };
                            updateProfile({ educations: next });
                          }}
                          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your skills, experience & certifications
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Showing only technologies, internships, projects, and certifications from your
                  current profile.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900">
                  Technical skills ({profile.skills.length})
                </h3>
                <div className="flex gap-2">
                  <input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (newSkill.trim()) {
                          updateProfile({
                            skills: [
                              ...profile.skills,
                              { name: newSkill.trim(), category: "Technical" },
                            ],
                          });
                          setNewSkill("");
                        }
                      }
                    }}
                    placeholder="Add a skill (e.g. PyTorch, Go, Kubernetes)"
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                  <MotionButton
                    type="button"
                    onClick={() => {
                      if (newSkill.trim()) {
                        updateProfile({
                          skills: [
                            ...profile.skills,
                            { name: newSkill.trim(), category: "Technical" },
                          ],
                        });
                        setNewSkill("");
                      }
                    }}
                    className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Add skill
                  </MotionButton>
                </div>
                <motion.div layout className="flex flex-wrap gap-1.5">
                  <AnimatePresence mode="popLayout">
                    {profile.skills.map((s, idx) => (
                      <motion.span
                        layout
                        key={`${s.name}-${idx}`}
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.16, delay: Math.min(idx * 0.015, 0.2) }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-800"
                      >
                        {s.name}
                        <button
                          type="button"
                          onClick={() =>
                            updateProfile({
                              skills: profile.skills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-indigo-400 hover:text-indigo-900"
                        >
                          ×
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-stone-100 pt-5 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Internships & work ({profile.experiences.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateProfile({
                          experiences: [
                            ...profile.experiences,
                            {
                              company: "",
                              role: "",
                              duration: "",
                              description: "",
                              isInternship: true,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  {profile.experiences.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stone-200 p-3.5 text-xs text-zinc-500">
                      No internships or work experience listed in resume.
                    </div>
                  ) : (
                    profile.experiences.map((exp, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3.5 space-y-2"
                      >
                        <div className="flex gap-2">
                          <input
                            placeholder="Role"
                            value={exp.role}
                            onChange={(e) => {
                              const next = [...profile.experiences];
                              next[idx] = { ...next[idx], role: e.target.value };
                              updateProfile({ experiences: next });
                            }}
                            className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium"
                          />
                          <input
                            placeholder="Company"
                            value={exp.company}
                            onChange={(e) => {
                              const next = [...profile.experiences];
                              next[idx] = { ...next[idx], company: e.target.value };
                              updateProfile({ experiences: next });
                            }}
                            className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateProfile({
                                experiences: profile.experiences.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-zinc-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="What did you build?"
                          value={exp.description}
                          onChange={(e) => {
                            const next = [...profile.experiences];
                            next[idx] = { ...next[idx], description: e.target.value };
                            updateProfile({ experiences: next });
                          }}
                          className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Projects ({profile.projects.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateProfile({
                          projects: [
                            ...profile.projects,
                            { name: "", description: "", techStack: [] },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  {profile.projects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stone-200 p-3.5 text-xs text-zinc-500">
                      No projects listed in resume.
                    </div>
                  ) : (
                    profile.projects.map((proj, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3.5 space-y-2"
                      >
                        <div className="flex gap-2">
                          <input
                            placeholder="Project name"
                            value={proj.name}
                            onChange={(e) => {
                              const next = [...profile.projects];
                              next[idx] = { ...next[idx], name: e.target.value };
                              updateProfile({ projects: next });
                            }}
                            className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateProfile({
                                projects: profile.projects.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-zinc-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Short description"
                          value={proj.description}
                          onChange={(e) => {
                            const next = [...profile.projects];
                            next[idx] = { ...next[idx], description: e.target.value };
                            updateProfile({ projects: next });
                          }}
                          className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          placeholder="Tech stack (comma-separated)"
                          value={proj.techStack.join(", ")}
                          onChange={(e) => {
                            const next = [...profile.projects];
                            next[idx] = {
                              ...next[idx],
                              techStack: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            updateProfile({ projects: next });
                          }}
                          className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-stone-100 pt-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-indigo-700" />
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Certifications ({profile.certifications.length})
                  </h3>
                </div>
                <div className="flex gap-2">
                  <input
                    value={newCert}
                    onChange={(e) => setNewCert(e.target.value)}
                    placeholder="Add a certification..."
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCert.trim()) return;
                      updateProfile({
                        certifications: [...profile.certifications, newCert.trim()],
                      });
                      setNewCert("");
                    }}
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Add certification
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.certifications.map((cert, idx) => (
                    <span
                      key={`${cert}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F7] px-3 py-1 text-xs text-zinc-700"
                    >
                      {cert}
                      <button
                        type="button"
                        onClick={() =>
                          updateProfile({
                            certifications: profile.certifications.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-zinc-400 hover:text-zinc-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Choose career interests & target roles
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Explicit interests extracted from your resume are separated cleanly from optional
                  suggestions based on your skills, experience, and projects.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Your selected & extracted interests ({profile.careerInterests.length})
                </div>
                {profile.careerInterests.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-stone-200 bg-[#FAF9F7] p-3.5 text-xs text-zinc-500">
                    No explicit Interests section was found in your uploaded resume. Select from the
                    suggestions below or add your own custom interest.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.careerInterests.map((item) => (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={item}
                        type="button"
                        onClick={() => toggleChip("careerInterests", item)}
                        className="rounded-full border border-indigo-300 bg-indigo-50 px-3.5 py-1.5 text-xs font-medium text-indigo-800"
                      >
                        ✓ {item}
                      </motion.button>
                    ))}
                  </div>
                )}

                <div className="flex max-w-md gap-2 pt-1">
                  <input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add custom interest..."
                    className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newInterest.trim()) {
                        toggleChip("careerInterests", newInterest.trim());
                        setNewInterest("");
                      }
                    }}
                    className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Add
                  </button>
                </div>
              </div>

              {resumeSuggestedInterests.length > 0 && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
                    Suggested based on your uploaded resume
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {resumeSuggestedInterests.map((item) => (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={item}
                        type="button"
                        onClick={() => toggleChip("careerInterests", item)}
                        className="rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-50"
                      >
                        + {item}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {generalUnselectedInterests.length > 0 && (
                <div className="border-t border-stone-100 pt-4 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Other focus areas
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {generalUnselectedInterests.map((item) => (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={item}
                        type="button"
                        onClick={() => toggleChip("careerInterests", item)}
                        className="rounded-full border border-stone-200 bg-[#FAF9F7] px-3.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-stone-300"
                      >
                        + {item}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-stone-100 pt-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Target roles ({profile.preferredRoles.length} selected)
                </div>

                {profile.preferredRoles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {profile.preferredRoles.map((role) => (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={role}
                        type="button"
                        onClick={() => toggleChip("preferredRoles", role)}
                        className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-800"
                      >
                        ✓ {role}
                      </motion.button>
                    ))}
                  </div>
                )}

                {resumeSuggestedRoles.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-indigo-800">
                      Suggested roles from your resume:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {resumeSuggestedRoles.map((role) => (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          key={role}
                          type="button"
                          onClick={() => toggleChip("preferredRoles", role)}
                          className="rounded-full border border-indigo-200 bg-indigo-50/60 px-3.5 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-100/60"
                        >
                          + {role}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {generalUnselectedRoles.map((role) => (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      key={role}
                      type="button"
                      onClick={() => toggleChip("preferredRoles", role)}
                      className="rounded-full border border-stone-200 bg-[#FAF9F7] px-3.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-stone-300"
                    >
                      + {role}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Choose preferred startup industries
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Select the startup sectors and Indian tech hubs you want prioritized.
                </p>
              </div>

              {profile.suggestedDomains.length > 0 && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
                    Suggested startup industries based on your resume
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.suggestedDomains.map((dom) => {
                      const active = profile.preferredDomains.includes(dom);
                      return (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          key={dom}
                          type="button"
                          onClick={() => toggleChip("preferredDomains", dom)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? "border-indigo-400 bg-indigo-600 text-white"
                              : "border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-50"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {dom}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  All startup industries ({profile.preferredDomains.length} selected)
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {STARTUP_INDUSTRIES.map((ind) => {
                    const active = profile.preferredDomains.includes(ind);
                    const isSuggested = suggestedDomainSet.has(ind.toLowerCase());
                    return (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        key={ind}
                        type="button"
                        onClick={() => toggleChip("preferredDomains", ind)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                          active
                            ? "border-indigo-300 bg-indigo-50/70 text-indigo-900"
                            : "border-stone-200 bg-[#FAF9F7] text-zinc-700 hover:border-stone-300"
                        }`}
                      >
                        <span>
                          {ind}
                          {isSuggested && !active && (
                            <span className="ml-1.5 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-700">
                              Suggested
                            </span>
                          )}
                        </span>
                        {active && <CheckCircle2 className="h-4 w-4 text-indigo-700" />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-stone-100 pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Preferred locations
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {Array.from(
                    new Set([...SUGGESTED_LOCATIONS, ...profile.preferredLocations])
                  ).map((loc) => {
                    const active = profile.preferredLocations.includes(loc);
                    return (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        key={loc}
                        type="button"
                        onClick={() => toggleChip("preferredLocations", loc)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                            : "border-stone-200 bg-[#FAF9F7] text-zinc-600 hover:border-stone-300"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {loc}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-zinc-900">
                  Review your final profile
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Saving finalizes your profile in PostgreSQL and recalculates compatibility scores
                  across all 176 Indian startup founders.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-1.5 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Identity & Education
                  </div>
                  <div className="text-sm font-semibold text-zinc-900">
                    {profile.fullName || "Not provided"}
                  </div>
                  <div className="text-zinc-600">
                    {profile.email || "Not provided"}
                    {profile.phone ? ` · ${profile.phone}` : ""}
                    {profile.location ? ` · ${profile.location}` : ""}
                  </div>
                  {profile.educations.length > 0 ? (
                    profile.educations.map((ed, i) => (
                      <div key={i} className="pt-1 text-zinc-700">
                        {ed.degree} — {ed.institution}
                        {ed.graduationYear ? ` (${ed.graduationYear})` : ""}
                        {ed.cgpa ? ` · ${ed.cgpa}` : ""}
                      </div>
                    ))
                  ) : (
                    <div className="pt-1 text-zinc-400">No education entries</div>
                  )}
                </div>

                <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 space-y-2 text-xs">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Targeting & Certifications
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Roles: </span>
                    <span className="text-zinc-600">
                      {profile.preferredRoles.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Industries: </span>
                    <span className="text-zinc-600">
                      {profile.preferredDomains.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Interests: </span>
                    <span className="text-zinc-600">
                      {profile.careerInterests.join(", ") || "None selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-zinc-700">Certifications: </span>
                    <span className="text-zinc-600">
                      {profile.certifications.join(", ") || "None listed"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-4 text-xs space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Skills ({profile.skills.length}) · Experience ({profile.experiences.length}) ·
                  Projects ({profile.projects.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s, idx) => (
                    <span
                      key={`${s.name}-${idx}`}
                      className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
                <div className="pt-1 text-zinc-700">
                  Experience:{" "}
                  {profile.experiences.map((e) => `${e.role} @ ${e.company}`).join(" · ") || "None"}
                </div>
                <div className="text-zinc-700">
                  Projects: {profile.projects.map((p) => p.name).join(" · ") || "None"}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-stone-100 pt-5">
            <MotionButton
              type="button"
              disabled={step === 1}
              onClick={() => goToStep(Math.max(1, step - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </MotionButton>

            <div className="flex items-center gap-2.5">
              {step < STEPS.length ? (
                <MotionButton
                  type="button"
                  onClick={() => goToStep(Math.min(STEPS.length, step + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Continue <ArrowRight className="h-3.5 w-3.5" />
                </MotionButton>
              ) : (
                <MotionButton
                  type="button"
                  onClick={() => saveProfile({ complete: true })}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-800 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving & recomputing..." : "Save profile & update matches"}
                </MotionButton>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function ProfileOnboardingPage() {
  return (
    <OnboardingProvider>
      <OnboardingWizardContent />
    </OnboardingProvider>
  );
}
