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

export default function PageToolbar({
  search,
  shareUrl,
  showShare = Boolean(shareUrl),
}: {
  search?: PageSearch;
  shareUrl?: string;
  showShare?: boolean;
}) {
  const { currentLang } = useLocalizedPath();
  if (!search && !showShare) return null;

  const searchLabel = search?.placeholder || (currentLang === 'si' ? 'සොයන්න' : 'Search');

  return (
    <div className={`relative z-30 container mx-auto flex items-start gap-3 px-4 py-3 sm:px-6 lg:px-12 ${search ? 'justify-between' : 'justify-end'}`}>
      {search && (
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            search.onSubmit?.(event);
          }}
          className="relative min-w-0 w-full max-w-md"
        >
          {search.onSubmit ? (
            <button
              type="submit"
              aria-label={searchLabel}
              className="absolute inset-y-0 left-0 flex w-10 cursor-pointer items-center justify-center text-emerald-800"
            >
              <Search size={16} aria-hidden="true" />
            </button>
          ) : (
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-800" />
          )}
          <input
            type="search"
            value={search.value}
            onChange={search.onChange}
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="min-h-10 w-full rounded-full border border-gray-200 bg-white py-2 pl-10 pr-3 text-xs text-gray-900 placeholder:text-gray-500 focus:outline-2 focus:outline-emerald-700 sm:text-sm"
          />
        </form>
      )}
      {showShare && <PageShare shareUrl={shareUrl} />}
    </div>
  );
}
