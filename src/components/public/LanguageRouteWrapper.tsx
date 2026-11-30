import { useEffect } from 'react';
import { useParams, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../../utils/language';
import { useLanguage } from '../../context/LanguageContext';
import Header from './Header';
import SecondaryNav from './SecondaryNav';

/**
 * Validates the :lang param, synchronizes i18n, and sets document lang attribute.
 * If an unprefixed path or invalid lang is provided, redirects to the localized path
 * while strictly preserving the entire application route path (e.g. /news/abc -> /en/news/abc).
 */
export default function LanguageRouteWrapper() {
  const { lang } = useParams<{ lang?: string }>();
  const { i18n } = useTranslation();
  const location = useLocation();
  const { currentLang: contextLang } = useLanguage();

  const isValidLang = lang && SUPPORTED_LANGUAGES.includes(lang.toLowerCase() as SupportedLanguage);
  const currentLang = (isValidLang ? lang.toLowerCase() : contextLang) as SupportedLanguage;

  useEffect(() => {
    if (isValidLang && i18n.language !== currentLang) {
      i18n.changeLanguage(currentLang);
    }
    document.documentElement.lang = currentLang;
  }, [currentLang, isValidLang, i18n]);

  if (!isValidLang) {
    const pathname = location.pathname;

    // Safety check for admin/dashboard/api routes
    if (
      pathname.startsWith('/admin') ||
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/api')
    ) {
      return null;
    }

    // Check if the URL starts with an unsupported 2-letter language prefix (e.g. /fr/something, /de/something)
    const isTwoLetterCode = /^\/[a-z]{2}(\/|$)/i.test(pathname);
    let cleanPath = pathname;
    if (isTwoLetterCode) {
      cleanPath = pathname.replace(/^\/[a-z]{2}/i, '');
    }
    if (!cleanPath.startsWith('/')) {
      cleanPath = '/' + cleanPath;
    }

    const target = `/${currentLang}${cleanPath === '/' ? '' : cleanPath}${location.search}${location.hash}`;
    return <Navigate to={target} replace />;
  }

  const isHomePage = location.pathname === `/${currentLang}` || location.pathname === `/${currentLang}/`;

  return (
    <>
      <Header />
      <SecondaryNav />
      <div className={`min-h-screen flex flex-col ${!isHomePage ? 'pb-24 sm:pb-28 lg:pb-0' : ''}`}>
        <Outlet />
      </div>
    </>
  );
}
