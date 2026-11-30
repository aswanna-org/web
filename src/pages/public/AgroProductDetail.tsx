import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getAgroTheme } from '../../utils/agroTheme';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import { sanitizeHtml } from '../../utils/sanitize';
import { useLocalizedPath } from '../../utils/language';

export default function AgroProductDetail() {
  const { mainSlug, subSlug, productId } = useParams<{ mainSlug: string; subSlug: string; productId: string }>();
  const { t, i18n } = useTranslation();
  const { l } = useLocalizedPath();

  const [mainCategory, setMainCategory] = useState<any>(null);
  const [category, setCategory] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE_URL}/categories/${mainSlug}`).then(res => res.ok ? res.json() : null),
      fetch(`${API_BASE_URL}/categories/${subSlug}`).then(res => res.ok ? res.json() : null),
      fetch(`${API_BASE_URL}/items/slug/${productId}`).then(res => res.ok ? res.json() : null)
    ])
      .then(([mainData, subData, productData]) => {
        setMainCategory(mainData);
        setCategory(subData);
        setProduct(productData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [mainSlug, subSlug, productId, API_BASE_URL]);

  const isSinhala = i18n.language === 'si';
  const displayName = isSinhala 
    ? (product?.sinhalaName || product?.name)
    : (product?.name || product?.sinhalaName);
  const altName = isSinhala ? product?.name : product?.sinhalaName;

  const keywords = useMemo(() => {
    if (!product) return '';
    const words = new Set<string>();
    if (displayName) words.add(displayName);
    if (altName) words.add(altName);
    if (product.name) {
      words.add(`${product.name} වගාව`);
      words.add(`${product.name} cultivation`);
      words.add(`${product.name} farming in Sri Lanka`);
      words.add(`${product.name} seeds`);
      words.add(`${product.name} harvest`);
    }
    if (product.sinhalaName) {
      words.add(`${product.sinhalaName} වගාව`);
      words.add(`${product.sinhalaName} බීජ`);
      words.add(`${product.sinhalaName} අස්වැන්න`);
      words.add(`${product.sinhalaName} පළිබෝධ පාලනය`);
    }
    if (product.scientificName) words.add(product.scientificName);
    if (product.location) words.add(product.location);
    if (product.sinhalaLocation) words.add(product.sinhalaLocation);
    if (category?.name) words.add(category.name);
    if (category?.sinhalaName) words.add(category.sinhalaName);
    if (mainCategory?.name) words.add(mainCategory.name);
    if (mainCategory?.sinhalaName) words.add(mainCategory.sinhalaName);
    
    // Add districts from Sri Lanka agri data in the DB
    if (Array.isArray(product.slAgriData?.districts)) {
      product.slAgriData.districts.forEach((d: any) => {
        if (d.districtName) words.add(d.districtName);
        if (d.sinhalaDistrictName) words.add(d.sinhalaDistrictName);
      });
    }

    words.add('කෘෂිකර්මාන්තය');
    words.add('ගොවිතැන');
    words.add('Aswanna Agro');
    return Array.from(words).filter(Boolean).join(', ');
  }, [product, displayName, altName, category, mainCategory]);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-gray-50">
        <AgroLoader message={i18n.language === 'si' ? 'නිෂ්පාදන විස්තර පූරණය වෙමින් පවතී...' : 'Loading product details...'} />
      </div>
    );
  }

  if (!mainCategory || !category || !product) return <Navigate to={l('/agro')} replace />;
  if (product.status === 'UNAVAILABLE') {
    return <Navigate to={l(`/agro/${mainCategory.slug}/${category.slug}`)} replace />;
  }

  let productImages: string[] = [];
  if (Array.isArray(product.images)) {
    productImages = product.images;
  } else if (typeof product.images === 'object' && product.images !== null) {
    productImages = Object.values(product.images) as string[];
  } else if (typeof product.images === 'string') {
    productImages = [product.images];
  }

  const defaultImage = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80';
  const headerImage = (productImages.length > 1 && productImages[1]) ? productImages[1] : (productImages[0] || defaultImage);
  const theme = getAgroTheme(productId || product?.slug || subSlug, product?.name || category?.name);

  const pageTitle = altName && altName !== displayName 
    ? `${displayName} (${altName}) - වගා උපදෙස් සහ තොරතුරු | Aswanna`
    : `${displayName} - වගා උපදෙස් සහ තොරතුරු | Aswanna`;

  const rawDesc = (isSinhala ? product.sinhalaDescription : product.description) || product.description || product.sinhalaDescription || '';
  const cleanDesc = rawDesc.replace(/<[^>]*>?/gm, '').trim();
  const pageDesc = cleanDesc 
    ? `${cleanDesc.slice(0, 150)}...`
    : `ශ්‍රී ලංකාවේ ${displayName} වගාව පිළිබඳ සම්පූර්ණ තොරතුරු, දේශගුණය, පස, පළිබෝධ පාලනය සහ උපදෙස්. Aswanna Agri.`;

  return (
    <div className="w-full min-h-screen bg-white">
      <SEO 
        title={pageTitle}
        description={pageDesc}
        keywords={keywords}
        canonical={`/agro/${mainSlug}/${subSlug}/${productId}`}
        image={productImages[0] || headerImage}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": pageTitle,
          "description": pageDesc,
          "image": productImages.length > 0 ? productImages : [headerImage],
          "author": {
            "@type": "Organization",
            "name": "Aswanna Ceylon Agro"
          },
          "publisher": {
            "@type": "Organization",
            "name": "Aswanna Ceylon Agro",
            "logo": {
              "@type": "ImageObject",
              "url": "https://aswanna.lk/images/aswanna_logo.png"
            }
          }
        }}
      />
      <section className="relative z-20 w-full min-h-[220px] sm:min-h-[260px] md:min-h-[340px] h-auto sm:h-[34vh] md:h-[44vh] flex flex-col justify-center">
        {/* Background Image Container - clipped */}
        <div className="absolute inset-0 overflow-hidden z-0">
          <img src={headerImage} alt={product.name} className="w-full h-full object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to right, ${theme.primary}ee 0%, rgba(0,0,0,0.4) 55%, transparent 100%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </div>

        {/* ── Bottom Wave & Floating Badge (Permanently Anchored) ── */}
        <div className="absolute -bottom-[1px] left-0 right-0 w-full pointer-events-none z-30">
          {/* Wave SVG */}
          <svg
            className="w-full h-10 sm:h-14 md:h-18 lg:h-22 text-white fill-current block pointer-events-none"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <path d="M0,32 C240,65 480,80 720,45 C960,10 1200,55 1440,30 L1440,120 L0,120 Z" />
          </svg>

          {/* Circular Badge Icon with Backend Product/Category Image */}
          <div className="container mx-auto px-4 lg:px-12 absolute inset-x-0 -bottom-1 sm:-bottom-0.5 md:bottom-0.5 lg:bottom-1 pointer-events-none">
            <div
              className="pointer-events-auto bg-white w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-full flex items-center justify-center text-white shadow-xl border-2 sm:border-[3px] md:border-4 border-white overflow-hidden transition-transform duration-300 hover:scale-105"
              style={{ boxShadow: `0 14px 28px -4px ${theme.primary}50, 0 8px 16px -4px rgba(0,0,0,0.12)` }}
            >
              {productImages.length > 0 ? (
                <img
                  src={productImages[0]}
                  alt={product.name}
                  className="w-full h-full object-contain p-1.5 sm:p-2.5 md:p-3"
                />
              ) : category?.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-contain p-1.5 sm:p-2.5 md:p-3"
                />
              ) : (
                <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-full" style={{ backgroundColor: theme.secondary }} />
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-4 lg:px-12 flex flex-col justify-center h-full pt-20 sm:pt-20 md:pt-24 pb-8 sm:pb-12 lg:pb-16">
          <Link to={l(`/agro/${mainCategory.slug}/${category.slug}`)} className="inline-flex items-center w-fit gap-1.5 sm:gap-2 text-white/80 hover:text-white text-xs sm:text-sm transition-colors group mb-1 sm:mb-2">
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:-translate-x-1 transition-transform" />
            {isSinhala ? (category.sinhalaName || category.name) : category.name}
          </Link>

          {product.status === 'UNAVAILABLE' && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-4 sm:py-1.5 rounded-full bg-amber-400 text-amber-950 font-bold text-[9px] sm:text-xs uppercase tracking-wider mb-1.5 sm:mb-3 w-fit shadow-md border border-amber-300 animate-fadeIn">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-900 animate-pulse" />
              {t('agro.comingSoon', 'Coming Soon')}
            </div>
          )}

          <h1 className="text-white text-lg sm:text-2xl md:text-4xl lg:text-5xl font-black tracking-tight drop-shadow-md">
            {isSinhala ? (product.sinhalaName || product.name) : product.name}
          </h1>
        </div>
      </section>

      <div className="container mx-auto px-4 lg:px-12 py-6 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-12 lg:gap-16">
          <div className="lg:col-span-2 min-w-0">
            {product.price && (
              <div className="flex items-baseline gap-2 sm:gap-3 mb-5 sm:mb-8 pb-4 sm:pb-8 border-b border-gray-100">
                <span className="text-2xl sm:text-4xl lg:text-5xl font-black text-[var(--color-secondary)]">Rs. {product.price}</span>
                <span className="text-gray-400 text-sm sm:text-lg">{t('agro.per', 'per')} {product.unit || t('agro.unit', 'unit')}</span>
              </div>
            )}

            <div className="mb-8 sm:mb-10">
              <div
                className="text-gray-700 text-sm sm:text-base lg:text-lg leading-relaxed prose max-w-none rich-content"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml((isSinhala ? (product.sinhalaDescription || product.description || '') : (product.description || '')).replace(/&nbsp;|\u00a0/g, ' ')) }}
              />
            </div>

            {(product.farmingGuide || product.sinhalaFarmingGuide) && (
              <div className="mb-8 sm:mb-10 p-4 sm:p-6 bg-green-50 rounded-2xl border border-green-100 overflow-hidden">
                <p className="text-[11px] sm:text-xs font-bold text-green-700 uppercase tracking-widest mb-2 sm:mb-3">{t('agro.farmingGuide', 'Farming Guide')}</p>
                <div
                  className="text-gray-800 text-xs sm:text-sm md:text-base leading-relaxed prose max-w-none prose-green rich-content"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml((isSinhala ? (product.sinhalaFarmingGuide || product.farmingGuide || '') : (product.farmingGuide || '')).replace(/&nbsp;|\u00a0/g, ' ')) }}
                />
              </div>
            )}
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-28 rounded-2xl border border-gray-200 p-6">
              <div className="space-y-5">
                {product.scientificName && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t('agro.scientificName', 'Scientific Name')}</p>
                    <p className="text-sm font-medium text-gray-800 italic">{product.scientificName}</p>
                  </div>
                )}

                {/* Sri Lanka Agri Data */}
                {Boolean(
                  product.slAgriData && (
                    product.slAgriData.cultivationArea ||
                    product.slAgriData.sinhalaCultivationArea ||
                    product.slAgriData.annualProduction ||
                    product.slAgriData.sinhalaAnnualProduction ||
                    product.slAgriData.averageYield ||
                    product.slAgriData.sinhalaAverageYield ||
                    (product.slAgriData.districts && product.slAgriData.districts.length > 0)
                  )
                ) && (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">{t('agro.slData', 'Sri Lanka Data')}</p>

                      {(product.slAgriData.cultivationArea || product.slAgriData.sinhalaCultivationArea) && (
                        <div className="flex justify-between items-center text-sm gap-2">
                          <span className="text-gray-500">{t('agro.cultivationArea', 'Cultivation Area')}:</span>
                          <span className="font-medium text-gray-800 text-right">
                            {isSinhala
                              ? (product.slAgriData.sinhalaCultivationArea || product.slAgriData.cultivationArea)
                              : (product.slAgriData.cultivationArea || product.slAgriData.sinhalaCultivationArea)}
                          </span>
                        </div>
                      )}

                      {(product.slAgriData.annualProduction || product.slAgriData.sinhalaAnnualProduction) && (
                        <div className="flex justify-between items-center text-sm gap-2">
                          <span className="text-gray-500">{t('agro.annualProd', 'Annual Prod')}:</span>
                          <span className="font-medium text-gray-800 text-right">
                            {isSinhala
                              ? (product.slAgriData.sinhalaAnnualProduction || product.slAgriData.annualProduction)
                              : (product.slAgriData.annualProduction || product.slAgriData.sinhalaAnnualProduction)}
                          </span>
                        </div>
                      )}

                      {(product.slAgriData.averageYield || product.slAgriData.sinhalaAverageYield) && (
                        <div className="flex justify-between items-center text-sm gap-2">
                          <span className="text-gray-500">{t('agro.avgYield', 'Avg Yield')}:</span>
                          <span className="font-medium text-gray-800 text-right">
                            {isSinhala
                              ? (product.slAgriData.sinhalaAverageYield || product.slAgriData.averageYield)
                              : (product.slAgriData.averageYield || product.slAgriData.sinhalaAverageYield)}
                          </span>
                        </div>
                      )}

                      {product.slAgriData.districts && product.slAgriData.districts.length > 0 && (
                        <div className="pt-1">
                          <p className="text-xs text-gray-500 mb-2">{t('agro.topDistricts', 'Top Districts')}:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {product.slAgriData.districts.map((d: any, idx: number) => (
                              <span key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-100 font-medium">
                                {isSinhala ? (d.sinhalaDistrictName || d.districtName) : (d.districtName || d.sinhalaDistrictName)} {d.percentage}%
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {/* Global Agri Data */}
                {((product.globalAgriData && product.globalAgriData.length > 0) || product.highestInTheWorld || product.sinhalaHighestInTheWorld) && (
                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">{t('agro.globalData', 'Global Data')}</p>

                    {product.globalAgriData && product.globalAgriData.map((g: any, idx: number) => {
                      const countryLabel = isSinhala ? (g.sinhalaCountryName || g.countryName) : (g.countryName || g.sinhalaCountryName);
                      return (
                        <div key={idx} className="text-sm bg-gray-50/80 p-2.5 rounded-lg border border-gray-100">
                          <div className="flex justify-between items-center mb-1.5 border-b border-gray-200/50 pb-1.5">
                            <span className="font-bold text-gray-800">#{g.rank || idx + 1} {countryLabel}</span>
                          </div>
                          <div className="flex flex-col gap-1 text-xs text-gray-500 font-medium">
                            {g.production && (
                              <div className="flex justify-between items-start gap-2">
                                <span className="text-gray-400 whitespace-nowrap">{t('agro.production', 'Production')}:</span>
                                <span className="text-right text-gray-700">{g.production}</span>
                              </div>
                            )}
                            {g.cultivationArea && (
                              <div className="flex justify-between items-start gap-2">
                                <span className="text-gray-400 whitespace-nowrap">{t('agro.area', 'Area')}:</span>
                                <span className="text-right text-gray-700">{g.cultivationArea}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* Highest in the World - Large Bold Red Banner at the bottom */}
                    {(product.highestInTheWorld || product.sinhalaHighestInTheWorld) && (
                      <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-lg shadow-red-500/25 border border-red-400/40 relative overflow-hidden">
                        {/* Background subtle light effects */}
                        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
                        <div className="absolute -left-4 -top-4 w-16 h-16 bg-black/10 rounded-full blur-lg pointer-events-none" />
                        
                        <div className="relative z-10">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm shadow-inner">
                              <Globe className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider text-red-100">
                              {isSinhala ? 'ලොව ඉහළම අගය (Highest in the World)' : 'Highest in the World'}
                            </span>
                          </div>
                          
                          <div className="mt-1 flex flex-col">
                            <span className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight drop-shadow-sm leading-tight">
                              {isSinhala 
                                ? (product.sinhalaHighestInTheWorld || product.highestInTheWorld) 
                                : (product.highestInTheWorld || product.sinhalaHighestInTheWorld)}
                            </span>
                            <div className="mt-2 flex items-center gap-2">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-red-700 shadow-sm">
                                {product.highestInTheWorldUnit === 'ACRES' 
                                  ? (isSinhala ? 'අක්කර (Acres)' : 'Acres (අක්කර)') 
                                  : (isSinhala ? 'හෙක්ටයාර (Hectares)' : 'Hectares (හෙක්ටයාර)')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
