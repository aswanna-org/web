import { useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export type SupportedLanguage = 'en' | 'si';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['en', 'si'];
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

/**
 * Returns the current active language code ('en' or 'si') derived from pathname or i18n
 */
export function getLanguageFromPath(pathname: string): SupportedLanguage | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0) {
    const first = segments[0].toLowerCase();
    if (first === 'en' || first === 'si') {
      return first as SupportedLanguage;
    }
  }
  return null;
}

/**
 * Prepends the current language prefix to a target URL or path.
 * e.g. localizePath('/about', 'en') -> '/en/about'
 * e.g. localizePath('/si/marketplace', 'en') -> '/en/marketplace'
 */
export function localizePath(path: string, lang: SupportedLanguage): string {
  if (
    !path ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('tel:') ||
    path.startsWith('#')
  ) {
    return path;
  }

  // Strip query/hash for segment inspection
  const [cleanPath, searchAndHash = ''] = path.split(/(?=[?#])/);

  const segments = cleanPath.split('/').filter(Boolean);
  if (segments.length > 0 && (segments[0] === 'en' || segments[0] === 'si')) {
    segments.shift(); // remove existing lang prefix
  }

  const newPath = `/${lang}${segments.length > 0 ? '/' + segments.join('/') : ''}${searchAndHash}`;
  return newPath;
}

/**
 * Given a current pathname, returns the equivalent path switched to the target language.
 */
export function switchLanguageInPath(currentPathname: string, targetLang: SupportedLanguage): string {
  const segments = currentPathname.split('/').filter(Boolean);
  if (segments.length > 0 && (segments[0] === 'en' || segments[0] === 'si')) {
    segments[0] = targetLang;
    return '/' + segments.join('/');
  }
  return `/${targetLang}${currentPathname.startsWith('/') ? currentPathname : '/' + currentPathname}`;
}

/**
 * Custom hook to get a memoized localized path generator for the current language.
 */
export function useLocalizedPath() {
  const { i18n } = useTranslation();
  const location = useLocation();

  const currentLang: SupportedLanguage =
    getLanguageFromPath(location.pathname) || (i18n.language === 'si' ? 'si' : 'en');

  const l = useCallback(
    (path: string, overrideLang?: SupportedLanguage) =>
      localizePath(path, overrideLang || currentLang),
    [currentLang]
  );

  return useMemo(() => ({ l, currentLang }), [l, currentLang]);
}
