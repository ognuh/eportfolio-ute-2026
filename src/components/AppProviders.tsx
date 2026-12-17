"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Locale } from "@/types/portfolio";
import type { SessionUser } from "@/lib/auth";

type ThemeMode = "light" | "dark";

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  session: SessionUser | null;
  setSession: (user: SessionUser | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({
  children,
  initialSession,
}: {
  children: React.ReactNode;
  initialSession: SessionUser | null;
}) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [locale, setLocale] = useState<Locale>("vi");
  const [session, setSession] = useState<SessionUser | null>(initialSession);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ep-theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    const savedLocale = window.localStorage.getItem("ep-locale");
    if (savedLocale === "vi" || savedLocale === "en") {
      setLocale(savedLocale);
      document.documentElement.lang = savedLocale;
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("ep-theme", next);
      return next;
    });
  };

  const toggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "vi" ? "en" : "vi";
      document.documentElement.lang = next;
      window.localStorage.setItem("ep-locale", next);
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{ theme, toggleTheme, locale, toggleLocale, session, setSession }}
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
