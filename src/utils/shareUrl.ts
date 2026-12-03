import i18n from '../i18n/config';

/**
 * Clean Share URL Generator
 * Generates user-friendly share links without the '/api' prefix (e.g. https://aswanna.lk/share/...)
 * Now supports passing or automatically attaching the active language query (?lang=si | ?lang=en)
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const SHARE_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export function getShareUrl(entityPath: string, identifier?: string | null, customLang?: string): string {
  const currentLang = customLang || (i18n.language?.startsWith('si') ? 'si' : 'en');

  if (!identifier) {
    const cleanEntity = entityPath.replace(/^\/+|\/+$/g, '');
    return cleanEntity
      ? `${SHARE_BASE_URL}/share/${cleanEntity}?lang=${currentLang}`
      : `${SHARE_BASE_URL}/share?lang=${currentLang}`;
  }

  const cleanEntity = entityPath.replace(/^\/+|\/+$/g, '');
  return `${SHARE_BASE_URL}/share/${cleanEntity}/${encodeURIComponent(identifier)}?lang=${currentLang}`;
}
