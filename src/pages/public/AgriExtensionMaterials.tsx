import { useTranslation } from 'react-i18next';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';

export default function AgriExtensionMaterials() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  return (
    <div className="w-full min-h-screen bg-gray-50/50 pb-16">
      <SEO
        title={isSinhala ? 'කෘෂි ව්‍යාප්ති ඉගෙනුම් ද්‍රව්‍ය | Aswanna' : 'Agri Extension Materials | Aswanna'}
        description={isSinhala ? 'ගොවීන්, ව්‍යවසායකයින් සහ ශිෂ්‍යයින් සඳහා උපදෙස්, වීඩියෝ හා ඩිජිටල් ඉගෙනුම් මෙවලම්.' : 'Farmer guidance kits, video tutorials, digital infographics, posters, and field guides.'}
        canonical="/agri-extension-materials"
        noindex={true}
      />

      <PageHero
        backTo="/education"
        title={isSinhala ? 'කෘෂි ව්‍යාප්ති ඉගෙනුම් ද්‍රව්‍ය' : 'AGRI EXTENSION & LEARNING MATERIALS'}
        gradientColor="#0f766e"
      />

      <div className="container mx-auto px-4 lg:px-12 py-10">

        {/* Coming Soon & AgroLoader Container - Direct without background card */}
        <div className="py-12 sm:py-16 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            {isSinhala ? 'ළඟදීම බලාපොරොත්තු වන්න' : 'Coming Soon'}
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
            {isSinhala
              ? 'වීඩියෝ පාඩම් මාලා, ව්‍යාප්ති පෝස්ටර් සහ ඩිජිටල් ඉගෙනුම් කට්ටල ළඟදීම මුදා හැරේ.'
              : 'Video tutorials, extension infographics, and field learning kits will be published soon.'}
          </p>

          <div className="pt-4 flex justify-center">
            <AgroLoader
              message={isSinhala ? 'ඉගෙනුම් ද්‍රව්‍ය සකස් වෙමින් පවතී...' : 'Preparing digital extension learning packages...'}
              subMessage={isSinhala ? 'කරුණාකර රැඳී සිටින්න' : 'Please check back shortly'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
