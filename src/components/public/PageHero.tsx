import { useState, type CSSProperties } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../utils/language';
import PageToolbar, { type PageSearch } from './PageToolbar';

export interface PageHeroProps {
  title: string;
  titleClassName?: string;
  image?: string | null;
  gradientColor?: string;
  className?: string;
  showBackButton?: boolean;
  backTo?: string;
  onBack?: () => void;
  search?: PageSearch;
  shareUrl?: string;
}

const MOBILE_HERO_IMAGE =
  '/images/aswanna-hero-mobile.webp';

const DESKTOP_HERO_IMAGE =
  '/images/aswanna-hero-desktop.webp';

const TORN_PAPER_MASK =
  '/images/torn-paper-mask.svg';

const TEAR_HEIGHT = 'clamp(18px, 2.5vw, 40px)';

const tornPaperMaskStyle: CSSProperties = {
  maskImage: `
    linear-gradient(#000, #000),
    url('${TORN_PAPER_MASK}')
  `,

  maskSize: `
    100% calc(100% - ${TEAR_HEIGHT} + 1px),
    100% ${TEAR_HEIGHT}
  `,

  maskPosition: 'top center, bottom center',
  maskRepeat: 'no-repeat',
  maskComposite: 'add',
  maskMode: 'alpha',

  WebkitMaskImage: `
    linear-gradient(#000, #000),
    url('${TORN_PAPER_MASK}')
  `,

  WebkitMaskSize: `
    100% calc(100% - ${TEAR_HEIGHT} + 1px),
    100% ${TEAR_HEIGHT}
  `,

  WebkitMaskPosition: 'top center, bottom center',
  WebkitMaskRepeat: 'no-repeat',
};

export default function PageHero({
  title,
  titleClassName,
  image,
  gradientColor = 'var(--color-primary)',
  className = '',
  showBackButton = true,
  backTo = '/',
  onBack,
  search,
  shareUrl,
}: PageHeroProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { l, currentLang } = useLocalizedPath();
  const backLabel = currentLang === 'si' ? 'ආපසු' : 'Back';
  const imageUrl = image?.trim();

  const [failedImageUrl, setFailedImageUrl] =
    useState<string>();

  const customImageUrl =
    imageUrl && imageUrl !== failedImageUrl
      ? imageUrl
      : undefined;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate(l(backTo));
    }
  };

  return (
    <>
      <section
        className={`
          relative
          isolate
          w-full
          min-h-[210px]
          sm:min-h-[270px]
          lg:min-h-[320px]
          xl:min-h-[400px]
          flex
          items-end
          overflow-hidden
          ${className}
        `}
      >
        <div
          className="
            absolute
            inset-0
            overflow-hidden
            pointer-events-none
            bg-emerald-950
          "
          style={tornPaperMaskStyle}
          aria-hidden="true"
        >
          {customImageUrl ? (
            <img
              key={customImageUrl}
              src={customImageUrl}
              onError={() =>
                setFailedImageUrl(customImageUrl)
              }
              alt=""
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="
                absolute
                inset-0
                block
                w-full
                h-full
                object-cover
                object-center
              "
            />
          ) : (
            <picture
              className="
                absolute
                inset-0
                block
                w-full
                h-full
              "
            >
              <source
                media="(min-width: 48rem)"
                srcSet={DESKTOP_HERO_IMAGE}
              />

              <img
                src={MOBILE_HERO_IMAGE}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="
                  block
                  w-full
                  h-full
                  object-cover
                  object-[center_70%]
                  md:object-center
                "
              />
            </picture>
          )}

          <div
            className="
              absolute
              inset-0
              mix-blend-multiply
              opacity-70
            "
            style={{
              background: `linear-gradient(
                to right,
                ${gradientColor},
                transparent
              )`,
            }}
          />

          <div
            className={`
              absolute
              inset-0
              ${
                customImageUrl
                  ? 'bg-black/50'
                  : 'bg-black/35'
              }
            `}
          />
        </div>

        <div
          className="
            relative
            z-10
            container
            mx-auto
            w-full
            min-w-0
            px-4
            sm:px-6
            lg:px-12
            pt-20
            sm:pt-24
            lg:pt-28
          "
          style={{
            paddingBottom: `calc(
              ${TEAR_HEIGHT} + clamp(16px, 2vw, 32px)
            )`,
          }}
        >
          {showBackButton && (
            <button
              type="button"
              onClick={handleBack}
              aria-label={backLabel}
              className="
                group
                inline-flex
                items-center
                gap-2
                mb-2
                sm:mb-3
                lg:mb-4
                px-3
                py-2
                sm:px-4
                rounded-full
                border
                border-white/25
                bg-white/10
                backdrop-blur-md
                text-xs
                sm:text-sm
                font-medium
                text-white
                hover:bg-white/20
                hover:border-white/50
                active:scale-95
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-white
                transition-all
                duration-300
                cursor-pointer
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="
                  w-4
                  h-4
                  shrink-0
                  transition-transform
                  duration-300
                  group-hover:-translate-x-1
                "
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>

              <span>{backLabel}</span>
            </button>
          )}

          <h1
            className={
              titleClassName ??
              `
                max-w-4xl
                text-2xl
                sm:text-3xl
                lg:text-4xl
                font-bold
                leading-tight
                break-words
                text-white
                drop-shadow-md
              `
            }
          >
            {title}
          </h1>
        </div>
      </section>
      <PageToolbar key={pathname} search={search} shareUrl={shareUrl} />
    </>
  );
}
