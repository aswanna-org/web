import type { SVGProps } from 'react';

export function ManIcon({ style, className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={{ display: 'inline-block', flexShrink: 0, ...style }}
      {...props}
    >
      <path d="M14 7h-4c-1.1 0-2 .9-2 2v6h2v7h4v-7h2V9c0-1.1-.9-2-2-2z" />
      <circle cx="12" cy="4" r="2" />
    </svg>
  );
}

export function WomanIcon({ style, className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={{ display: 'inline-block', flexShrink: 0, ...style }}
      {...props}
    >
      <path d="M13.94 8.31C13.62 7.52 12.85 7 12 7s-1.62.52-1.94 1.31L7 16h3v6h4v-6h3l-3.06-7.69z" />
      <circle cx="12" cy="4" r="2" />
    </svg>
  );
}
