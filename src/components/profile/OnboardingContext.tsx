"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ParsedResumeData } from "@/lib/types";

export interface OnboardingProfile {
  userId: string;
  isDemo: boolean;
  uploadId: string | null;
  resumeFileName: string | null;
  resumeText: string | null;
  parseEngine: string | null;
  isDuplicateUpload: boolean;
  reviewFlags: string[];
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  preferredDomains: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  preferredStages: string[];
  careerInterests: string[];
  suggestedInterests: string[];
  suggestedRoles: string[];
  suggestedDomains: string[];
  achievements: string[];
  certifications: string[];
  onboardingComplete: boolean;
  educations: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    graduationYear: number | null;
    cgpa: string;
  }>;
  experiences: Array<{
    company: string;
    role: string;
    duration: string;
    description: string;
    isInternship: boolean;
  }>;
  projects: Array<{
    name: string;
    description: string;
    techStack: string[];
  }>;
  skills: Array<{
    name: string;
    category: string;
  }>;
}

const SESSION_STORAGE_KEY = "fr_onboarding_state_v2";

export function createBlankProfile(userId = "", email = "", fullName = ""): OnboardingProfile {
  return {
    userId,
    isDemo: false,
    uploadId: null,
    resumeFileName: null,
    resumeText: null,
    parseEngine: null,
    isDuplicateUpload: false,
    reviewFlags: [],
    fullName,
    email,
    phone: "",
    location: "",
    headline: "",
    bio: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    preferredDomains: [],
    preferredRoles: [],
    preferredLocations: [],
    preferredStages: [],
    careerInterests: [],
    suggestedInterests: [],
    suggestedRoles: [],
    suggestedDomains: [],
    achievements: [],
    certifications: [],
    onboardingComplete: false,
    educations: [],
    experiences: [],
    projects: [],
    skills: [],
  };
}

function buildProfileFromParsed(
  baseUserId: string,
  fileName: string,
  uploadId: string,
  isDuplicateUpload: boolean,
  p: ParsedResumeData
): OnboardingProfile {
  return {
    userId: baseUserId,
    isDemo: false,
    uploadId,
    resumeFileName: fileName,
    resumeText: p.rawText || null,
    parseEngine: p.engine,
    isDuplicateUpload,
    reviewFlags: p.reviewFlags || [],
    fullName: p.fullName || "",
    email: p.email || "",
    phone: p.phone || "",
    location: p.location || "",
    headline: p.headline || "",
    bio: p.bio || "",
    githubUrl: p.githubUrl || "",
    linkedinUrl: p.linkedinUrl || "",
    portfolioUrl: p.portfolioUrl || "",
    preferredDomains: [],
    preferredRoles: [],
    preferredLocations: p.location ? [p.location] : [],
    preferredStages: [],
    careerInterests: p.careerInterests || [],
    suggestedInterests: p.suggestedInterests || [],
    suggestedRoles: p.suggestedRoles || [],
    suggestedDomains: p.suggestedDomains || [],
    achievements: p.achievements || [],
    certifications: p.certifications || [],
    onboardingComplete: false,
    educations: (p.educations || []).map((e) => ({
      institution: e.institution,
      degree: e.degree,
      fieldOfStudy: e.fieldOfStudy || "",
      graduationYear: e.graduationYear ?? null,
      cgpa: e.cgpa || "",
    })),
    experiences: (p.experiences || []).map((e) => ({
      company: e.company,
      role: e.role,
      duration: e.duration || "",
      description: e.description || "",
      isInternship: e.isInternship,
    })),
    projects: (p.projects || []).map((pr) => ({
      name: pr.name,
      description: pr.description || "",
      techStack: pr.techStack || [],
    })),
    skills: p.skills || [],
  };
}

interface OnboardingContextValue {
  profile: OnboardingProfile | null;
  setProfile: React.Dispatch<React.SetStateAction<OnboardingProfile | null>>;
  updateProfile: (patch: Partial<OnboardingProfile>) => void;
  step: number;
  direction: number;
  goToStep: (nextStep: number, skipPersist?: boolean) => Promise<void>;
  loading: boolean;
  parsing: boolean;
  saving: boolean;
  completion: number;
  parseError: string | null;
  setParseError: (err: string | null) => void;
  feedback: { type: "success" | "error"; text: string } | null;
  setFeedback: (fb: { type: "success" | "error"; text: string } | null) => void;
  uploadResume: (file: File) => Promise<void>;
  saveProfile: (opts?: { complete?: boolean; overrideProfile?: OnboardingProfile }) => Promise<boolean>;
  resetBlankProfile: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<OnboardingProfile | null>(null);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [parseError, setParseError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const uploadSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastFileHashRef = useRef<string | null>(null);
  const uploadInFlightRef = useRef(false);
  const profileRef = useRef<OnboardingProfile | null>(null);
  profileRef.current = profile;

  useEffect(() => {
    let active = true;
    const urlStep =
      typeof window !== "undefined"
        ? Number(new URLSearchParams(window.location.search).get("step") || "0")
        : 0;

    fetch("/api/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.error) {
          setProfile(createBlankProfile());
          setLoading(false);
          return;
        }

        const loaded: OnboardingProfile = {
          userId: String(d.userId || ""),
          isDemo: Boolean(d.isDemo),
          uploadId: null,
          resumeFileName: d.resumeFileName || null,
          resumeText: null,
          parseEngine: null,
          isDuplicateUpload: false,
          reviewFlags: [],
          fullName: d.fullName || "",
          email: d.email || "",
          phone: d.phone || "",
          location: d.location || "",
          headline: d.headline || "",
          bio: d.bio || "",
          githubUrl: d.githubUrl || "",
          linkedinUrl: d.linkedinUrl || "",
          portfolioUrl: d.portfolioUrl || "",
          preferredDomains: d.preferredDomains || [],
          preferredRoles: d.preferredRoles || [],
          preferredLocations: d.preferredLocations || [],
          preferredStages: d.preferredStages || [],
          careerInterests: d.careerInterests || [],
          suggestedInterests: d.suggestedInterests || [],
          suggestedRoles: d.suggestedRoles || [],
          suggestedDomains: d.suggestedDomains || [],
          achievements: d.achievements || [],
          certifications: d.certifications || [],
          onboardingComplete: Boolean(d.onboardingComplete),
          educations: (d.educations || []).map((e: Record<string, unknown>) => ({
            institution: String(e.institution || ""),
            degree: String(e.degree || ""),
            fieldOfStudy: String(e.fieldOfStudy || ""),
            graduationYear: typeof e.graduationYear === "number" ? e.graduationYear : null,
            cgpa: String(e.cgpa || ""),
          })),
          experiences: (d.experiences || []).map((e: Record<string, unknown>) => ({
            company: String(e.company || ""),
            role: String(e.role || ""),
            duration: String(e.duration || ""),
            description: String(e.description || ""),
            isInternship: Boolean(e.isInternship ?? true),
          })),
          projects: (d.projects || []).map((p: Record<string, unknown>) => ({
            name: String(p.name || ""),
            description: String(p.description || ""),
            techStack: Array.isArray(p.techStack) ? (p.techStack as string[]) : [],
          })),
          skills: d.skills || [],
        };

        try {
          const rawSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
          if (rawSession) {
            const parsedSession = JSON.parse(rawSession) as {
              userId: string;
              step?: number;
              reviewFlags?: string[];
              parseEngine?: string | null;
              uploadId?: string | null;
            };
            if (parsedSession.userId === loaded.userId) {
              loaded.reviewFlags = parsedSession.reviewFlags || [];
              loaded.parseEngine = parsedSession.parseEngine ?? null;
              loaded.uploadId = parsedSession.uploadId ?? null;
              if (urlStep >= 1 && urlStep <= 6) {
                setStep(urlStep);
              } else if (parsedSession.step && parsedSession.step >= 1 && parsedSession.step <= 6) {
                setStep(parsedSession.step);
              }
            } else {
              sessionStorage.removeItem(SESSION_STORAGE_KEY);
              if (urlStep >= 1 && urlStep <= 6) setStep(urlStep);
            }
          } else if (urlStep >= 1 && urlStep <= 6) {
            setStep(urlStep);
          }
        } catch {
          if (urlStep >= 1 && urlStep <= 6) setStep(urlStep);
        }

        setProfile(loaded);
        setCompletion(d.completion || 0);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setProfile(createBlankProfile());
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!profile || loading) return;
    try {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          userId: profile.userId,
          step,
          reviewFlags: profile.reviewFlags,
          parseEngine: profile.parseEngine,
          uploadId: profile.uploadId,
        })
      );
      const url = new URL(window.location.href);
      if (url.searchParams.get("step") !== String(step)) {
        url.searchParams.set("step", String(step));
        window.history.replaceState({}, "", url.toString());
      }
    } catch {
    }
  }, [profile, step, loading]);

  const updateProfile = useCallback((patch: Partial<OnboardingProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const persistToBackend = useCallback(
    async (
      target: OnboardingProfile,
      options: {
        complete: boolean;
        ensureIsolatedSession?: boolean;
        clearDrafts?: boolean;
        skipRecompute?: boolean;
      }
    ) => {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          fullName: target.fullName,
          email: target.email,
          phone: target.phone || null,
          location: target.location,
          headline: target.headline || null,
          bio: target.bio || null,
          githubUrl: target.githubUrl || null,
          linkedinUrl: target.linkedinUrl || null,
          portfolioUrl: target.portfolioUrl || null,
          preferredDomains: target.preferredDomains,
          preferredRoles: target.preferredRoles,
          preferredLocations: target.preferredLocations,
          preferredStages: target.preferredStages,
          careerInterests: target.careerInterests,
          suggestedInterests: target.suggestedInterests,
          suggestedRoles: target.suggestedRoles,
          suggestedDomains: target.suggestedDomains,
          achievements: target.achievements,
          certifications: target.certifications,
          resumeFileName: target.resumeFileName,
          resumeText: target.resumeText,
          onboardingComplete: options.complete,
          ensureIsolatedSession: Boolean(options.ensureIsolatedSession),
          clearDrafts: Boolean(options.clearDrafts),
          skipRecompute: Boolean(options.skipRecompute),
          educations: target.educations.filter((e) => e.institution.trim() || e.degree.trim()),
          experiences: target.experiences.filter((e) => e.company.trim() || e.role.trim()),
          projects: target.projects.filter((p) => p.name.trim()),
          skills: target.skills.filter((s) => s.name.trim()),
        }),
      });
      const data = await res.json();
      return { ok: res.ok, data };
    },
    []
  );

  const goToStep = useCallback(
    async (nextStep: number, skipPersist = false) => {
      const clamped = Math.max(1, Math.min(6, nextStep));
      setDirection(clamped >= step ? 1 : -1);
      setStep(clamped);

      const current = profileRef.current;
      if (!skipPersist && !uploadInFlightRef.current && current && !current.isDemo) {
        persistToBackend(current, {
          complete: current.onboardingComplete,
          skipRecompute: true,
        })
          .then(({ ok, data }) => {
            if (ok && typeof data.completion === "number") {
              setCompletion(data.completion);
              window.dispatchEvent(new Event("fr-profile-updated"));
            }
          })
          .catch(() => {});
      }
    },
    [step, persistToBackend]
  );

  const uploadResume = useCallback(
    async (file: File) => {
      setParseError(null);
      setFeedback(null);

      const lower = file.name.toLowerCase();
      if (!lower.endsWith(".pdf") && !lower.endsWith(".docx") && !lower.endsWith(".txt")) {
        setParseError(
          `Unsupported format ("${file.name}"). Please upload a .pdf, .docx, or .txt resume.`
        );
        return;
      }
      if (file.size === 0) {
        setParseError(`"${file.name}" is empty (0 bytes). Please upload a valid resume file.`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setParseError(`"${file.name}" exceeds the 5 MB file limit.`);
        return;
      }

      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      uploadSeqRef.current += 1;
      const seq = uploadSeqRef.current;
      const uploadId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `up-${Date.now()}-${seq}`;

      setParsing(true);
      uploadInFlightRef.current = true;
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("uploadId", uploadId);

        const res = await fetch("/api/resume/parse", {
          method: "POST",
          body: fd,
          cache: "no-store",
          signal: controller.signal,
        });

        if (seq !== uploadSeqRef.current) return;

        const data = await res.json();
        if (!res.ok) {
          setParseError(data.error || "Resume parsing failed.");
          setFeedback({ type: "error", text: data.error || "Resume parsing failed." });
          return;
        }

        const parsed = data.parsed as ParsedResumeData;
        const fileHash = String(data.fileHash || "");
        const isDuplicate = Boolean(fileHash && lastFileHashRef.current === fileHash);
        if (fileHash) lastFileHashRef.current = fileHash;

        const currentUserId = profileRef.current?.userId || "";
        const extractedProfile = buildProfileFromParsed(
          currentUserId,
          data.fileName,
          data.uploadId || uploadId,
          isDuplicate,
          parsed
        );

        setProfile(extractedProfile);

        const saved = await persistToBackend(extractedProfile, {
          complete: false,
          ensureIsolatedSession: true,
          clearDrafts: true,
          skipRecompute: false,
        });

        if (seq !== uploadSeqRef.current) return;

        if (saved.ok) {
          const finalUserId = String(saved.data.userId || currentUserId);
          setProfile((prev) => (prev ? { ...prev, userId: finalUserId, isDemo: false } : prev));
          setCompletion(saved.data.completion ?? 0);
          window.dispatchEvent(new Event("fr-profile-updated"));
        }

        setFeedback({
          type: "success",
          text: isDuplicate
            ? `Re-parsed "${data.fileName}" freshly (${parsed.engine}) into your onboarding profile.`
            : `Extracted "${data.fileName}" (${parsed.engine}) into your profile. Review below or continue through all steps.`,
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (seq !== uploadSeqRef.current) return;
        const msg = "Network or server error while reading your resume. Please try again.";
        setParseError(msg);
        setFeedback({ type: "error", text: msg });
      } finally {
        if (seq === uploadSeqRef.current) {
          setParsing(false);
          uploadInFlightRef.current = false;
        }
      }
    },
    [persistToBackend]
  );

  const saveProfile = useCallback(
    async (opts?: { complete?: boolean; overrideProfile?: OnboardingProfile }) => {
      const target = opts?.overrideProfile || profileRef.current;
      if (!target) return false;
      const markComplete = opts?.complete ?? true;

      if (markComplete) {
        if (!target.fullName.trim()) {
          setFeedback({ type: "error", text: "Please enter your Full Name before saving." });
          return false;
        }
        if (!target.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target.email.trim())) {
          setFeedback({
            type: "error",
            text: "Please enter a valid Email address before saving your profile.",
          });
          return false;
        }
      }

      setSaving(true);
      setFeedback(null);
      try {
        const { ok, data } = await persistToBackend(target, {
          complete: markComplete,
          ensureIsolatedSession: true,
          skipRecompute: false,
        });
        if (!ok) {
          setFeedback({ type: "error", text: data.error || "Could not save profile." });
          return false;
        }

        const updated: OnboardingProfile = {
          ...target,
          userId: String(data.userId || target.userId),
          isDemo: false,
          onboardingComplete: markComplete,
        };
        setProfile(updated);
        setCompletion(data.completion ?? completion);
        window.dispatchEvent(new Event("fr-profile-updated"));
        setFeedback({
          type: "success",
          text: `Saved ${updated.fullName}'s profile (${data.completion}% complete) and recomputed matches across ${data.recomputedMatches} founders.`,
        });
        return true;
      } catch {
        setFeedback({ type: "error", text: "Network error saving profile." });
        return false;
      } finally {
        setSaving(false);
      }
    },
    [persistToBackend, completion]
  );

  const resetBlankProfile = useCallback(async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", { method: "DELETE", cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        const blank = createBlankProfile(String(data.userId || ""));
        setProfile(blank);
        setParseError(null);
        setCompletion(0);
        lastFileHashRef.current = null;
        try {
          sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
        }
        window.dispatchEvent(new Event("fr-profile-updated"));
        setFeedback({
          type: "success",
          text: "Cleared previous profile data. Upload a resume or enter your details manually.",
        });
      }
    } finally {
      setSaving(false);
    }
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        profile,
        setProfile,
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
        setFeedback,
        uploadResume,
        saveProfile,
        resetBlankProfile,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used inside OnboardingProvider");
  return ctx;
}
