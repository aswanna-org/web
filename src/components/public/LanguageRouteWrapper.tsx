import { useEffect } from 'react';
import { useParams, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../../utils/language';
import Header from './Header';
import SecondaryNav from './SecondaryNav';

/**
 * Validates the :lang param, synchronizes i18n, and sets document lang attribute.
 * If invalid lang is provided, redirects to /en version.
 */
export default function LanguageRouteWrapper() {
  const { lang } = useParams<{ lang?: string }>();
  const { i18n } = useTranslation();
  const location = useLocation();

  const isValidLang = lang && SUPPORTED_LANGUAGES.includes(lang.toLowerCase() as SupportedLanguage);
  const currentLang = (isValidLang ? lang.toLowerCase() : 'en') as SupportedLanguage;

  useEffect(() => {
    if (isValidLang && i18n.language !== currentLang) {
      i18n.changeLanguage(currentLang);
    }
    document.documentElement.lang = currentLang;
  }, [currentLang, isValidLang, i18n]);

  if (!isValidLang) {
    // If invalid prefix e.g. /fr/something, redirect to /en/something
    const cleanPath = location.pathname.replace(/^\/[^/]+/, '');
    return <Navigate to={`/en${cleanPath}${location.search}${location.hash}`} replace />;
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
