import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Scale, FileCheck2, AlertCircle, ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';

export default function TermsOfService() {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#fafbfc] text-gray-800 flex flex-col font-roboto">
      <SEO
        title={isSinhala ? 'සේවා කොන්දේසි හා නියමයන් | Terms of Service - Aswanna' : 'Terms of Service | Aswanna Ceylon Agro'}
        description={isSinhala
          ? 'අස්වැන්න (Aswanna.lk) ඩිජිටල් වේදිකාව භාවිතා කිරීමේදී අදාළ වන නීතිමය කොන්දේසි හා නියමයන්.'
          : 'Terms of Service and conditions for using Aswanna.lk digital agriculture platform.'}
        canonical="/terms-of-service"
      />

      {/* ── Page Hero ── */}
      <PageHero
        title={isSinhala ? 'සේවා කොන්දේසි හා නියමයන්' : 'Terms of Service'}
        subtitle={isSinhala ? 'භාවිත නීති හා නියමයන් | TERMS OF USE' : 'TERMS OF USE & GUIDELINES'}
        description={isSinhala
          ? 'අස්වැන්න (Aswanna.lk) ඩිජිටල් වේදිකාව භාවිතා කිරීමේදී අදාළ වන නීතිමය කොන්දේසි, බුද්ධිමය දේපළ අයිතීන් හා වගකීම් ප්‍රකාශනය'
          : 'These Terms of Service govern your access to and use of the Aswanna.lk website, services, agricultural directories, marketplace, and educational resources.'}
        image="/images/hero/aswanna.lk-hero-image-02.jpg"
        gradientColor="#054a29"
        icon={Scale}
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

          {/* Intro Badge Card */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                <Scale size={22} />
              </div>
              <div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                  Legal Agreement
                </span>
                <p className="text-xs text-gray-500 mt-0.5">
                  Governed under the Intellectual Property Act No. 36 of 2003 of Sri Lanka
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50/70 px-3 py-1.5 rounded-xl border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Binding Terms
            </span>
          </div>

          {/* Terms Content Card */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8 text-xs sm:text-sm leading-relaxed text-gray-700">
          
          {/* Section 1: Acceptance */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600" />
              <span>1. Acceptance of Terms</span>
            </h2>
            <p>
              By accessing and using <strong>https://aswanna.lk</strong>, you agree to be bound by these Terms of Service, all applicable laws and regulations in Sri Lanka, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
            </p>
          </section>

          {/* Section 2: Use License & Intellectual Property */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">2. Intellectual Property Rights</h2>
            <p>
              All materials, articles, research summaries, photographs, graphics, trademarks, logos, and digital tools published on Aswanna.lk are the exclusive intellectual property of <strong>Aswanna Ceylon Agro (PVT) LTD</strong> and are legally protected under the Intellectual Property Act No. 36 of 2003 of Sri Lanka.
            </p>
            <p>
              Permission is granted to temporarily download or view one copy of the materials for personal, non-commercial transitory viewing only. You may not modify, republish, reproduce, duplicate, or sell any content without prior written official permission.
            </p>
          </section>

          {/* Section 3: Agricultural Advisory Disclaimer */}
          <section className="space-y-3 p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80">
            <h2 className="text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-700" />
              <span>3. Agricultural Advisory & Technical Information Disclaimer</span>
            </h2>
            <p className="text-amber-900">
              The agricultural guides, pest management instructions, fertilizer dosage calculators, and crop advisory materials provided on Aswanna.lk are for educational and informational purposes only. While every reasonable effort is made to ensure precision based on Department of Agriculture research:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-amber-900/90 text-xs sm:text-sm">
              <li>Local agro-climatic conditions, soil chemistry, and weather variations may influence agronomic outcomes.</li>
              <li>Users are advised to consult their local Agricultural Extension Officer (Agrarian Development Centre) for site-specific confirmation.</li>
              <li>Aswanna Ceylon Agro (PVT) LTD shall not be held liable for any crop yield losses or damages resulting from external climatic or application variables.</li>
            </ul>
          </section>

          {/* Section 4: Marketplace & Financial Schemes Disclaimer */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">4. Marketplace, Land Listings & Bank Loan Schemes</h2>
            <p>
              Aswanna serves as an information and directory bridge connecting farmers, sellers, nurseries, and prospective buyers:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-gray-600">
              <li><strong>Marketplace & Nurseries:</strong> Verified sellers and nurseries are responsible for their plant quality, certifications, and delivery terms. Commercial agreements occur directly between buyers and registered sellers.</li>
              <li><strong>Loan Facilities & Grants:</strong> Loan eligibility, approval criteria, and interest rates are determined exclusively by the respective lending banks and government ministries. Aswanna does not act as a credit broker.</li>
            </ul>
          </section>

          {/* Section 5: User Conduct & Submissions */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">5. User Conduct</h2>
            <p>
              When submitting course applications, job postings, nursery listings, or contact requests, you agree to provide truthful, accurate, and current information. Transmitting unlawful, defamatory, misleading, or fraudulent information is strictly prohibited and may result in immediate suspension and legal reporting.
            </p>
          </section>

          {/* Section 6: Advertising & Third-Party Content */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">6. Third-Party Advertisements</h2>
            <p>
              Aswanna may display commercial advertisements, including third-party advertising provided by Google AdSense and other advertising networks. Aswanna does not endorse or guarantee the products or services advertised by third parties. Your interactions with advertisers are solely between you and the advertiser.
            </p>
          </section>

          {/* Section 7: Governing Law */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">7. Governing Law & Jurisdiction</h2>
            <p>
              These terms and conditions are governed by and construed in accordance with the laws of the Democratic Socialist Republic of Sri Lanka, and you irrevocably submit to the exclusive jurisdiction of the courts in Sri Lanka.
            </p>
          </section>

          {/* Section 8: Contact */}
          <section className="space-y-3 border-t border-gray-100 pt-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">8. Questions & Contact</h2>
            <p>If you have any questions about these Terms of Service, please reach out to us:</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate">aswanna.agri@gmail.com</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>+94 70 530 0999</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="truncate">Ganemulla, Sri Lanka</span>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  </div>
  );
}
