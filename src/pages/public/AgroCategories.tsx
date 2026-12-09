import { categoryService, type Category } from '../../services/category.service';
import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ChevronRight, Layers, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocalizedPath } from '../../utils/language';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import CloudBackground from '../../components/ui/CloudBackground';

export default function AgroCategories() {
  const { l } = useLocalizedPath();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    categoryService.getCategoryTree(undefined, false)
      .then(setCategories)
      .catch(error => {
        console.error('Error fetching categories:', error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const { t, i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  const mainCategories = categories
    .filter(cat => !cat.parentId)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const filtered = mainCategories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.sinhalaName && c.sinhalaName.includes(search))
  );

  const keywords = useMemo(() => {
    const words = new Set<string>();
    categories.forEach(c => {
      if (c.name) {
        words.add(c.name);
        words.add(`${c.name} වගාව`);
      }
      if (c.sinhalaName) words.add(c.sinhalaName);
    });
    words.add('කෘෂි තාක්ෂණික නාමාවලිය');
    words.add('Agro Technology Hub');
    words.add('Sri Lanka Crops');
    words.add('Aswanna');
    return Array.from(words).filter(Boolean).slice(0, 50).join(', ');
  }, [categories]);

  return (
    <div className="w-full min-h-screen bg-white">
      <SEO 
        title={isSinhala ? 'කෘෂි තාක්ෂණික නාමාවලිය' : 'Agro Technology Hub'}
        description={isSinhala
          ? 'ශ්‍රී ලංකාවේ සියලුම බෝග වර්ග, එළවළු, පළතුරු, ධාන්‍ය, මල් සහ වාණිජ වගා තොරතුරු.'
          : 'Explore Sri Lankan crops, including vegetables, fruit, grains, flowers, and commercial crops.'}
        canonical="/agro"
        keywords={keywords}
      />
      {/* ── Hero ── */}
      <PageHero
        title={t('agro.title', 'Agro Technology')}
        description={t('agro.desc', 'Browse all farming categories — from paddy fields to flower farms — and explore the produce that powers Sri Lanka.')}
        image="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80"
        gradientColor="#2E7D32"
        icon={Layers}
        badgeBg="bg-[#2E7D32]"
        waveColor="text-white"
      />

      {/* ── Search Bar (Sleek, Modern, Right-Aligned) ── */}
      <section className="animate-fade-smooth w-full py-4 sm:py-6 bg-white border-b border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="container mx-auto px-4 lg:px-12 flex justify-end">
          <div className="relative w-full sm:w-80 md:w-96 group">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-emerald-700">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('agro.searchPlaceholder', 'Search categories... (e.g. Vegetable, Flower)')}
              className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-xl sm:rounded-full border border-gray-200/90 bg-gray-50/70 hover:bg-white focus:bg-white hover:border-emerald-500/60 focus:border-[#006837] focus:ring-3 focus:ring-[#006837]/15 outline-none transition-all duration-200 text-xs sm:text-sm text-gray-800 shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-600 flex items-center justify-center transition-all cursor-pointer hover:scale-105"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Category Grid ── */}
      <section className="w-full py-16 bg-[#fbfdfa]">
        <div className="container mx-auto px-2 sm:px-4 lg:px-12">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <AgroLoader message={isSinhala ? 'කාණ්ඩ තොරතුරු පූරණය වෙමින් පවතී...' : 'Loading agro categories...'} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <AgroLoader message="" className="scale-90 sm:scale-100" />
              <p className="text-2xl font-bold mb-2">{t('agro.noCategories', 'No categories found')}</p>
              <p>{t('agro.tryDifferent', 'Try a different search term.')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4 md:gap-5">
              {filtered.map((cat, index) => {
                const imageUrl = cat.image || (Array.isArray(cat.images)
                  ? cat.images[0]
                  : (typeof cat.images === 'object' && cat.images !== null ? Object.values(cat.images)[0] : cat.images));
                const title = isSinhala ? (cat.sinhalaName || cat.name) : cat.name;

                return (
                  <Link
                    key={cat.id}
                    to={l(`/agro/${cat.slug}`)}
                    style={{ animationDelay: `${Math.min(index * 45, 600)}ms` }}
                    className="animate-card-pop group relative flex flex-col items-center justify-between p-1.5 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl hover:border-emerald-200/80 hover:-translate-y-1 transition-all duration-300"
                  >
                    {/* Top: Illustration with large organic cloud pastel background shape */}
                    <div className="w-full aspect-square max-w-[95px] sm:max-w-[135px] md:max-w-[150px] flex items-center justify-center relative">
                      <CloudBackground index={index} />
                      <img
                        src={imageUrl || 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=800&q=80'}
                        alt={title}
                        className="w-full h-full max-w-[95%] max-h-[95%] object-contain relative z-10 drop-shadow-md transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    {/* Middle: Title */}
                    <div className="w-full text-center my-0.5 px-0.5 sm:px-1">
                      <h3 className="font-bold text-[10.5px] sm:text-xs md:text-sm text-gray-800 group-hover:text-emerald-700 transition-colors line-clamp-2 leading-tight">
                        {title}
                      </h3>
                    </div>

                    {/* Bottom: Circular Green Chevron Button */}
                    <div className="mt-0.5 pb-0.5">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full bg-emerald-700 group-hover:bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 group-hover:shadow-emerald-600/30 group-hover:scale-110 transition-all duration-300">
                        <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 stroke-[2.5]" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
