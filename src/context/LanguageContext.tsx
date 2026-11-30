import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  type SupportedLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  getLanguageFromPath,
  localizePath,
  switchLanguageInPath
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

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // Read language preference from storage or fallback to default
  const getStoredLanguage = (): SupportedLanguage => {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)?.toLowerCase();
      if (stored && SUPPORTED_LANGUAGES.includes(stored as SupportedLanguage)) {
        return stored as SupportedLanguage;
      }
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_LANGUAGE;
  };

  const pathLang = getLanguageFromPath(location.pathname);
  const [currentLang, setCurrentLangState] = useState<SupportedLanguage>(
    pathLang || getStoredLanguage()
  );

  // Sync state whenever the URL prefix changes
  useEffect(() => {
    if (pathLang && pathLang !== currentLang) {
      setCurrentLangState(pathLang);
      if (i18n.language !== pathLang) {
        i18n.changeLanguage(pathLang);
      }
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, pathLang);
      } catch {}
      document.documentElement.lang = pathLang;
    }
  }, [pathLang, currentLang, i18n]);

  // Set language and update URL dynamically
  const setLanguage = (targetLang: SupportedLanguage) => {
    if (!SUPPORTED_LANGUAGES.includes(targetLang)) return;
    
    setCurrentLangState(targetLang);
    i18n.changeLanguage(targetLang);
    document.documentElement.lang = targetLang;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, targetLang);
    } catch {}

    const pathname = location.pathname;
    // Don't modify private routes
    if (
      !pathname.startsWith('/admin') &&
      !pathname.startsWith('/dashboard') &&
      !pathname.startsWith('/api')
    ) {
      const newPath = switchLanguageInPath(pathname, targetLang);
      navigate(`${newPath}${location.search}${location.hash}`, { replace: false });
    }
  };

  const toggleLanguage = () => {
    const next = currentLang === 'si' ? 'en' : 'si';
    setLanguage(next);
  };

  const l = (path: string, overrideLang?: SupportedLanguage) => {
    return localizePath(path, overrideLang || currentLang);
  };

  const value = useMemo(
    () => ({
      currentLang,
      isSinhala: currentLang === 'si',
      isEnglish: currentLang === 'en',
      setLanguage,
      toggleLanguage,
      l
    }),
    [currentLang, location.pathname]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
