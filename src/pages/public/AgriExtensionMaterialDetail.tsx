import { useTranslation } from 'react-i18next';
import PageHero from '../../components/public/PageHero';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';

export default function AgriExtensionMaterialDetail() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  return (
    <div className="w-full min-h-screen bg-gray-50/50 pb-16">
      <SEO
        title={isSinhala ? 'කෘෂි ව්‍යාප්ති ඉගෙනුම් ද්‍රව්‍ය විස්තර | Aswanna' : 'Extension Material Details | Aswanna'}
        description={isSinhala ? 'කෘෂි ව්‍යාප්ති ඉගෙනුම් ද්‍රව්‍ය විස්තර.' : 'Agricultural extension learning material details.'}
        canonical="/agri-extension-materials"
        noindex={true}
      />

      <PageHero
        backTo="/agri-extension-materials"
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
              ? 'මෙම ඉගෙනුම් ද්‍රව්‍යයට අදාළ වීඩියෝ සහ උපදෙස් පත්‍රිකා ළඟදීම ලබාගත හැක.'
              : 'Video media and extension guides for this package will be uploaded soon.'}
          </p>

          <div className="pt-4 flex justify-center">
            <AgroLoader
              message={isSinhala ? 'ඉගෙනුම් ද්‍රව්‍ය සකස් වෙමින් පවතී...' : 'Preparing digital package...'}
              subMessage={isSinhala ? 'කරුණාකර රැඳී සිටින්න' : 'Please check back shortly'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
