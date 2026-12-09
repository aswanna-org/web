import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  type SupportedLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  getLanguageFromPath,
  localizePath,
  switchLanguageInPath,
} from '../utils/language';

interface LanguageContextType {
  currentLang: SupportedLanguage;
  isSinhala: boolean;
  isEnglish: boolean;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  l: (path: string, overrideLang?: SupportedLanguage) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'aswanna_selected_language';

function getStoredLanguage(): SupportedLanguage {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)?.toLowerCase();
    if (stored && SUPPORTED_LANGUAGES.includes(stored as SupportedLanguage)) {
      return stored as SupportedLanguage;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const pathLang = getLanguageFromPath(location.pathname);
  const [fallbackLang, setFallbackLang] = useState<SupportedLanguage>(getStoredLanguage);

  // URL prefix is authoritative when present; otherwise use stored/selected fallback
  const currentLang: SupportedLanguage = pathLang || fallbackLang;

  // Sync external systems (i18n, localStorage, document.lang) whenever effective language changes
  useEffect(() => {
    if (i18n.language !== currentLang) {
      i18n.changeLanguage(currentLang);
    }
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLang);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.lang = currentLang;
  }, [currentLang, i18n]);

  const setLanguage = useCallback(
    (targetLang: SupportedLanguage) => {
      if (!SUPPORTED_LANGUAGES.includes(targetLang)) return;

      setFallbackLang(targetLang);
      i18n.changeLanguage(targetLang);
      document.documentElement.lang = targetLang;
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, targetLang);
      } catch {
        // Ignore storage write errors
      }

      const pathname = location.pathname;
      if (
        !pathname.startsWith('/admin') &&
        !pathname.startsWith('/dashboard') &&
        !pathname.startsWith('/api')
      ) {
        const newPath = switchLanguageInPath(pathname, targetLang);
        navigate(`${newPath}${location.search}${location.hash}`, { replace: false });
      }
    },
    [i18n, location.pathname, location.search, location.hash, navigate]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(currentLang === 'si' ? 'en' : 'si');
  }, [currentLang, setLanguage]);

  const l = useCallback(
    (path: string, overrideLang?: SupportedLanguage) =>
      localizePath(path, overrideLang || currentLang),
    [currentLang]
  );

  const value = useMemo<LanguageContextType>(
    () => ({
      currentLang,
      isSinhala: currentLang === 'si',
      isEnglish: currentLang === 'en',
      setLanguage,
      toggleLanguage,
      l,
    }),
    [currentLang, setLanguage, toggleLanguage, l]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
