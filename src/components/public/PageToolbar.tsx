import { useRef, useState, type ChangeEventHandler, type FormEvent } from 'react';
import { Check, Link2, Search, Share2 } from 'lucide-react';
import { useLocalizedPath } from '../../utils/language';

export interface PageSearch {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
}

const shareItemClass = 'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-emerald-50 focus-visible:bg-emerald-50';

export function PageShare({ shareUrl, copyUrl }: { shareUrl?: string; copyUrl?: string }) {
  const { currentLang } = useLocalizedPath();
  const isSinhala = currentLang === 'si';
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const details = useRef<HTMLDetailsElement>(null);
  const directUrl = typeof window === 'undefined' ? '' : window.location.href;
  const encodedUrl = encodeURIComponent(shareUrl || directUrl);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(copyUrl || window.location.href);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  return (
    <details
      ref={details}
      className="relative shrink-0"
      onToggle={() => { if (!details.current?.open) setCopyStatus('idle'); }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700 sm:px-4 sm:text-sm [&::-webkit-details-marker]:hidden">
        <Share2 size={16} aria-hidden="true" />
        {isSinhala ? 'බෙදාගන්න' : 'Share'}
      </summary>
      <div className="absolute right-0 top-full z-30 mt-2 w-44 rounded-xl border border-gray-200 bg-white p-1.5 text-gray-800 shadow-lg">
        <button type="button" onClick={copyLink} className={shareItemClass}>
          {copyStatus === 'copied' ? <Check size={16} /> : <Link2 size={16} />}
          {copyStatus === 'copied' ? (isSinhala ? 'පිටපත් කළා' : 'Copied') : (isSinhala ? 'සබැඳිය පිටපත් කරන්න' : 'Copy link')}
        </button>
        <a className={shareItemClass} href={`https://wa.me/?text=${encodedUrl}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className={shareItemClass} href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer">Facebook</a>
        <p role="status" className={copyStatus === 'failed' ? 'px-3 py-2 text-xs text-red-700' : 'sr-only'}>
          {copyStatus === 'failed' ? (isSinhala ? 'සබැඳිය පිටපත් කළ නොහැක.' : 'Could not copy the link.') : copyStatus === 'copied' ? (isSinhala ? 'සබැඳිය පිටපත් කළා.' : 'Link copied.') : ''}
        </p>
      </div>
    </details>
  );
}

export default function PageToolbar({ search, shareUrl }: { search?: PageSearch; shareUrl?: string }) {
  const { currentLang } = useLocalizedPath();
  const isSinhala = currentLang === 'si';
  const toolbar = useRef<HTMLDivElement>(null);
  const lastMatch = useRef<Range | null>(null);
  const [query, setQuery] = useState('');
  const [noMatch, setNoMatch] = useState(false);
  const searchLabel = search?.placeholder || (isSinhala ? 'මෙම පිටුවේ සොයන්න' : 'Find on this page');

  function findOnPage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (search) {
      search.onSubmit?.(event);
      return;
    }
    const content = toolbar.current?.parentElement;
    const term = query.trim();
    if (!content || !term) return;

    const expression = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    let firstMatch: Range | undefined;
    let nextMatch: Range | undefined;
    let passedLastMatch = !lastMatch.current || !content.contains(lastMatch.current.startContainer);

    for (let node = walker.nextNode(); node && !nextMatch; node = walker.nextNode()) {
      const element = node.parentElement;
      if (!element?.getClientRects().length || toolbar.current?.contains(element) || element.closest('script, style, [hidden], [inert], [aria-hidden="true"]')) continue;

      for (const match of (node.textContent ?? '').matchAll(expression)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        firstMatch ??= range;
        if (passedLastMatch) {
          nextMatch = range;
          break;
        }
        passedLastMatch = lastMatch.current?.startContainer === node && lastMatch.current.startOffset === match.index;
      }
    }

    const match = nextMatch ?? firstMatch;
    setNoMatch(!match);
    if (!match) return;
    lastMatch.current = match;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(match);
    match.startContainer.parentElement?.scrollIntoView({ block: 'center' });
  }

  return (
    <div ref={toolbar} className="relative z-30 container mx-auto flex items-start justify-between gap-3 px-4 py-3 sm:px-6 lg:px-12">
      <form role="search" onSubmit={findOnPage} className="min-w-0 w-full max-w-md">
        <div className="relative">
          <button
            type="submit"
            aria-label={searchLabel}
            disabled={Boolean(search && !search.onSubmit)}
            className="absolute inset-y-0 left-0 flex w-10 items-center justify-center text-emerald-800 enabled:cursor-pointer"
          >
            <Search size={16} aria-hidden="true" />
          </button>
          <input
            type="search"
            value={search?.value ?? query}
            onChange={search?.onChange ?? ((event) => {
              setQuery(event.target.value);
              setNoMatch(false);
              lastMatch.current = null;
            })}
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="min-h-10 w-full rounded-full border border-gray-200 bg-white py-2 pl-10 pr-3 text-xs text-gray-900 placeholder:text-gray-500 focus:outline-2 focus:outline-emerald-700 sm:text-sm"
          />
        </div>
        {noMatch && <p role="status" className="mt-1 px-2 text-xs text-gray-600">{isSinhala ? 'ගැළපෙන ප්‍රතිඵල නැත.' : 'No matches on this page.'}</p>}
      </form>
      <PageShare shareUrl={shareUrl} />
    </div>
  );
}
