import { newsService } from '../../services/news.service';
import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Clock,
  Calendar,
  ExternalLink
} from 'lucide-react';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import GoogleAd from '../../components/common/GoogleAd';
import PageHero from '../../components/public/PageHero';
import CommentSection from '../../components/public/CommentSection';
import { getShareUrl } from '../../utils/shareUrl';
import { sanitizeHtml } from '../../utils/sanitize';

const YoutubeIcon = ({ size = 20, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.016 3.016 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.376.55 9.376.55s7.505 0 9.377-.55a3.016 3.016 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

interface NewsItem {
  id: string;
  title?: string | null;
  sinhalaTitle?: string | null;
  slug?: string | null;
  content?: string | null;
  sinhalaContent?: string | null;
  category?: string | null;
  image?: string | null;
  authorName?: string | null;
  authorEmail?: string | null;
  authorAvatar?: string | null;
  youtubeUrl?: string | null;
  createdAt: string;
}

// Helper to strip HTML and test if there is real text inside
const cleanHtmlText = (html?: string | null): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;|\u00a0/g, ' ').trim();
};

export default function NewsDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  const [news, setNews] = useState<NewsItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  // Scroll to top whenever the slug changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // Close share menu on outside click

  // Fetch News Item by Slug or ID
  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setError(false);

    newsService.getBySlugOrId(slug)
      .then(data => {
        setNews(data);
      })
      .catch(err => {
        console.error("Error fetching news detail:", err);
        setError(true);
      })
      .finally(() => setIsLoading(false));
  }, [slug]);

  // Resolve Title with intelligent fallback
  const title = useMemo(() => {
    if (!news) return isSinhala ? 'පුවත් විස්තරය' : 'News Detail';
    if (isSinhala) {
      return news.sinhalaTitle || news.title || 'පුවත්';
    } else {
      return news.title || news.sinhalaTitle || 'News';
    }
  }, [news, isSinhala]);

  // Resolve Content with robust fallback so content is never blank
  const contentHtml = useMemo(() => {
    if (!news) return '';
    const enClean = cleanHtmlText(news.content);
    const siClean = cleanHtmlText(news.sinhalaContent);

    if (isSinhala) {
      return (siClean ? news.sinhalaContent : news.content) || '';
    } else {
      return (enClean ? news.content : news.sinhalaContent) || '';
    }
  }, [news, isSinhala]);

  const cleanDescription = useMemo(() => {
    return cleanHtmlText(contentHtml).slice(0, 160) || 'Aswanna News';
  }, [contentHtml]);

  const formattedDate = useMemo(() => {
    if (!news?.createdAt) return '';
    try {
      const d = new Date(news.createdAt);
      return d.toLocaleDateString(isSinhala ? 'si-LK' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return '';
    }
  }, [news?.createdAt, isSinhala]);

  // Estimated reading time
  const readingTime = useMemo(() => {
    const text = cleanHtmlText(contentHtml);
    const words = text.split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 180));
    return isSinhala ? `විනාඩි ${minutes}ක කියවීමක්` : `${minutes} min read`;
  }, [contentHtml, isSinhala]);

  return (
    <div className="w-full min-h-screen bg-white pb-20">
      <SEO
        title={`${title} | Aswanna News`}
        description={cleanDescription}
        image={news?.image || undefined}
        canonical={`/news/${news?.slug || slug}`}
        type="article"
        breadcrumbs={[
          { name: isSinhala ? 'මුල් පිටුව' : 'Home', url: '/' },
          { name: isSinhala ? 'කෘෂි පුවත්' : 'News', url: '/news' },
          { name: title, url: `/news/${news?.slug || slug}` }
        ]}
        jsonLd={news ? {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          "headline": title,
          "description": cleanDescription,
          "image": news.image ? [news.image] : ["https://aswanna.lk/images/aswanna_logo_square.png"],
          "datePublished": news.createdAt,
          "dateModified": news.createdAt,
          "author": {
            "@type": "Person",
            "name": news.authorName || "Aswanna Editorial Team"
          },
          "publisher": {
            "@type": "Organization",
            "name": "Aswanna Ceylon Agro",
            "logo": {
              "@type": "ImageObject",
              "url": "https://aswanna.lk/images/aswanna_logo_square.png"
            }
          },
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://aswanna.lk/news/${news.slug || slug}`
          }
        } : undefined}
      />

      {/* ── Page Hero Banner ── */}
      <PageHero
        shareUrl={news ? getShareUrl('news', news.slug || news.id) : undefined}
        backTo="/news"
        title={news ? title : (isSinhala ? 'පුවත් විස්තරය' : 'News Detail')}
        titleClassName="text-white text-xs sm:text-sm md:text-lg lg:text-xl font-bold normal-case leading-snug drop-shadow-md max-w-4xl"
        gradientColor="#064e3b"
        image={news?.image}
      />

      <div className="container mx-auto px-4 lg:px-12 pt-6 sm:pt-8">

        {/* ── Content Area ── */}
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <AgroLoader message={isSinhala ? 'පුවත් තොරතුරු පූරණය වෙමින් පවතී...' : 'Loading news article...'} />
          </div>
        ) : error || !news ? (
          <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-3">
            <AgroLoader message="" className="scale-90 sm:scale-100" />
            <h2 className="text-xl font-bold text-gray-900">
              {isSinhala ? 'පුවත සොයාගත නොහැකි විය' : 'News Article Not Found'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              {isSinhala ? 'මෙම පුවත ඉවත් කර හෝ වෙනත් ලිපිනයකට මාරු කර ඇත.' : 'The requested article could not be found or may have been moved.'}
            </p>
          </div>
        ) : (
          <article className="w-full">

            {/* Metadata Bar (Date, Reading Time) */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pb-3.5 mb-6 border-b border-gray-100 text-xs text-gray-500 font-medium">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>{formattedDate}</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>{readingTime}</span>
              </span>
            </div>

            {/* Article Content Container with Floated Featured Image */}
            <div className="w-full clearfix">
              {news.image && (
                <div className="float-none md:float-left w-full md:w-[48%] lg:w-[46%] md:mr-8 lg:mr-10 mb-6">
                  <div className="w-full rounded-2xl overflow-hidden shadow-sm border border-gray-100 relative">
                    <img
                      src={news.image}
                      alt={title}
                      className="w-full h-auto max-h-[520px] object-cover"
                    />
                    <div className="h-1 bg-[#15803d] w-full" />
                  </div>
                </div>
              )}

              {/* Rich Article Body Content: Automatically wraps around image! */}
              <div
                className="rich-content prose prose-emerald prose-base sm:prose-lg text-gray-800 leading-relaxed font-sans text-justify font-normal [&_p]:!w-auto [&_p]:!max-w-none"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(contentHtml.replace(/&nbsp;|\u00a0/g, ' '))
                }}
              />
            </div>

            {/* YouTube Video Section: Watch video for more details */}
            {news.youtubeUrl && (
              <div className="my-8 p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-red-50/90 via-rose-50/40 to-white border border-red-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-600/25">
                    <YoutubeIcon size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 leading-snug">
                      {isSinhala ? 'වැඩි විස්තර සඳහා මෙම වීඩියෝව නරඹන්න' : 'Watch this video for more details'}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                      {isSinhala ? 'මෙම පුවතට අදාළ සම්පූර්ණ වීඩියෝ වාර්තාව YouTube ඔස්සේ නරඹන්න' : 'Watch the complete video coverage of this story on YouTube'}
                    </p>
                  </div>
                </div>

                <a
                  href={news.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer shrink-0 w-full sm:w-auto justify-center group"
                >
                  <YoutubeIcon size={16} className="text-white" />
                  <span>{isSinhala ? 'වීඩියෝව නරඹන්න' : 'Watch Video'}</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            )}

            {/* In-Article Google AdSense Unit */}
            <GoogleAd
              slot="6362168210"
              format="auto"
              showLabel={true}
              className="my-8 max-w-3xl mx-auto"
            />

            {/* Bottom Social Share Bar */}

            {/* Comments Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <CommentSection
                targetId={news.id}
                targetType="news"
                title={isSinhala ? 'පුවත් අදහස් හා සාකච්ඡා' : 'News Comments & Discussions'}
              />
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
