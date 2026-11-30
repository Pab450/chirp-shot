import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { GUIDE_LANGUAGES, preferredLanguage, type GuideLanguage } from "../guide/guidePages.js";

export type SiteLanguage = GuideLanguage;

const STORAGE_KEY = "chirp-shot.language";

function isSiteLanguage(value: unknown): value is SiteLanguage {
  return GUIDE_LANGUAGES.some((language) => language === value);
}

/** The visitor's saved choice, else their browser's language. */
export function initialLanguage(): SiteLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isSiteLanguage(saved)) return saved;
  } catch {
    // Storage blocked: fall back to the browser language.
  }
  return preferredLanguage(navigator.languages.length > 0 ? navigator.languages : [navigator.language]);
}

type LanguageState = { language: SiteLanguage; setLanguage: (language: SiteLanguage) => void };

const LanguageContext = createContext<LanguageState | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SiteLanguage>(initialLanguage);

  const setLanguage = useCallback((next: SiteLanguage) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still applies for this visit.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  const state = useContext(LanguageContext);
  if (!state) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return state;
}
