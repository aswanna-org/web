import { useTranslation } from 'react-i18next';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';

export default function AgriculturalEducationalInstitutes() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  return (
    <div className="w-full min-h-screen bg-gray-50/50 pb-16">
      <SEO
        title={isSinhala ? 'කෘෂිකාර්මික අධ්‍යාපන ආයතන නාමාවලිය | Aswanna' : 'Agricultural Educational Institutes | Aswanna'}
        description={isSinhala ? 'ශ්‍රී ලංකාවේ පිළිගත් රජයේ හා පෞද්ගලික කෘෂිකාර්මික අධ්‍යාපන හා පුහුණු ආයතන නාමාවලිය.' : 'Directory of agricultural faculties, universities, colleges and training institutes in Sri Lanka.'}
        canonical="/agricultural-educational-institutes"
        noindex={true}
      />

      <PageHero
        backTo="/education"
        title={isSinhala ? 'කෘෂිකාර්මික අධ්‍යාපන ආයතන' : 'AGRICULTURAL EDUCATIONAL INSTITUTES'}
        gradientColor="#065f46"
      />

      <div className="container mx-auto px-4 lg:px-12 py-10">

        {/* Coming Soon & AgroLoader Container - Direct without background card */}
        <div className="py-12 sm:py-16 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            {isSinhala ? 'ළඟදීම බලාපොරොත්තු වන්න' : 'Coming Soon'}
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
            {isSinhala
              ? 'ශ්‍රී ලංකාවේ විශ්වවිද්‍යාල කෘෂිකර්ම පීඨ, විද්‍යාල සහ පුහුණු ආයතන නාමාවලිය ළඟදීම ලබාගත හැක.'
              : 'The comprehensive directory of agricultural faculties, colleges, and training institutes across Sri Lanka will be available shortly.'}
          </p>

          <div className="pt-4 flex justify-center">
            <AgroLoader
              message={isSinhala ? 'ආයතන තොරතුරු සකස් වෙමින් පවතී...' : 'Indexing agricultural educational institutions...'}
              subMessage={isSinhala ? 'කරුණාකර රැඳී සිටින්න' : 'Please check back soon'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
