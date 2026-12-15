import { useTranslation } from 'react-i18next';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';

export default function ResearchPapers() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  return (
    <div className="w-full min-h-screen bg-gray-50/50 pb-16">
      <SEO
        title={isSinhala ? 'කෘෂිකාර්මික පර්යේෂණ පත්‍රිකා | Aswanna' : 'Research Papers | Aswanna'}
        description={isSinhala ? 'නවතම කෘෂිකාර්මික පර්යේෂණ, විද්‍යාත්මක සොයාගැනීම් සහ විශ්ලේෂණාත්මක අධ්‍යයන වාර්තා.' : 'Agricultural research papers, scientific journal publications and case studies in Sri Lanka.'}
        canonical="/research-papers"
        noindex={true}
      />

      <PageHero
        backTo="/education"
        title={isSinhala ? 'පර්යේෂණ පත්‍රිකා' : 'RESEARCH PAPERS'}
        gradientColor="#1e3a8a"
      />

      <div className="container mx-auto px-4 lg:px-12 py-10">

        {/* Coming Soon & AgroLoader Container - Direct without background card */}
        <div className="py-12 sm:py-16 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            {isSinhala ? 'ළඟදීම බලාපොරොත්තු වන්න' : 'Coming Soon'}
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
            {isSinhala
              ? 'කෘෂිකාර්මික පර්යේෂණ පත්‍රිකා සහ විද්‍යාත්මක සොයාගැනීම් පිළිබඳ වාර්තා ළඟදීම එක් කෙරේ.'
              : 'Empirical research papers and agricultural studies will be published here shortly.'}
          </p>

          <div className="pt-4 flex justify-center">
            <AgroLoader
              message={isSinhala ? 'පර්යේෂණ තොරතුරු යාවත්කාලීන වෙමින් පවතී...' : 'Indexing scientific research papers...'}
              subMessage={isSinhala ? 'කරුණාකර රැඳී සිටින්න' : 'Please check back soon'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
