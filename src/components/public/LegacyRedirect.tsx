import { useLocation, Navigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Handles legacy unprefixed routes (e.g. /about, /marketplace, /contact, /)
 * and dynamically redirects them to the active user language prefix (/en/* or /si/*)
 * determined by the LanguageProvider.
 */
export default function LegacyRedirect() {
  const location = useLocation();
  const { currentLang } = useLanguage();
  const pathname = location.pathname;

  // Root path / redirects to active language root
  if (pathname === '/' || pathname === '') {
    return <Navigate to={`/${currentLang}${location.search}${location.hash}`} replace />;
  }

  // Already prefixed - shouldn't happen here, but safe check
  if (pathname.startsWith('/en') || pathname.startsWith('/si')) {
    return null;
  }

  // Exclude dashboard, admin, and api routes if hit
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/api')
  ) {
    return null;
  }

  // Redirect to /<currentLang>/<path>
  const target = `/${currentLang}${pathname.startsWith('/') ? pathname : '/' + pathname}${location.search}${location.hash}`;
  return <Navigate to={target} replace />;
}
