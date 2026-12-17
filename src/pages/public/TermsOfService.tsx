import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Scale, FileCheck2, AlertCircle, Mail, Phone, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';
import { useLocalizedPath } from '../../utils/language';

const TERMS_SECTIONS = [
  { id: 'acceptance', labelEn: '1. Acceptance of Terms', labelSi: '1. Acceptance of Terms' },
  { id: 'intellectual-property', labelEn: '2. Intellectual Property Rights', labelSi: '2. Intellectual Property Rights' },
  { id: 'advisory-disclaimer', labelEn: '3. Agricultural Advisory Disclaimer', labelSi: '3. Agricultural Advisory Disclaimer' },
  { id: 'marketplace-loans', labelEn: '4. Marketplace, Lands & Loans', labelSi: '4. Marketplace, Lands & Loans' },
  { id: 'user-conduct', labelEn: '5. User Conduct', labelSi: '5. User Conduct' },
  { id: 'advertisements', labelEn: '6. Third-Party Advertisements', labelSi: '6. Third-Party Advertisements' },
  { id: 'governing-law', labelEn: '7. Governing Law', labelSi: '7. Governing Law' },
  { id: 'contact', labelEn: '8. Questions & Contact', labelSi: '8. Questions & Contact' },
];

export default function TermsOfService() {
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const isSinhala = i18n.language === 'si';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#faf9f6] text-gray-800 flex flex-col font-roboto pb-20">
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
        gradientColor="#054a29"
      />

      {/* ── Main Content Container (Standard Site-Wide Width) ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 lg:py-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* ── Main Terms Document (8 / 9 Columns) ── */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
            {/* Intro Badge Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                  <Scale size={22} />
                </div>
                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                    {isSinhala ? 'නීතිමය ගිවිසුම' : 'Legal Agreement'}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Governed under the Intellectual Property Act No. 36 of 2003 of Sri Lanka
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50/70 px-3 py-1.5 rounded-xl border border-emerald-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Binding Terms
              </span>
            </div>

            {/* Terms Content Card */}
            <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8 text-sm sm:text-[15px] leading-relaxed text-gray-700">
              {/* Section 1: Acceptance */}
              <section id="acceptance" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>1. Acceptance of Terms</span>
                </h2>
                <p>
                  By accessing and using <strong>https://aswanna.lk</strong>, you agree to be bound by these Terms of Service, all applicable laws and regulations in Sri Lanka, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
                </p>
              </section>

              {/* Section 2: Use License & Intellectual Property */}
              <section id="intellectual-property" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">2. Intellectual Property Rights</h2>
                <p>
                  All materials, articles, research summaries, photographs, graphics, trademarks, logos, and digital tools published on Aswanna.lk are the exclusive intellectual property of <strong>Aswanna Ceylon Agro (PVT) LTD</strong> and are legally protected under the Intellectual Property Act No. 36 of 2003 of Sri Lanka.
                </p>
                <p>
                  Permission is granted to temporarily download or view one copy of the materials for personal, non-commercial transitory viewing only. You may not modify, republish, reproduce, duplicate, or sell any content without prior written official permission.
                </p>
              </section>

              {/* Section 3: Agricultural Advisory Disclaimer */}
              <section id="advisory-disclaimer" className="scroll-mt-28 space-y-3 p-5 sm:p-6 rounded-2xl bg-amber-50/60 border border-amber-200/80">
                <h2 className="text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>3. Agricultural Advisory &amp; Technical Information Disclaimer</span>
                </h2>
                <p className="text-amber-900">
                  The agricultural guides, pest management instructions, fertilizer dosage calculators, and crop advisory materials provided on Aswanna.lk are for educational and informational purposes only. While every reasonable effort is made to ensure precision based on Department of Agriculture research:
                </p>
                <ul className="list-disc list-inside space-y-2 pl-2 text-amber-900/90 text-xs sm:text-sm">
                  <li>Local agro-climatic conditions, soil chemistry, and weather variations may influence agronomic outcomes.</li>
                  <li>Users are advised to consult their local Agricultural Extension Officer (Agrarian Development Centre) for site-specific confirmation.</li>
                  <li>Aswanna Ceylon Agro (PVT) LTD shall not be held liable for any crop yield losses or damages resulting from external climatic or application variables.</li>
                </ul>
              </section>

              {/* Section 4: Marketplace & Financial Schemes Disclaimer */}
              <section id="marketplace-loans" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">4. Marketplace, Land Listings &amp; Bank Loan Schemes</h2>
                <p>
                  Aswanna serves as an information and directory bridge connecting farmers, sellers, nurseries, and prospective buyers:
                </p>
                <ul className="list-disc list-inside space-y-2 pl-2 text-gray-600">
                  <li><strong>Marketplace &amp; Nurseries:</strong> Verified sellers and nurseries are responsible for their plant quality, certifications, and delivery terms. Commercial agreements occur directly between buyers and registered sellers.</li>
                  <li><strong>Loan Facilities &amp; Grants:</strong> Loan eligibility, approval criteria, and interest rates are determined exclusively by the respective lending banks and government ministries. Aswanna does not act as a credit broker.</li>
                </ul>
              </section>

              {/* Section 5: User Conduct & Submissions */}
              <section id="user-conduct" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">5. User Conduct</h2>
                <p>
                  When submitting course applications, job postings, nursery listings, or contact requests, you agree to provide truthful, accurate, and current information. Transmitting unlawful, defamatory, misleading, or fraudulent information is strictly prohibited and may result in immediate suspension and legal reporting.
                </p>
              </section>

              {/* Section 6: Advertising & Third-Party Content */}
              <section id="advertisements" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">6. Third-Party Advertisements</h2>
                <p>
                  Aswanna may display commercial advertisements, including third-party advertising provided by Google AdSense and other advertising networks. Aswanna does not endorse or guarantee the products or services advertised by third parties. Your interactions with advertisers are solely between you and the advertiser.
                </p>
              </section>

              {/* Section 7: Governing Law */}
              <section id="governing-law" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">7. Governing Law &amp; Jurisdiction</h2>
                <p>
                  These terms and conditions are governed by and construed in accordance with the laws of the Democratic Socialist Republic of Sri Lanka, and you irrevocably submit to the exclusive jurisdiction of the courts in Sri Lanka.
                </p>
              </section>

              {/* Section 8: Contact */}
              <section id="contact" className="scroll-mt-28 space-y-3 border-t border-gray-100 pt-6">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">8. Questions &amp; Contact</h2>
                <p>If you have any questions about these Terms of Service, please reach out to us:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200">
                    <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="truncate">aswanna.agri@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200">
                    <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>+94 70 530 0999</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="truncate">Ganemulla, Sri Lanka</span>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ── Sticky Sidebar (4 / 3 Columns) ── */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-28">
            {/* Quick Navigation */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {isSinhala ? 'මෙම පිටුවේ අන්තර්ගතය' : 'On This Page'}
              </p>
              <nav aria-label="Terms of service sections" className="flex flex-col gap-1">
                {TERMS_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="text-xs sm:text-sm text-gray-600 hover:text-emerald-800 hover:bg-emerald-50/70 px-3 py-2 rounded-xl transition-colors font-medium"
                  >
                    {isSinhala ? sec.labelSi : sec.labelEn}
                  </a>
                ))}
              </nav>
            </div>

            {/* Related Legal & Support Card */}
            <div className="bg-gradient-to-br from-[#054a29] to-emerald-900 text-white rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">
                    {isSinhala ? 'නීතිමය හා සහාය' : 'Legal & Support'}
                  </h3>
                  <p className="text-[11px] text-emerald-100/90">Aswanna Ceylon Agro</p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  to={l('/privacy-policy')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
                >
                  <span>{isSinhala ? 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය' : 'Privacy Policy'}</span>
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  to={l('/faq')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
                >
                  <span>{isSinhala ? 'නිතර අසන පැන (FAQ)' : 'Frequently Asked Questions'}</span>
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  to={l('/contact')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-colors"
                >
                  <span>{isSinhala ? 'අප අමතන්න' : 'Contact Us'}</span>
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
