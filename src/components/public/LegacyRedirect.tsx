import { useLocation, Navigate } from 'react-router-dom';

/**
 * Handles legacy unprefixed routes (e.g. /about, /marketplace, /contact, /)
 * and safely redirects them to the default English-prefixed URL (/en/about, /en/marketplace, etc.)
 * preserving search params and hashes without redirect loops.
 */
export default function LegacyRedirect() {
  const location = useLocation();
  const pathname = location.pathname;

  // Root path / redirects to /en
  if (pathname === '/' || pathname === '') {
    return <Navigate to={`/en${location.search}${location.hash}`} replace />;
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

  // Redirect to /en/<path>
  const target = `/en${pathname.startsWith('/') ? pathname : '/' + pathname}${location.search}${location.hash}`;
  return <Navigate to={target} replace />;
}
