"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Locale } from "@/types/portfolio";
import type { SessionUser } from "@/lib/auth";
import {
  applyIntentSignal,
  inferInitialLensScores,
  resolveWinningLens,
  INITIAL_INTENT_SCORES,
  type AdaptiveLens,
  type IntentScores,
  type IntentSignal,
  type LensMode,
} from "@/features/personalization/intent-engine";
import {
  hydrateTactileSound,
  setTactileSoundEnabled,
} from "@/lib/tactile-audio";

type ThemeMode = "light" | "dark";

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  session: SessionUser | null;
  setSession: (user: SessionUser | null) => void;
  lens: AdaptiveLens;
  lensMode: LensMode;
  intentScores: IntentScores;
  recordIntent: (signal: IntentSignal) => void;
  setLensOverride: (next: AdaptiveLens | null) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({
  children,
  initialSession,
}: {
  children: React.ReactNode;
  initialSession: SessionUser | null;
}) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [locale, setLocale] = useState<Locale>("vi");
  const [session, setSession] = useState<SessionUser | null>(initialSession);
  const [intentScores, setIntentScores] = useState<IntentScores>(INITIAL_INTENT_SCORES);
  const [manualLens, setManualLens] = useState<AdaptiveLens | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  const lens: AdaptiveLens = manualLens ?? resolveWinningLens(intentScores);
  const lensMode: LensMode = manualLens ? "manual" : "auto";

  useEffect(() => {
    const attrTheme = document.documentElement.getAttribute("data-theme");
    const savedTheme = window.localStorage.getItem("ep-theme");
    const resolvedTheme: ThemeMode =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : attrTheme === "dark" || attrTheme === "light"
          ? attrTheme
          : "dark";

    setTheme(resolvedTheme);
    document.documentElement.setAttribute("data-theme", resolvedTheme);

    const savedLocale = window.localStorage.getItem("ep-locale");
    if (savedLocale === "vi" || savedLocale === "en") {
      setLocale(savedLocale);
      document.documentElement.lang = savedLocale;
    }

    const savedSound = hydrateTactileSound();
    setSoundEnabled(savedSound);

    const params = new URLSearchParams(window.location.search);
    const lensParam = params.get("lens");
    const savedManual = window.sessionStorage.getItem("ep-lens-manual");
    if (savedManual === "JUDGE" || savedManual === "RECRUITER" || savedManual === "ENGINEER") {
      setManualLens(savedManual);
    }
    setIntentScores(inferInitialLensScores(lensParam, document.referrer));

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-lens", lens.toLowerCase());
  }, [lens]);

  const toggleTheme = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    document.documentElement.setAttribute("data-theme-transitioning", "true");
    transitionTimerRef.current = window.setTimeout(() => {
      document.documentElement.removeAttribute("data-theme-transitioning");
      transitionTimerRef.current = null;
    }, 240);

    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("ep-theme", next);
      return next;
    });
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: Locale = prev === "vi" ? "en" : "vi";
      document.documentElement.lang = next;
      window.localStorage.setItem("ep-locale", next);
      return next;
    });
  }, []);

  const recordIntent = useCallback((signal: IntentSignal) => {
    setIntentScores((prev) => applyIntentSignal(prev, signal));
  }, []);

  const setLensOverride = useCallback((next: AdaptiveLens | null) => {
    setManualLens(next);
    try {
      if (next) window.sessionStorage.setItem("ep-lens-manual", next);
      else window.sessionStorage.removeItem("ep-lens-manual");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setTactileSoundEnabled(next);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        locale,
        toggleLocale,
        session,
        setSession,
        lens,
        lensMode,
        intentScores,
        recordIntent,
        setLensOverride,
        soundEnabled,
        toggleSound,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProviders");
  }
  return ctx;
}
