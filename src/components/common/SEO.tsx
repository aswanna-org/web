import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { trackPageView } from '../../utils/analytics';
import { getLanguageFromPath, switchLanguageInPath, type SupportedLanguage } from '../../utils/language';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
  breadcrumbs?: BreadcrumbItem[];
  noindex?: boolean;
}

const DEFAULT_TITLE = 'Aswanna - Digital Hub for Sri Lankan Agriculture | අස්වැන්න';
const DEFAULT_DESC_EN = 'Aswanna is Sri Lanka’s premier digital agriculture hub, empowering farmers and agri-entrepreneurs with modern farming knowledge, verified plant nurseries, agricultural courses, loan schemes, and government services directory.';
const DEFAULT_DESC_SI = 'ශ්‍රී ලාංකේය කෘෂිකර්මාන්තයට නවීන තාක්ෂණයේ සවිය එක් කරමින්, බිම් මට්ටමේ ගොවියාගේ සිට වාණිජ ව්‍යවසායකයා දක්වා නිවැරදි දැනුමෙන් සන්නද්ධ කරන පුරෝගාමී ඩිජිටල් කේන්ද්‍රස්ථානය - Aswanna Ceylon Agro.';
// 1200x630 branded card — the square logo is intentionally NOT used as the share image
// because square og:image dimensions make Facebook / WhatsApp drop the preview picture.
const DEFAULT_IMAGE = 'https://aswanna.lk/images/aswanna_og_default.jpg';
const DEFAULT_IMAGE_WIDTH = '1200';
const DEFAULT_IMAGE_HEIGHT = '630';
const BASE_URL = 'https://aswanna.lk';

function setMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string) {
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function removeMetaTag(attributeName: 'name' | 'property', attributeValue: string) {
  document.querySelectorAll(`meta[${attributeName}="${attributeValue}"]`).forEach((element) => element.remove());
}

function setCanonical(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setHreflang(lang: string, url: string) {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', lang);
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function cleanCanonicalUrl(inputUrl?: string, pathname: string = '/'): string {
  let target = inputUrl 
    ? (inputUrl.startsWith('http') ? inputUrl : `${BASE_URL}${inputUrl.startsWith('/') ? '' : '/'}${inputUrl}`)
    : `${BASE_URL}${pathname}`;

  // Strip query strings and hash for standard canonicals
  target = target.split('?')[0].split('#')[0];
  // Remove trailing slash if not root
  if (target.length > BASE_URL.length && target.endsWith('/')) {
    target = target.slice(0, -1);
  }
  return target;
}

export default function SEO({
  title,
  description,
  keywords,
  canonical,
  image = DEFAULT_IMAGE,
  type = 'website',
  jsonLd,
  breadcrumbs,
  noindex = false
}: SEOProps) {
  const location = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    // 1. Language detection from current URL path or i18n state
    const currentLang: SupportedLanguage = getLanguageFromPath(location.pathname) || (i18n.language === 'si' ? 'si' : 'en');
    
    // Sync document element lang attribute strictly
    document.documentElement.lang = currentLang;

    // 2. Title
    const fullTitle = title 
      ? (title.includes('Aswanna') ? title : `${title} | Aswanna`) 
      : (currentLang === 'en' ? 'Aswanna | Digital Hub for Sri Lankan Agriculture' : DEFAULT_TITLE);
    document.title = fullTitle;

    // Default description based on language
    const metaDescription = description || (currentLang === 'si' ? DEFAULT_DESC_SI : DEFAULT_DESC_EN);

    // 3. Robots directive
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    }

    // 4. Canonical & Hreflang Tags
    const canonicalUrl = cleanCanonicalUrl(canonical, location.pathname);
    setCanonical(canonicalUrl);

    // Compute alternate URLs for both language versions
    const rawPath = location.pathname.split('?')[0].split('#')[0];
    const enPath = switchLanguageInPath(rawPath, 'en');
    const siPath = switchLanguageInPath(rawPath, 'si');

    const enUrl = `${BASE_URL}${enPath === '/en/' ? '/en' : enPath}`;
    const siUrl = `${BASE_URL}${siPath === '/si/' ? '/si' : siPath}`;

    // Emit multilingual hreflangs
    setHreflang('en', enUrl);
    setHreflang('si', siUrl);
    // x-default points to default English language version
    setHreflang('x-default', enUrl);

    // 5. Meta Description & Keywords
    setMetaTag('name', 'description', metaDescription);
    if (keywords) {
      setMetaTag('name', 'keywords', keywords);
    }

    // 6. OpenGraph Tags
    const resolvedImage = image.startsWith('http')
      ? image
      : `${BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
    const usingDefaultImage = resolvedImage === DEFAULT_IMAGE;

    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', metaDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', resolvedImage);
    setMetaTag('property', 'og:image:secure_url', resolvedImage);
    setMetaTag('property', 'og:image:alt', fullTitle);
    if (usingDefaultImage) {
      // Only declare dimensions we can guarantee, otherwise crawlers drop the image.
      setMetaTag('property', 'og:image:type', 'image/jpeg');
      setMetaTag('property', 'og:image:width', DEFAULT_IMAGE_WIDTH);
      setMetaTag('property', 'og:image:height', DEFAULT_IMAGE_HEIGHT);
    } else {
      removeMetaTag('property', 'og:image:type');
      removeMetaTag('property', 'og:image:width');
      removeMetaTag('property', 'og:image:height');
    }
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', 'Aswanna Ceylon Agro');
    setMetaTag('property', 'og:locale', currentLang === 'si' ? 'si_LK' : 'en_US');
    setMetaTag('property', 'og:locale:alternate', currentLang === 'si' ? 'en_US' : 'si_LK');

    // 7. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', metaDescription);
    setMetaTag('name', 'twitter:image', resolvedImage);
    setMetaTag('name', 'twitter:image:alt', fullTitle);

    // 8. JSON-LD Structured Data (combines custom schema & BreadcrumbList)
    const scriptId = 'dynamic-page-jsonld';
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;

    const schemasToInject: any[] = [];

    // Optional BreadcrumbList Schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      schemasToInject.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: crumb.url.startsWith('http') ? crumb.url : `${BASE_URL}${crumb.url.startsWith('/') ? '' : '/'}${crumb.url}`
        }))
      });
    }

    // Custom Page-specific Schema
    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        schemasToInject.push(...jsonLd);
      } else {
        schemasToInject.push(jsonLd);
      }
    }

    if (schemasToInject.length > 0) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.type = 'application/ld+json';
        scriptTag.id = scriptId;
        document.head.appendChild(scriptTag);
      }
      const payload = schemasToInject.length === 1 
        ? schemasToInject[0] 
        : { '@context': 'https://schema.org', '@graph': schemasToInject };
      scriptTag.text = JSON.stringify(payload);
    } else if (scriptTag) {
      scriptTag.remove();
    }

    // 9. Send GA Pageview with refreshed title
    trackPageView(location.pathname + location.search, fullTitle);

    return () => {
      // Cleanup custom JSON-LD when unmounting
      const cleanupTag = document.getElementById(scriptId);
      if (cleanupTag) cleanupTag.remove();
    };
  }, [title, description, keywords, canonical, image, type, jsonLd, breadcrumbs, noindex, location.pathname, location.search, i18n.language]);

  return null;
}
