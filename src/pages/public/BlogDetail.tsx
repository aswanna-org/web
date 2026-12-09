import { blogService } from '../../services/blog.service';
import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Clock,
  Calendar
} from 'lucide-react';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import GoogleAd from '../../components/common/GoogleAd';
import PageHero from '../../components/public/PageHero';
import CommentSection from '../../components/public/CommentSection';
import { getShareUrl } from '../../utils/shareUrl';
import { sanitizeHtml } from '../../utils/sanitize';

interface BlogItem {
  id: string;
  title?: string | null;
  sinhalaTitle?: string | null;
  slug?: string | null;
  content?: string | null;
  sinhalaContent?: string | null;
  image?: string | null;
  authorName?: string | null;
  authorEmail?: string | null;
  authorAvatar?: string | null;
  createdAt: string;
}

// Helper to strip HTML and test if there is real text inside
const cleanHtmlText = (html?: string | null): string => {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;|\u00a0/g, ' ').trim();
};

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  const [blog, setBlog] = useState<BlogItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  // Scroll to top whenever the slug changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // Close share menu on outside click

  // Fetch Blog Item by Slug or ID
  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setError(false);

    blogService.getBySlugOrId(slug)
      .then(data => {
        setBlog(data);
      })
      .catch(err => {
        console.error("Error fetching blog detail:", err);
        setError(true);
      })
      .finally(() => setIsLoading(false));
  }, [slug]);

  // Resolve Title with intelligent fallback
  const title = useMemo(() => {
    if (!blog) return isSinhala ? 'ලිපි විස්තරය' : 'Blog Article';
    if (isSinhala) {
      return blog.sinhalaTitle || blog.title || 'බ්ලොග් ලිපිය';
    } else {
      return blog.title || blog.sinhalaTitle || 'Blog Article';
    }
  }, [blog, isSinhala]);

  // Resolve Content with robust fallback so content is never blank
  const contentHtml = useMemo(() => {
    if (!blog) return '';
    const enClean = cleanHtmlText(blog.content);
    const siClean = cleanHtmlText(blog.sinhalaContent);

    if (isSinhala) {
      return (siClean ? blog.sinhalaContent : blog.content) || '';
    } else {
      return (enClean ? blog.content : blog.sinhalaContent) || '';
    }
  }, [blog, isSinhala]);

  const cleanDescription = useMemo(() => {
    return cleanHtmlText(contentHtml).slice(0, 160) || 'Aswanna Blog Article';
  }, [contentHtml]);

  const formattedDate = useMemo(() => {
    if (!blog?.createdAt) return '';
    try {
      const d = new Date(blog.createdAt);
      return d.toLocaleDateString(isSinhala ? 'si-LK' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return '';
    }
  }, [blog?.createdAt, isSinhala]);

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
        title={`${title} | Aswanna Blog`}
        description={cleanDescription}
        image={blog?.image || undefined}
        canonical={`/blog/${blog?.slug || slug}`}
        type="article"
        breadcrumbs={[
          { name: isSinhala ? 'මුල් පිටුව' : 'Home', url: '/' },
          { name: isSinhala ? 'කෘෂි ලිපි' : 'Blog', url: '/blog' },
          { name: title, url: `/blog/${blog?.slug || slug}` }
        ]}
        jsonLd={blog ? {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": title,
          "description": cleanDescription,
          "image": blog.image ? [blog.image] : ["https://aswanna.lk/images/aswanna_logo_square.png"],
          "datePublished": blog.createdAt,
          "dateModified": blog.createdAt,
          "author": {
            "@type": "Person",
            "name": blog.authorName || "Aswanna Contributor"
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
            "@id": `https://aswanna.lk/blog/${blog.slug || slug}`
          }
        } : undefined}
      />

      {/* ── Page Hero Banner (Title Only, Compact Mobile Sizing) ── */}
      <PageHero
        shareUrl={blog ? getShareUrl('blog', blog.slug || blog.id) : undefined}
        backTo="/blog"
        title={blog ? title : (isSinhala ? 'ලිපි විස්තරය' : 'Blog Article')}
        titleClassName="text-white text-xs sm:text-sm md:text-lg lg:text-xl font-bold normal-case leading-snug drop-shadow-md max-w-4xl"
        image={blog?.image}
        gradientColor="#064e3b"
      />

      <div className="container mx-auto px-4 lg:px-12 pt-6 sm:pt-8">

        {/* ── Content Area: Full Width Without Card ── */}
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <AgroLoader message={isSinhala ? 'ලිපි තොරතුරු පූරණය වෙමින් පවතී...' : 'Loading blog article...'} />
          </div>
        ) : error || !blog ? (
          <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-3">
            <AgroLoader message="" className="scale-90 sm:scale-100" />
            <h2 className="text-xl font-bold text-gray-900">
              {isSinhala ? 'ලිපිය සොයාගත නොහැකි විය' : 'Blog Article Not Found'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              {isSinhala ? 'මෙම ලිපිය ඉවත් කර හෝ වෙනත් ලිපිනයකට මාරු කර ඇත.' : 'The requested article could not be found or may have been moved.'}
            </p>
          </div>
        ) : (
          <article className="w-full">

            {/* Metadata Bar (Date, Reading Time, Author) */}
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
              {blog.authorName && (
                <>
                  <span className="text-gray-300">•</span>
                  <span className="text-gray-700 font-semibold whitespace-nowrap">{blog.authorName}</span>
                </>
              )}
            </div>

            {/* Article Content Container with Floated Featured Image */}
            <div className="w-full clearfix">
              {blog.image && (
                <div className="float-none md:float-left w-full md:w-[48%] lg:w-[46%] md:mr-8 lg:mr-10 mb-6">
                  <div className="w-full rounded-2xl overflow-hidden shadow-sm border border-gray-100 relative">
                    <img
                      src={blog.image}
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
                targetId={blog.id}
                targetType="blogs"
                title={isSinhala ? 'ලිපි අදහස් හා සාකච්ඡා' : 'Blog Comments & Discussions'}
              />
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
