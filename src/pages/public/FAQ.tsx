import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, HelpCircle, ArrowUpRight, ShieldCheck, Scale } from 'lucide-react';
import AgroLoader from '../../components/common/AgroLoader';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';
import { useLocalizedPath } from '../../utils/language';

interface FaqItem {
  categoryEn: string;
  categorySi: string;
  questionEn: string;
  questionSi: string;
  answerEn: string;
  answerSi: string;
}

const FAQS: FaqItem[] = [
  {
    categoryEn: 'Education & Courses',
    categorySi: 'අධ්‍යාපන හා පාඨමාලා',
    questionEn: 'How do I apply for agricultural diploma or certificate courses on Aswanna?',
    questionSi: 'අස්වැන්න හරහා කෘෂිකාර්මික ඩිප්ලෝමා හෝ සහතිකපත්‍ර පාඨමාලා සඳහා අයදුම් කරන්නේ කෙසේද?',
    answerEn: 'Navigate to the Education & Courses section, select your desired course, and click "Apply Now". You can fill out the online application form with your contact details, or download the official PDF application document if required by the offering institute.',
    answerSi: 'අධ්‍යාපන හා පාඨමාලා (Education) අංශයට ගොස්, ඔබට අවශ්‍ය පාඨමාලාව තෝරා "විස්තර බලන්න" ක්ලික් කර "අයදුම් කරන්න" (Apply Now) මඟින් ඔබගේ තොරතුරු ඇතුළත් කර අයදුම් කළ හැක. ආයතනය මඟින් නිල අයදුම්පතක් ඉල්ලා ඇත්නම් PDF ලේඛනයද බාගත කරගත හැක.',
  },
  {
    categoryEn: 'Loan Schemes & Finance',
    categorySi: 'කෘෂි ණය සහ මූල්‍ය පහසුකම්',
    questionEn: 'What documents are generally needed for agricultural bank loans and concessions?',
    questionSi: 'කෘෂි ණය යෝජනා ක්‍රම සහ සහන සඳහා සාමාන්‍යයෙන් අවශ්‍ය වන ලියකියවිලි මොනවාද?',
    answerEn: 'Standard documentation includes your National Identity Card (NIC), proof of agricultural land tenure (deed or tenancy agreement), a basic project proposal or crop cultivation plan, and cost estimates. Specific criteria vary by the lending bank and loan scheme.',
    answerSi: 'ජාතික හැඳුනුම්පත (NIC), ඉඩමේ නීත්‍යානුකූල අයිතිය හෝ බදු ගිවිසුම (ඔප්පු හෝ අඳ සහතිකය), වගා සැලැස්ම හෝ ව්‍යාපෘති යෝජනාව සහ ඇස්තමේන්තුගත වියදම් ලේඛනය සාමාන්‍යයෙන් අවශ්‍ය වේ. එක් එක් බැංකුව සහ ණය යෝජනා ක්‍රමය අනුව අවශ්‍යතා වෙනස් විය හැක.',
  },
  {
    categoryEn: 'Govijana Sewa & Subsidies',
    categorySi: 'ගොවිජන සේවා සහ සහනාධාර',
    questionEn: 'How can I find my local Agrarian Development Center (Govijana Sewa Center)?',
    questionSi: 'මගේ ප්‍රදේශයේ ගොවිජන සේවා මධ්‍යස්ථානය සොයා ගන්නේ කෙසේද?',
    answerEn: 'Visit the "Govijana Sewa" directory on Aswanna. Filter by your District and Divisional Secretariat division to view the center address, direct phone contact, and assigned Agricultural Officers.',
    answerSi: 'අස්වැන්න වෙබ් අඩවියේ "ගොවිජන සේවා" (Govijana Sewa) අංශය වෙත ගොස්, ඔබගේ දිස්ත්‍රික්කය සහ ප්‍රාදේශීය ලේකම් කොට්ඨාසය තෝරා අදාළ මධ්‍යස්ථානයේ ලිපිනය, දුරකථන අංක සහ ක්ෂේත්‍ර නිලධාරීන්ගේ තොරතුරු ලබාගත හැක.',
  },
  {
    categoryEn: 'Marketplace & Nurseries',
    categorySi: 'අලෙවිසැල සහ පැළ තවාන්',
    questionEn: 'How are plant nurseries and crop varieties verified on the platform?',
    questionSi: 'පැළ තවාන් සහ බෝග ප්‍රභේද වේදිකාව තුළ සත්‍යාපනය කරන්නේ කෙසේද?',
    answerEn: 'Registered plant nurseries are reviewed against Department of Agriculture accreditation and certification standards. Certified nurseries display registration badges and official contact information.',
    answerSi: 'ලියාපදිංචි පැළ තවාන් කෘෂිකර්ම දෙපාර්තමේන්තුවේ තත්ත්ව සහතික සහ ප්‍රමිතිකරණයන්ට අනුව පරීක්ෂා කරනු ලබන අතර, සහතිකලත් තවාන් සඳහා ඒ බව තහවුරු කෙරෙන සලකුණු (Verification Badges) ප්‍රදර්ශනය කෙරේ.',
  },
  {
    categoryEn: 'Technical Publications',
    categorySi: 'ප්‍රකාශන හා අත්පොත්',
    questionEn: 'Can I download crop pest management manuals and research papers for free?',
    questionSi: 'කෘමිනාශක, පළිබෝධ පාලන අත්පොත් සහ පර්යේෂණ පත්‍රිකා නොමිලේ බාගත හැකිද?',
    answerEn: 'Yes, technical manuals, pest identification guides, and extension publications published by public research bodies are provided for free digital download in PDF format under the Publications & Research section.',
    answerSi: 'ඔව්, කෘෂිකර්ම දෙපාර්තමේන්තුව සහ පර්යේෂණ ආයතන විසින් ප්‍රකාශිත තාක්ෂණික අත්පොත්, පළිබෝධ හඳුනාගැනීමේ මාර්ගෝපදේශ සහ පර්යේෂණ පත්‍රිකා "ප්‍රකාශන හා අත්පොත්" අංශයෙන් නොමිලේ PDF ලෙස බාගත හැක.',
  },
];

export default function FAQ() {
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const isSinhala = i18n.language === 'si';
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = useMemo(
    () => FAQS.map((f) => ({ key: f.categoryEn, label: isSinhala ? f.categorySi : f.categoryEn })),
    [isSinhala]
  );

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQS.filter((faq) => {
      if (selectedCategory !== 'all' && faq.categoryEn !== selectedCategory) return false;
      if (!q) return true;
      const question = `${faq.questionSi} ${faq.questionEn}`.toLowerCase();
      const answer = `${faq.answerSi} ${faq.answerEn}`.toLowerCase();
      const cat = `${faq.categorySi} ${faq.categoryEn}`.toLowerCase();
      return question.includes(q) || answer.includes(q) || cat.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="w-full min-h-screen bg-[#faf9f6] text-gray-800 flex flex-col font-roboto pb-20">
      <SEO
        title={isSinhala ? 'නිතර අසන පැන | FAQ - Aswanna' : 'Frequently Asked Questions | Aswanna Ceylon Agro'}
        description={isSinhala
          ? 'අස්වැන්න වේදිකාව, කෘෂි ණය, පාඨමාලා, සහනාධාර සහ පැළ තවාන් පිළිබඳ නිතර අසන ප්‍රශ්න සහ පිළිතුරු.'
          : 'Frequently asked questions regarding Aswanna platform services, agricultural education, loans, and agrarian services.'}
        canonical="/faq"
      />

      {/* ── Page Hero ── */}
      <PageHero
        search={{
          value: searchQuery,
          onChange: (e) => setSearchQuery(e.target.value),
          placeholder: isSinhala
            ? 'ඔබට අවශ්‍ය ප්‍රශ්නය හෝ මාතෘකාව මෙහි සොයන්න...'
            : 'Search questions, keywords, or topics...',
        }}
        title={isSinhala ? 'නිතර අසන පැන' : 'Frequently Asked Questions'}
        gradientColor="#054a29"
      />

      {/* ── Main Content Container (Standard Site-Wide Width) ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 lg:py-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* ── Main FAQ Content (8 / 9 Columns) ── */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setOpenIndex(0);
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  selectedCategory === 'all'
                    ? 'bg-[#054a29] text-white border-[#054a29] shadow-xs'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:text-emerald-800'
                }`}
              >
                {isSinhala ? `සියල්ල (${FAQS.length})` : `All Topics (${FAQS.length})`}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    setOpenIndex(0);
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    selectedCategory === cat.key
                      ? 'bg-[#054a29] text-white border-[#054a29] shadow-xs'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:text-emerald-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* FAQ Accordion List */}
            {filteredFaqs.length > 0 ? (
              <div className="space-y-3.5">
                {filteredFaqs.map((faq, idx) => {
                  const isOpen = openIndex === idx;
                  return (
                    <div
                      key={faq.questionEn}
                      className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs transition-all duration-200"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                            {isSinhala ? faq.categorySi : faq.categoryEn}
                          </span>
                          <p className="font-bold text-sm sm:text-base text-gray-900 leading-snug">
                            {isSinhala ? faq.questionSi : faq.questionEn}
                          </p>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-100">
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-sm sm:text-[15px] text-gray-600 leading-relaxed border-t border-gray-100">
                          <p className="pt-4">{isSinhala ? faq.answerSi : faq.answerEn}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 sm:py-16 text-center max-w-lg mx-auto space-y-4">
                <AgroLoader message="" className="scale-90 sm:scale-100" />
                <div className="space-y-1.5 pt-1">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    {isSinhala ? 'ගැළපෙන ප්‍රශ්න හමු නොවීය' : 'No Matching Questions Found'}
                  </h3>
                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
                    {isSinhala
                      ? 'ඔබ සෙවූ ප්‍රශ්නය හමු නොවීය. කරුණාකර වෙනත් වචනයක් භාවිතා කරන්න.'
                      : 'No matching questions found. Please try different keywords or select another topic.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ── Sticky Sidebar (4 / 3 Columns) ── */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-28">
            {/* Still have questions CTA Card */}
            <div className="bg-gradient-to-br from-[#054a29] to-emerald-900 text-white rounded-2xl p-6 shadow-sm space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <HelpCircle size={20} />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-base sm:text-lg leading-snug">
                  {isSinhala ? 'වැඩිදුර තොරතුරු අවශ්‍යද?' : 'Still have questions?'}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  {isSinhala
                    ? 'අපගේ කණ්ඩායම සමඟ සෘජුවම සම්බන්ධ වන්න. අපි ඔබට සහාය වීමට සූදානම්.'
                    : 'Get in touch with our advisory team directly. We are happy to assist you.'}
                </p>
              </div>
              <Link
                to={l('/contact')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-xs sm:text-sm font-bold transition shadow-xs"
              >
                <span>{isSinhala ? 'අප අමතන්න' : 'Contact Us'}</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>

            {/* Related Policies Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {isSinhala ? 'වැදගත් සබැඳි' : 'Helpful Links'}
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  to={l('/privacy-policy')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 text-xs font-semibold text-gray-700 hover:text-emerald-800 border border-gray-200/70 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-emerald-700" />
                    {isSinhala ? 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය' : 'Privacy Policy'}
                  </span>
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  to={l('/terms-of-service')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 text-xs font-semibold text-gray-700 hover:text-emerald-800 border border-gray-200/70 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Scale size={15} className="text-emerald-700" />
                    {isSinhala ? 'සේවා කොන්දේසි හා නියමයන්' : 'Terms of Service'}
                  </span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
