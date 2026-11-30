import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronDown, ChevronUp, ArrowLeft, Search, MessageSquareQuote } from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';

export default function FAQ() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const faqs = [
    {
      category: 'Education & Courses',
      questionEn: 'How do I apply for agricultural diploma or certificate courses on Aswanna?',
      questionSi: 'අස්වැන්න හරහා කෘෂිකාර්මික ඩිප්ලෝමා හෝ සහතිකපත්‍ර පාඨමාලා සඳහා අයදුම් කරන්නේ කෙසේද?',
      answerEn: 'Navigate to the Education & Courses section, select your desired course, and click "Apply Now". You can fill out the online application form with your contact details, or download the official PDF application document if required by the offering institute.',
      answerSi: 'අධ්‍යාපන හා පාඨමාලා (Education) අංශයට ගොස්, ඔබට අවශ්‍ය පාඨමාලාව තෝරා "විස්තර බලන්න" ක්ලික් කර "අයදුම් කරන්න" (Apply Now) මඟින් ඔබගේ තොරතුරු ඇතුළත් කර අයදුම් කළ හැක. ආයතනය මඟින් නිල අයදුම්පතක් ඉල්ලා ඇත්නම් PDF ලේඛනයද බාගත කරගත හැක.'
    },
    {
      category: 'Loan Schemes & Finance',
      questionEn: 'What documents are generally needed for agricultural bank loans and concessions?',
      questionSi: 'කෘෂි ණය යෝජනා ක්‍රම සහ සහන සඳහා සාමාන්‍යයෙන් අවශ්‍ය වන ලියකියවිලි මොනවාද?',
      answerEn: 'Standard documentation includes your National Identity Card (NIC), proof of agricultural land tenure (deed or tenancy agreement), a basic project proposal or crop cultivation plan, and cost estimates. Specific criteria vary by the lending bank and loan scheme.',
      answerSi: 'ජාතික හැඳුනුම්පත (NIC), ඉඩමේ නීත්‍යානුකූල අයිතිය හෝ බදු ගිවිසුම (ඔප්පු හෝ අඳ සහතිකය), වගා සැලැස්ම හෝ ව්‍යාපෘති යෝජනාව සහ ඇස්තමේන්තුගත වියදම් ලේඛනය සාමාන්‍යයෙන් අවශ්‍ය වේ. එක් එක් බැංකුව සහ ණය යෝජනා ක්‍රමය අනුව අවශ්‍යතා වෙනස් විය හැක.'
    },
    {
      category: 'Govijana Sewa & Subsidies',
      questionEn: 'How can I find my local Agrarian Development Center (Govijana Sewa Center)?',
      questionSi: 'මගේ ප්‍රදේශයේ ගොවිජන සේවා මධ්‍යස්ථානය සොයා ගන්නේ කෙසේද?',
      answerEn: 'Visit the "Govijana Sewa" directory on Aswanna. Filter by your District and Divisional Secretariat division to view the center address, direct phone contact, and assigned Agricultural Officers.',
      answerSi: 'අස්වැන්න වෙබ් අඩවියේ "ගොවිජන සේවා" (Govijana Sewa) අංශය වෙත ගොස්, ඔබගේ දිස්ත්‍රික්කය සහ ප්‍රාදේශීය ලේකම් කොට්ඨාසය තෝරා අදාළ මධ්‍යස්ථානයේ ලිපිනය, දුරකථන අංක සහ ක්ෂේත්‍ර නිලධාරීන්ගේ තොරතුරු ලබාගත හැක.'
    },
    {
      category: 'Marketplace & Nurseries',
      questionEn: 'How are plant nurseries and crop varieties verified on the platform?',
      questionSi: 'පැළ තවාන් සහ බෝග ප්‍රභේද වේදිකාව තුළ සත්‍යාපනය කරන්නේ කෙසේද?',
      answerEn: 'Registered plant nurseries are reviewed against Department of Agriculture accreditation and certification standards. Certified nurseries display registration badges and official contact information.',
      answerSi: 'ලියාපදිංචි පැළ තවාන් කෘෂිකර්ම දෙපාර්තමේන්තුවේ තත්ත්ව සහතික සහ ප්‍රමිතිකරණයන්ට අනුව පරීක්ෂා කරනු ලබන අතර, සහතිකලත් තවාන් සඳහා ඒ බව තහවුරු කෙරෙන සලකුණු (Verification Badges) ප්‍රදර්ශනය කෙරේ.'
    },
    {
      category: 'Technical Publications',
      questionEn: 'Can I download crop pest management manuals and research papers for free?',
      questionSi: 'කෘමිනාශක, පළිබෝධ පාලන අත්පොත් සහ පර්යේෂණ පත්‍රිකා නොමිලේ බාගත හැකිද?',
      answerEn: 'Yes, technical manuals, pest identification guides, and extension publications published by public research bodies are provided for free digital download in PDF format under the Publications & Research section.',
      answerSi: 'ඔව්, කෘෂිකර්ම දෙපාර්තමේන්තුව සහ පර්යේෂණ ආයතන විසින් ප්‍රකාශිත තාක්ෂණික අත්පොත්, පළිබෝධ හඳුනාගැනීමේ මාර්ගෝපදේශ සහ පර්යේෂණ පත්‍රිකා "ප්‍රකාශන හා අත්පොත්" අංශයෙන් නොමිලේ PDF ලෙස බාගත හැක.'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const q = searchQuery.toLowerCase();
    const question = (isSinhala ? faq.questionSi : faq.questionEn).toLowerCase();
    const answer = (isSinhala ? faq.answerSi : faq.answerEn).toLowerCase();
    return question.includes(q) || answer.includes(q);
  });

  return (
    <div className="w-full min-h-screen bg-[#fafbfc] text-gray-800 flex flex-col font-roboto">
      <SEO
        title={isSinhala ? 'නිතර අසන පැන | FAQ - Aswanna' : 'Frequently Asked Questions | Aswanna Ceylon Agro'}
        description={isSinhala
          ? 'අස්වැන්න වේදිකාව, කෘෂි ණය, පාඨමාලා, සහනාධාර සහ පැළ තවාන් පිළිබඳ නිතර අසන ප්‍රශ්න සහ පිළිතුරු.'
          : 'Frequently asked questions regarding Aswanna platform services, agricultural education, loans, and agrarian services.'}
        canonical="/faq"
      />

      {/* ── Page Hero ── */}
      <PageHero
        title={isSinhala ? 'නිතර අසන පැන' : 'Frequently Asked Questions'}
        subtitle={isSinhala ? 'ගැටලු හා පිළිතුරු | HELP & FAQ' : 'HELP CENTER & FAQ'}
        description={isSinhala
          ? 'අස්වැන්න වේදිකාවේ සේවාවන්, පාඨමාලා, කෘෂි ණය සහ තාක්ෂණික තොරතුරු පිළිබඳ ඔබගේ ප්‍රශ්නවලට සවිස්තරාත්මක පිළිතුරු'
          : 'Find quick, authentic answers to common questions about agricultural services, courses, credit schemes, and farmer tools.'}
        image="/images/hero/aswanna.lk-hero-image-02.jpg"
        gradientColor="#054a29"
        icon={HelpCircle}
        badgeBg="bg-[#054a29]"
        waveColor="text-[#fafbfc]"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 text-white/80 hover:text-white text-xs sm:text-sm mt-3 transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>{isSinhala ? 'මුල් පිටුව වෙත' : 'Back to Home'}</span>
        </Link>
      </PageHero>

      {/* ── Page Content ── */}
      <div className="w-full py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-4xl mx-auto space-y-6">

          {/* Search Card */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-4 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
                <MessageSquareQuote size={13} />
                Knowledge Base Search
              </span>
              <span className="text-xs text-gray-400 font-mono">
                {filteredFaqs.length} {isSinhala ? 'ප්‍රශ්න සොයාගන්නා ලදී' : 'questions found'}
              </span>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={isSinhala ? 'ඔබට අවශ්‍ය ප්‍රශ්නය හෝ මාතෘකාව මෙහි සොයන්න...' : 'Search questions, keywords, or topics...'}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          </div>

          {/* FAQ Accordion List */}
          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                  >
                    <span className="font-bold text-xs sm:text-sm text-gray-900">
                      {isSinhala ? faq.questionSi : faq.questionEn}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-100">
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                      <p className="pt-3">{isSinhala ? faq.answerSi : faq.answerEn}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredFaqs.length === 0 && (
              <div className="bg-white border border-gray-200/80 rounded-2xl p-10 text-center">
                <p className="text-sm text-gray-500">
                  {isSinhala ? 'ඔබ සෙවූ ප්‍රශ්නය හමු නොවීය. කරුණාකර වෙනත් වචනයක් භාවිතා කරන්න.' : 'No matching questions found. Please try different keywords.'}
                </p>
              </div>
            )}
          </div>

          {/* Still have questions card */}
          <div className="mt-8 bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg">
                {isSinhala ? 'වැඩිදුර තොරතුරු අවශ්‍යද?' : 'Still have questions?'}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                {isSinhala
                  ? 'අපගේ කණ්ඩායම සමඟ සෘජුවම සම්බන්ධ වන්න. අපි ඔබට සහාය වීමට සූදානම්.'
                  : 'Get in touch with our advisory team directly. We are happy to assist you.'}
              </p>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-xs sm:text-sm font-bold transition shadow-xs shrink-0"
            >
              {isSinhala ? 'අප අමතන්න' : 'Contact Us'}
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
