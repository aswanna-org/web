import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getAgroTheme } from '../../utils/agroTheme';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import PageHero from '../../components/public/PageHero';
import { useLocalizedPath } from '../../utils/language';
import CloudBackground from '../../components/ui/CloudBackground';

export default function AgroCategoryDetail() {
  const { mainSlug, subSlug } = useParams<{ mainSlug: string; subSlug: string }>();
  const { t, i18n } = useTranslation();
  const { l } = useLocalizedPath();
  
  const [mainCategory, setMainCategory] = useState<any>(null);
  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE_URL}/categories/${mainSlug}`).then(res => {
        if (!res.ok) throw new Error('Main category not found');
        return res.json();
      }),
      fetch(`${API_BASE_URL}/categories/${subSlug}`).then(res => {
        if (!res.ok) throw new Error('Sub category not found');
        return res.json();
      })
    ])
      .then(([mainData, subData]) => {
        setMainCategory(mainData);
        setCategory(subData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [mainSlug, subSlug, API_BASE_URL]);

  const isSinhala = i18n.language === 'si';
  const catName = isSinhala ? (category?.sinhalaName || category?.name) : (category?.name || category?.sinhalaName);
  const mainName = isSinhala ? (mainCategory?.sinhalaName || mainCategory?.name) : (mainCategory?.name || mainCategory?.sinhalaName);

  const keywords = useMemo(() => {
    const words = new Set<string>();
    if (catName) {
      words.add(catName);
      words.add(`${catName} වගාව`);
      words.add(`${catName} farming Sri Lanka`);
    }
    if (mainName) words.add(mainName);
    const itemsList = category?.items || [];
    itemsList.forEach((it: any) => {
      if (it.name) {
        words.add(it.name);
        words.add(`${it.name} වගාව`);
      }
      if (it.sinhalaName) words.add(it.sinhalaName);
      if (it.scientificName) words.add(it.scientificName);
    });
    words.add('කෘෂිකර්මාන්තය');
    words.add('Aswanna Agro');
    return Array.from(words).filter(Boolean).slice(0, 50).join(', ');
  }, [catName, mainName, category]);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gray-50">
        <AgroLoader message={i18n.language === 'si' ? 'කාණ්ඩ විස්තර පූරණය වෙමින් පවතී...' : 'Loading category details...'} />
      </div>
    );
  }

  if (!mainCategory || !category) return <Navigate to={l('/agro')} replace />;

  const items = (category.items || []).sort((a: any, b: any) => a.order - b.order);
  const theme = getAgroTheme(category.slug || subSlug, category.name);
  const itemNames = items.slice(0, 15).map((it: any) => isSinhala ? (it.sinhalaName || it.name) : it.name).filter(Boolean).join(', ');
  
  const pageTitle = `${catName} (${mainName}) - වගා තොරතුරු හා ප්‍රභේද | Aswanna`;
  const pageDesc = `ශ්‍රී ලංකාවේ ${catName} වර්ග, වගා උපදෙස් සහ තොරතුරු. ${itemNames ? `අඩංගු බෝග: ${itemNames}.` : ''} Aswanna Agro.`;

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <SEO 
        title={pageTitle}
        description={pageDesc}
        keywords={keywords}
        canonical={`/agro/${mainSlug}/${subSlug}`}
        image={category.headerImage || category.image}
      />
      {/* ── Hero ── */}
      <PageHero
        title={isSinhala ? (category.sinhalaName || category.name) : category.name}
        titleClassName="text-white text-lg sm:text-2xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight drop-shadow-xl"
        image={category.headerImage || category.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80'}
        gradientColor={theme.primary}
        iconUrl={category.image || undefined}
        icon={
          !category.image ? (
            <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-full" style={{ backgroundColor: theme.secondary }} />
          ) : undefined
        }
        badgeBg="bg-white"
        topContent={
          <Link
            to={l(`/agro/${mainCategory.slug}`)}
            className="inline-flex items-center gap-1.5 sm:gap-2 text-white/80 hover:text-white text-xs sm:text-sm mb-1 sm:mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {isSinhala ? (mainCategory.sinhalaName || mainCategory.name) : mainCategory.name}
          </Link>
        }
      />

      {/* ── Products Grid ── */}
      <section className="w-full py-16 bg-[#fbfdfa]">
        <div className="container mx-auto px-2 sm:px-4 lg:px-12">

          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4 md:gap-5">
            {items.map((product: any, index: number) => {
              const imageUrl = Array.isArray(product.images) && product.images.length > 0
                ? product.images[0]
                : (typeof product.images === 'object' && product.images !== null
                    ? Object.values(product.images)[0] as string
                    : (product.images as string) || 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=800&q=80');
                    
              const title = isSinhala ? (product.sinhalaName || product.name) : product.name;
              const isUnavailable = product.status === 'UNAVAILABLE';

              const cardContent = (
                <>
                  {/* Top: Illustration with large organic cloud pastel background shape */}
                  <div className="w-full aspect-square max-w-[95px] sm:max-w-[135px] md:max-w-[150px] flex items-center justify-center relative">
                    <CloudBackground index={index} />
                    <img
                      src={imageUrl}
                      alt={title}
                      className={`w-full h-full max-w-[95%] max-h-[95%] object-contain relative z-10 drop-shadow-md transition-transform duration-300 ${
                        isUnavailable ? 'grayscale opacity-60' : 'group-hover:scale-110'
                      }`}
                    />
                  </div>

                  {/* Middle: Title */}
                  <div className="w-full text-center my-0.5 px-0.5 sm:px-1">
                    <h3 className={`font-bold text-[10.5px] sm:text-xs md:text-sm transition-colors line-clamp-2 leading-tight ${
                      isUnavailable ? 'text-gray-400' : 'text-gray-800 group-hover:text-emerald-700'
                    }`}>
                      {title}
                    </h3>
                    
                    {isUnavailable && (
                      <div className="mt-0.5 flex justify-center items-center">
                        <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1 sm:px-2 py-0.5 rounded-full border border-amber-300/80 bg-amber-50 text-[7.5px] sm:text-[9px] font-extrabold text-amber-800 tracking-tight sm:tracking-wide select-none">
                          <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          {t('agro.comingSoon', 'Coming Soon')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom: Circular Green Chevron Button */}
                  <div className="mt-0.5 pb-0.5">
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
                      isUnavailable
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-emerald-700 group-hover:bg-emerald-600 text-white shadow-emerald-700/20 group-hover:shadow-emerald-600/30 group-hover:scale-110'
                    }`}>
                      <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                </>
              );

              if (isUnavailable) {
                return (
                  <div
                    key={product.id}
                    style={{ animationDelay: `${Math.min(index * 45, 600)}ms` }}
                    className="animate-card-pop relative flex flex-col items-center justify-between p-1.5 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] opacity-75 cursor-not-allowed select-none"
                    title={t('agro.comingSoon', 'Coming Soon')}
                  >
                    {cardContent}
                  </div>
                );
              }

              return (
                <Link 
                  key={product.id}
                  to={l(`/agro/${mainCategory.slug}/${category.slug}/${product.slug}`)}
                  style={{ animationDelay: `${Math.min(index * 45, 600)}ms` }}
                  className="animate-card-pop group relative flex flex-col items-center justify-between p-1.5 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl hover:border-emerald-200/80 hover:-translate-y-1 transition-all duration-300"
                >
                  {cardContent}
                </Link>
              );
            })}
            
            {items.length === 0 && (
              <div className="col-span-full py-10 text-center text-gray-400">
                <p>{t('agro.noItemsFound', 'No items found in this category.')}</p>
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
