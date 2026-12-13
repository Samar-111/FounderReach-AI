"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import { EASE_EDITORIAL, MotionButton, SPRING_SNAPPY } from "@/components/motion";

const NAV_LINKS = [
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Features" },
  { id: "why-founderreach", label: "Why FounderReach" },
  { id: "faq", label: "FAQ" },
];

export function LandingNavbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("how-it-works");
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 16);
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    for (const item of NAV_LINKS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  function scrollToSection(id: string) {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-indigo-100/80 bg-white/80 backdrop-blur-md shadow-[0_1px_12px_rgba(67,56,202,0.06)]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: -5, scale: 1.05 }}
              transition={SPRING_SNAPPY}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white shadow-xs"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 13V4.5C3 3.67 3.67 3 4.5 3H13M3 8.5H10.5M10.5 8.5L7.75 5.75M10.5 8.5L7.75 11.25"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
              FounderReach <span className="font-normal text-indigo-700">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active = activeId === item.id && scrolled;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    active ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-nav-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 -z-10 rounded-full bg-stone-200/70"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-[13px] font-medium text-zinc-700 transition-colors hover:bg-stone-200/60 hover:text-zinc-900"
            >
              Sign in
            </Link>
            <Link href="/signup">
              <MotionButton className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700">
                Get started
                <ArrowRight className="h-3.5 w-3.5" />
              </MotionButton>
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-zinc-700 hover:bg-stone-200/60 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="fixed inset-x-0 top-16 z-30 border-b border-stone-200 bg-white/95 p-4 backdrop-blur-md shadow-lg md:hidden"
          >
            <div className="space-y-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-stone-100"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-stone-200 py-2.5 text-center text-sm font-medium text-zinc-800"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-zinc-900 py-2.5 text-center text-sm font-medium text-white"
              >
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
