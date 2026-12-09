import DOMPurify from 'dompurify';

const ALLOWED_INLINE_CSS_PROPERTIES = new Set([
  'color',
  'background-color',
  'text-align',
  'font-size',
  'font-weight',
  'font-style',
  'text-decoration',
  'line-height',
  'width',
  'max-width',
]);

const UNSAFE_CSS_VALUE_PATTERN = /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:|-moz-binding/i;

function sanitizeInlineStyle(rawStyle: string): string {
  const safeDeclarations: string[] = [];

  for (const declaration of rawStyle.split(';')) {
    const colonIdx = declaration.indexOf(':');
    if (colonIdx === -1) continue;

    const property = declaration.slice(0, colonIdx).trim().toLowerCase();
    const value = declaration.slice(colonIdx + 1).trim();

    if (!property || !value) continue;
    if (!ALLOWED_INLINE_CSS_PROPERTIES.has(property)) continue;
    if (UNSAFE_CSS_VALUE_PATTERN.test(value)) continue;

    safeDeclarations.push(`${property}: ${value}`);
  }

  return safeDeclarations.join('; ');
}

let hooksRegistered = false;

function ensureSecurityHooks(): void {
  if (hooksRegistered) return;
  hooksRegistered = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const target = node.getAttribute('target');
      if (target === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer');
      } else if (target && target !== '_self') {
        node.removeAttribute('target');
      }
    }

    if (node.hasAttribute('style')) {
      const cleaned = sanitizeInlineStyle(node.getAttribute('style') || '');
      if (cleaned) {
        node.setAttribute('style', cleaned);
      } else {
        node.removeAttribute('style');
      }
    }
  });
}

/**
 * Sanitizes arbitrary HTML input to eliminate Cross-Site Scripting (XSS) and CSS redressing
 * while preserving legitimate rich text formatting (paragraphs, headings, lists, tables, links, images).
 *
 * Explicitly forbids malicious tags (<script>, <style>, <iframe>, <object>, <form>),
 * event handlers (onerror, onload, onclick, javascript: URIs), unsafe CSS properties,
 * and enforces rel="noopener noreferrer" on target="_blank" anchors.
 */
export const sanitizeHtml = (dirty: string | null | undefined): string => {
  if (!dirty || typeof dirty !== 'string') return '';

  ensureSecurityHooks();

  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    ALLOWED_TAGS: [
      'p', 'br', 'b', 'strong', 'i', 'em', 'u', 'strike', 's', 'sub', 'sup',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr',
      'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
      'a', 'img', 'span', 'div'
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'style',
      'width', 'height', 'colspan', 'rowspan', 'align'
    ],
    FORBID_TAGS: ['script', 'style', 'iframe', 'frame', 'object', 'embed', 'form', 'input', 'textarea'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
    ALLOW_DATA_ATTR: false
  });
};
