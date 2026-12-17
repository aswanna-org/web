import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Lock, Cookie, FileText, Mail, Phone, MapPin, ArrowUpRight, Scale } from 'lucide-react';
import PageHero from '../../components/public/PageHero';
import SEO from '../../components/common/SEO';
import { useLocalizedPath } from '../../utils/language';

const POLICY_SECTIONS = [
  { id: 'overview', labelEn: '1. Overview & Commitment', labelSi: '1. Overview & Commitment' },
  { id: 'log-files', labelEn: '2. Log Files', labelSi: '2. Log Files' },
  { id: 'cookies', labelEn: '3. Cookies & Web Beacons', labelSi: '3. Cookies & Web Beacons' },
  { id: 'adsense', labelEn: '4. Google DART & AdSense', labelSi: '4. Google DART & AdSense' },
  { id: 'third-party', labelEn: '5. Third-Party Policies', labelSi: '5. Third-Party Policies' },
  { id: 'rights', labelEn: '6. CCPA & GDPR Rights', labelSi: '6. CCPA & GDPR Rights' },
  { id: 'children', labelEn: "7. Children's Information", labelSi: "7. Children's Information" },
  { id: 'contact', labelEn: '8. Contact Information', labelSi: '8. Contact Information' },
];

export default function PrivacyPolicy() {
  const { i18n } = useTranslation();
  const { l } = useLocalizedPath();
  const isSinhala = i18n.language === 'si';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#faf9f6] text-gray-800 flex flex-col font-roboto pb-20">
      <SEO
        title={isSinhala ? 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය | Privacy Policy - Aswanna' : 'Privacy Policy | Aswanna Ceylon Agro'}
        description={isSinhala
          ? 'අස්වැන්න (Aswanna.lk) වෙබ් අඩවිය භාවිතා කිරීමේදී ඔබගේ දත්ත සහ පෞද්ගලිකත්වය සුරක්ෂිතව පවත්වා ගැනීම පිළිබඳ නීතිමය ප්‍රකාශනය.'
          : 'Privacy Policy, cookie guidelines, and data protection standards for Aswanna.lk.'}
        canonical="/privacy-policy"
      />

      {/* ── Page Hero ── */}
      <PageHero
        title={isSinhala ? 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය' : 'Privacy Policy'}
        gradientColor="#054a29"
      />

      {/* ── Main Content Container (Standard Site-Wide Width) ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 lg:py-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* ── Main Policy Document (8 / 9 Columns) ── */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6 min-w-0">
            {/* Intro Badge Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                    {isSinhala ? 'නිල ප්‍රතිපත්තිය' : 'Official Policy'}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Last Updated: November 2026 &bull; Valid for all services on aswanna.lk
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50/70 px-3 py-1.5 rounded-xl border border-emerald-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Active &amp; Enforced
              </span>
            </div>

            {/* Policy Sections Card */}
            <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8 text-sm sm:text-[15px] leading-relaxed text-gray-700">
              {/* Section 1: Overview */}
              <section id="overview" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>1. Overview &amp; Commitment</span>
                </h2>
                <p>
                  At <strong>Aswanna Ceylon Agro (PVT) LTD</strong>, accessible from <strong>https://aswanna.lk</strong>, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Aswanna and how we use it.
                </p>
                <p>
                  If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us at <strong>aswanna.agri@gmail.com</strong>.
                </p>
              </section>

              {/* Section 2: Log Files */}
              <section id="log-files" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">2. Log Files</h2>
                <p>
                  Aswanna follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this as part of hosting services&apos; analytics. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site, tracking users&apos; movement on the website, and gathering demographic information.
                </p>
              </section>

              {/* Section 3: Cookies and Web Beacons */}
              <section id="cookies" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Cookie className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>3. Cookies and Web Beacons</span>
                </h2>
                <p>
                  Like any other website, Aswanna uses &apos;cookies&apos;. These cookies are used to store information including visitors&apos; preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users&apos; experience by customizing our web page content based on visitors&apos; browser type and/or other information.
                </p>
              </section>

              {/* Section 4: Google AdSense & DoubleClick DART Cookie */}
              <section id="adsense" className="scroll-mt-28 space-y-3 p-5 sm:p-6 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <h2 className="text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>4. Google DoubleClick DART Cookie &amp; Advertising Partners</span>
                </h2>
                <p className="text-emerald-900">
                  Google is one of a third-party vendor on our site. It also uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to <strong>www.aswanna.lk</strong> and other sites on the internet.
                </p>
                <p className="text-emerald-900 font-medium">
                  Visitors may choose to decline the use of DART cookies by visiting the Google ad and content network Privacy Policy at the following URL:
                </p>
                <p>
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:text-emerald-800 font-bold underline break-all"
                  >
                    https://policies.google.com/technologies/ads
                  </a>
                </p>
                <p className="text-xs sm:text-sm text-emerald-800/90">
                  Some of advertising partners on our site may use cookies and web beacons. Our advertising partners include Google AdSense. Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on Aswanna, which are sent directly to users&apos; browsers. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.
                </p>
                <p className="text-xs sm:text-sm text-emerald-800/90 font-semibold">
                  Note that Aswanna has no access to or control over these cookies that are used by third-party advertisers.
                </p>
              </section>

              {/* Section 5: Third-Party Privacy Policies */}
              <section id="third-party" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">5. Third-Party Privacy Policies</h2>
                <p>
                  Aswanna&apos;s Privacy Policy does not apply to other advertisers or websites. Thus, we are advising you to consult the respective Privacy Policies of these third-party ad servers for more detailed information. It may include their practices and instructions about how to opt-out of certain options.
                </p>
                <p>
                  You can choose to disable cookies through your individual browser options. To know more detailed information about cookie management with specific web browsers, it can be found at the browsers&apos; respective websites.
                </p>
              </section>

              {/* Section 6: CCPA & GDPR Privacy Rights */}
              <section id="rights" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">6. CCPA &amp; GDPR Data Protection Rights</h2>
                <p>We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:</p>
                <ul className="list-disc list-inside space-y-2 pl-2 text-gray-600">
                  <li><strong>The right to access:</strong> You have the right to request copies of your personal data.</li>
                  <li><strong>The right to rectification:</strong> You have the right to request that we correct any information you believe is inaccurate.</li>
                  <li><strong>The right to erasure:</strong> You have the right to request that we erase your personal data, under certain conditions.</li>
                  <li><strong>The right to restrict processing:</strong> You have the right to request that we restrict the processing of your personal data.</li>
                  <li><strong>The right to data portability:</strong> You have the right to request that we transfer the data that we have collected to another organization, or directly to you.</li>
                </ul>
              </section>

              {/* Section 7: Children's Information */}
              <section id="children" className="scroll-mt-28 space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">7. Children&apos;s Information</h2>
                <p>
                  Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity.
                </p>
                <p>
                  Aswanna does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you think that your child provided this kind of information on our website, we strongly encourage you to contact us immediately and we will do our best efforts to promptly remove such information from our records.
                </p>
              </section>

              {/* Section 8: Contact Information */}
              <section id="contact" className="scroll-mt-28 space-y-3 border-t border-gray-100 pt-6">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">8. Contact Information</h2>
                <p>If you have any questions or queries regarding this privacy statement, please contact us:</p>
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
              <nav aria-label="Privacy policy sections" className="flex flex-col gap-1">
                {POLICY_SECTIONS.map((sec) => (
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
                  <Scale size={18} />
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
                  to={l('/terms-of-service')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
                >
                  <span>{isSinhala ? 'සේවා කොන්දේසි හා නියමයන්' : 'Terms of Service'}</span>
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
