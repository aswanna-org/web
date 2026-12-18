import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/public/Home';
import LanguageRouteWrapper from './components/public/LanguageRouteWrapper';
import LegacyRedirect from './components/public/LegacyRedirect';
import { CartProvider } from './context/CartContext';
import { LoadingProvider } from './context/LoadingContext';
import { FontSizeProvider } from './context/FontSizeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import { ProtectedRoute } from './admin/components/ProtectedRoute';
import UserProtectedRoute from './components/common/UserProtectedRoute';
import CartModal from './components/public/CartModal';
import LoginModal from './components/public/LoginModal';
import RegisterModal from './components/public/RegisterModal';
import ScrollToTop from './components/common/ScrollToTop';
import GAPageTracker from './components/common/GAPageTracker';
import AgroLoader from './components/common/AgroLoader';

// Lazy-loaded Public Pages
const About = lazy(() => import('./pages/public/About'));
const Contact = lazy(() => import('./pages/public/Contact'));
const Careers = lazy(() => import('./pages/public/Careers'));
const JobDetail = lazy(() => import('./pages/public/JobDetail'));
const CareerDispatcher = lazy(() => import('./pages/public/CareerDispatcher'));
const News = lazy(() => import('./pages/public/News'));
const NewsDetail = lazy(() => import('./pages/public/NewsDetail'));
const Blog = lazy(() => import('./pages/public/Blog'));
const BlogDetail = lazy(() => import('./pages/public/BlogDetail'));
const Education = lazy(() => import('./pages/public/Education'));
const EducationDetail = lazy(() => import('./pages/public/EducationDetail'));
const ShortCourses = lazy(() => import('./pages/public/ShortCourses'));
const ShortCourseDetail = lazy(() => import('./pages/public/ShortCourseDetail'));
const ResearchPapers = lazy(() => import('./pages/public/ResearchPapers'));
const ResearchPaperDetail = lazy(() => import('./pages/public/ResearchPaperDetail'));
const PublicationsManuals = lazy(() => import('./pages/public/PublicationsManuals'));
const PublicationDetail = lazy(() => import('./pages/public/PublicationDetail'));
const AgriExtensionMaterials = lazy(() => import('./pages/public/AgriExtensionMaterials'));
const AgriExtensionMaterialDetail = lazy(() => import('./pages/public/AgriExtensionMaterialDetail'));
const AgriculturalEducationalInstitutes = lazy(() => import('./pages/public/AgriculturalEducationalInstitutes'));
const AgriculturalEducationalInstituteDetail = lazy(() => import('./pages/public/AgriculturalEducationalInstituteDetail'));
const Gallery = lazy(() => import('./pages/public/Gallery'));
const AgroCategories = lazy(() => import('./pages/public/AgroCategories'));
const AgroMainCategoryDetail = lazy(() => import('./pages/public/AgroMainCategoryDetail'));
const AgroCategoryDetail = lazy(() => import('./pages/public/AgroCategoryDetail'));
const AgroProductDetail = lazy(() => import('./pages/public/AgroProductDetail'));
const Marketplace = lazy(() => import('./pages/public/Marketplace'));
const MarketplaceDetail = lazy(() => import('./pages/public/MarketplaceDetail'));
const PlantFinder = lazy(() => import('./pages/public/PlantFinder'));
const AgroLands = lazy(() => import('./pages/public/AgroLands'));
const AgroLandDetail = lazy(() => import('./pages/public/AgroLandDetail'));
const GovijanaSewa = lazy(() => import('./pages/public/GovijanaSewa'));
const GovijanaSewaDetail = lazy(() => import('./pages/public/GovijanaSewaDetail'));
const AgriInfoHub = lazy(() => import('./pages/public/AgriInfoHub'));
const GovernmentInstitutions = lazy(() => import('./pages/public/GovernmentInstitutions'));
const PrivateInstitutions = lazy(() => import('./pages/public/PrivateInstitutions'));
const InternationalInstitutions = lazy(() => import('./pages/public/InternationalInstitutions'));
const InstitutionDetail = lazy(() => import('./pages/public/InstitutionDetail'));
const SocialPlatformDetail = lazy(() => import('./pages/public/SocialPlatformDetail'));
const NurseryDetail = lazy(() => import('./pages/public/NurseryDetail'));
const MushroomFinder = lazy(() => import('./pages/public/MushroomFinder'));
const MushroomDetail = lazy(() => import('./pages/public/MushroomDetail'));
const Loans = lazy(() => import('./pages/public/Loans'));
const LoanBranchSubCategories = lazy(() => import('./pages/public/LoanBranchSubCategories'));
const LoanSubCategoryInstitutions = lazy(() => import('./pages/public/LoanSubCategoryInstitutions'));
const LoanInstitutionDetail = lazy(() => import('./pages/public/LoanInstitutionDetail'));
const LoanDetail = lazy(() => import('./pages/public/LoanDetail'));
const AgriTrainingOpportunities = lazy(() => import('./pages/public/AgriTrainingOpportunities'));
const AgriTrainingOpportunityDetail = lazy(() => import('./pages/public/AgriTrainingOpportunityDetail'));
const AgriNotices = lazy(() => import('./pages/public/AgriNotices'));
const AgriNoticeDetail = lazy(() => import('./pages/public/AgriNoticeDetail'));
const PrivacyPolicy = lazy(() => import('./pages/public/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/public/TermsOfService'));
const FAQ = lazy(() => import('./pages/public/FAQ'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

// Lazy-loaded Admin CMS
const AdminLayout = lazy(() => import('./admin/layouts/AdminLayout'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const CategoryManagement = lazy(() => import('./admin/pages/CategoryManagement'));
const ItemManagement = lazy(() => import('./admin/pages/ItemManagement'));
const NewsManagement = lazy(() => import('./admin/pages/NewsManagement'));
const BlogManagement = lazy(() => import('./admin/pages/BlogManagement'));
const CareerManagement = lazy(() => import('./admin/pages/CareerManagement'));
const GalleryManagement = lazy(() => import('./admin/pages/GalleryManagement'));
const ProductManagement = lazy(() => import('./admin/pages/ProductManagement'));
const PlantManagement = lazy(() => import('./admin/pages/PlantManagement'));
const AgriLandManagement = lazy(() => import('./admin/pages/AgriLandManagement'));
const AscManagement = lazy(() => import('./admin/pages/AscManagement'));
const OrderManagement = lazy(() => import('./admin/pages/OrderManagement'));
const CourseManagement = lazy(() => import('./admin/pages/CourseManagement'));
const ShortCourseManagement = lazy(() => import('./admin/pages/ShortCourseManagement'));
const AgriPublicationAndHandbookManagement = lazy(() => import('./admin/pages/AgriPublicationAndHandbookManagement'));
const UserManagement = lazy(() => import('./admin/pages/UserManagement'));
const ContactManagement = lazy(() => import('./admin/pages/ContactManagement'));
const InstitutionManagement = lazy(() => import('./admin/pages/InstitutionManagement'));
const Analytics = lazy(() => import('./admin/pages/Analytics'));
const GA4TrafficDashboard = lazy(() => import('./admin/pages/GA4TrafficDashboard'));
const Login = lazy(() => import('./admin/pages/Login'));
const MarketplaceController = lazy(() => import('./admin/pages/MarketplaceController'));
const ImportantEventManagement = lazy(() => import('./admin/pages/ImportantEventManagement'));
const SocialLinkManagement = lazy(() => import('./admin/pages/SocialLinkManagement'));
const NurseryManagement = lazy(() => import('./admin/pages/NurseryManagement'));
const MushroomManagement = lazy(() => import('./admin/pages/MushroomManagement'));
const LoanManagement = lazy(() => import('./admin/pages/LoanManagement'));
const AgriOpportunityManagement = lazy(() => import('./admin/pages/AgriOpportunityManagement'));
const AgriNoticeManagement = lazy(() => import('./admin/pages/AgriNoticeManagement'));
const SeasonalEffectManagement = lazy(() => import('./admin/pages/SeasonalEffectManagement'));

// Lazy-loaded User Dashboard
const UserDashboardLayout = lazy(() => import('./user/layouts/UserDashboardLayout'));
const UserDashboardOverview = lazy(() => import('./user/pages/UserDashboardOverview'));
const UserNurseryManagement = lazy(() => import('./user/pages/UserNurseryManagement'));
const UserMushroomManagement = lazy(() => import('./user/pages/UserMushroomManagement'));
const UserLandManagement = lazy(() => import('./user/pages/UserLandManagement'));
const UserJobManagement = lazy(() => import('./user/pages/UserJobManagement'));
const UserTrainingOpportunities = lazy(() => import('./user/pages/UserTrainingOpportunities'));
const UserTrainingApplications = lazy(() => import('./user/pages/UserTrainingApplications'));

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <AgroLoader />
    </div>
  );
}

function App() {
  return (
    <FontSizeProvider>
      <LoadingProvider>
        <CartProvider>
          <AuthModalProvider>
            <AuthProvider>
              <BrowserRouter>
                <LanguageProvider>
                  <ScrollToTop />
                  <GAPageTracker />
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* Root / is handled by LegacyRedirect to respect user preferred language */}
                      <Route path="/" element={<LegacyRedirect />} />

                      {/* Multilingual Public Routes (:lang = 'en' | 'si') */}
                      <Route path="/:lang" element={<LanguageRouteWrapper />}>
                        <Route index element={<Home />} />
                        <Route path="about" element={<About />} />
                        <Route path="pages/team" element={<About />} />
                        <Route path="team" element={<About />} />
                        <Route path="careers" element={<Careers />} />
                        <Route path="careers/category/:categorySlug" element={<Careers />} />
                        <Route path="careers/categories/:categorySlug" element={<Careers />} />
                        <Route path="careers/jobs/:categorySlug/:slug" element={<JobDetail />} />
                        <Route path="careers/jobs/:id" element={<JobDetail />} />
                        <Route path="careers/jobs/slug/:slug" element={<JobDetail />} />
                        <Route path="careers/:slug" element={<CareerDispatcher />} />
                        <Route path="pages/faq" element={<FAQ />} />
                        <Route path="faq" element={<FAQ />} />
                        <Route path="pages/contact" element={<Contact />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="projects" element={<About />} />
                        <Route path="privacy-policy" element={<PrivacyPolicy />} />
                        <Route path="privacy" element={<PrivacyPolicy />} />
                        <Route path="terms-of-service" element={<TermsOfService />} />
                        <Route path="terms-and-conditions" element={<TermsOfService />} />
                        <Route path="terms" element={<TermsOfService />} />
                        <Route path="news" element={<News />} />
                        <Route path="news/:slug" element={<NewsDetail />} />
                        <Route path="blog" element={<Blog />} />
                        <Route path="blogs" element={<Blog />} />
                        <Route path="blog/:slug" element={<BlogDetail />} />
                        <Route path="blogs/:slug" element={<BlogDetail />} />
                        <Route path="education" element={<Education />} />
                        <Route path="education/category/:slug" element={<Education />} />
                        <Route path="education/type/:slug" element={<Education />} />
                        <Route path="education/:slug" element={<EducationDetail />} />
                        <Route path="short-courses" element={<ShortCourses />} />
                        <Route path="short-courses-workshops" element={<ShortCourses />} />
                        <Route path="short-courses/:slug" element={<ShortCourseDetail />} />
                        <Route path="short-courses-workshops/:slug" element={<ShortCourseDetail />} />
                        <Route path="agri-training-opportunities" element={<AgriTrainingOpportunities />} />
                        <Route path="agri-training-opportunities/:slug" element={<AgriTrainingOpportunityDetail />} />
                        <Route path="training-opportunities" element={<AgriTrainingOpportunities />} />
                        <Route path="training-opportunities/:slug" element={<AgriTrainingOpportunityDetail />} />
                        <Route path="research-papers" element={<ResearchPapers />} />
                        <Route path="research-papers/:slug" element={<ResearchPaperDetail />} />
                        <Route path="publications-manuals" element={<PublicationsManuals />} />
                        <Route path="publications-manuals/:slug" element={<PublicationDetail />} />
                        <Route path="publications-handbooks" element={<PublicationsManuals />} />
                        <Route path="publications-handbooks/:slug" element={<PublicationDetail />} />
                        <Route path="publications" element={<PublicationsManuals />} />
                        <Route path="publications/:slug" element={<PublicationDetail />} />
                        <Route path="agri-extension-materials" element={<AgriExtensionMaterials />} />
                        <Route path="agri-extension-learning-materials" element={<AgriExtensionMaterials />} />
                        <Route path="agri-extension-materials/:slug" element={<AgriExtensionMaterialDetail />} />
                        <Route path="agri-extension-learning-materials/:slug" element={<AgriExtensionMaterialDetail />} />
                        <Route path="agricultural-educational-institutes" element={<AgriculturalEducationalInstitutes />} />
                        <Route path="agricultural-educational-institutes/:slug" element={<AgriculturalEducationalInstituteDetail />} />
                        <Route path="gallery" element={<Gallery />} />
                        <Route path="gallery/:slug" element={<Gallery />} />
                        <Route path="govijana-sewa" element={<GovijanaSewa />} />
                        <Route path="govijana-sewa/:id" element={<GovijanaSewaDetail />} />
                        <Route path="agro" element={<AgroCategories />} />
                        <Route path="agro/:mainSlug" element={<AgroMainCategoryDetail />} />
                        <Route path="agro/:mainSlug/:subSlug" element={<AgroCategoryDetail />} />
                        <Route path="agro/:mainSlug/:subSlug/:productId" element={<AgroProductDetail />} />
                        <Route path="marketplace" element={<Marketplace />} />
                        <Route path="marketplace/category/:categorySlug" element={<Marketplace />} />
                        <Route path="marketplace/categories/:categorySlug" element={<Marketplace />} />
                        <Route path="marketplace/items/:categorySlug/:slug" element={<MarketplaceDetail />} />
                        <Route path="marketplace/items/:slug" element={<MarketplaceDetail />} />
                        <Route path="marketplace/item/:id" element={<MarketplaceDetail />} />
                        <Route path="plant-finder" element={<PlantFinder />} />
                        <Route path="plant-finder/nursery/:slug" element={<NurseryDetail />} />
                        <Route path="plant-nurseries/:slug" element={<NurseryDetail />} />
                        <Route path="mushrooms" element={<MushroomFinder />} />
                        <Route path="mushrooms/:slug" element={<MushroomDetail />} />
                        <Route path="mushroom-suppliers" element={<MushroomFinder />} />
                        <Route path="mushroom-suppliers/:slug" element={<MushroomDetail />} />
                        <Route path="agro-lands" element={<AgroLands />} />
                        <Route path="agro-lands/:slug" element={<AgroLandDetail />} />
                        <Route path="agro-lands/id/:id" element={<AgroLandDetail />} />
                        <Route path="agri-lands" element={<AgroLands />} />
                        <Route path="agri-lands/:slug" element={<AgroLandDetail />} />
                        <Route path="agri-lands/id/:id" element={<AgroLandDetail />} />
                        <Route path="agri-info-hub" element={<AgriInfoHub />} />
                        <Route path="agri-info-hub/government-institutions" element={<GovernmentInstitutions />} />
                        <Route path="agri-info-hub/private-institutions" element={<PrivateInstitutions />} />
                        <Route path="agri-info-hub/international-institutions" element={<InternationalInstitutions />} />
                        <Route path="agri-info-hub/institutions/:slug" element={<InstitutionDetail />} />
                        <Route path="institutions/:slug" element={<InstitutionDetail />} />
                        <Route path="government-institutions" element={<GovernmentInstitutions />} />
                        <Route path="private-institutions" element={<PrivateInstitutions />} />
                        <Route path="international-institutions" element={<InternationalInstitutions />} />
                        <Route path="social/:platformSlug" element={<SocialPlatformDetail />} />
                        <Route path="social-connect/:platformSlug" element={<SocialPlatformDetail />} />
                        <Route path="community/:platformSlug" element={<SocialPlatformDetail />} />

                        {/* Public Agricultural Loans Routes */}
                        <Route path="loans" element={<Loans />} />
                        <Route path="loans/branch/:branchSlug" element={<LoanBranchSubCategories />} />
                        <Route path="loans/branch/:branchSlug/:subCategorySlug" element={<LoanSubCategoryInstitutions />} />
                        <Route path="loans/category/:subCategorySlug" element={<LoanSubCategoryInstitutions />} />
                        <Route path="loans/institution/:institutionSlug" element={<LoanInstitutionDetail />} />
                        <Route path="loans/institution/:institutionSlug/:slug" element={<LoanDetail />} />
                        <Route path="loans/:institutionSlug/:slug" element={<LoanDetail />} />
                        <Route path="loans/:slug" element={<LoanDetail />} />

                        {/* Public Agricultural Notices & Tenders Routes */}
                        <Route path="agri-notices" element={<AgriNotices />} />
                        <Route path="agri-notices/:slug" element={<AgriNoticeDetail />} />
                        <Route path="notices" element={<AgriNotices />} />
                        <Route path="notices/:slug" element={<AgriNoticeDetail />} />

                        <Route path="*" element={<NotFound />} />
                      </Route>

                      {/* User Dashboard Routes (Nurseries, Mushrooms, Land, Jobs) */}
                      <Route
                        path="/dashboard"
                        element={
                          <UserProtectedRoute>
                            <UserDashboardLayout />
                          </UserProtectedRoute>
                        }
                      >
                        <Route index element={<UserDashboardOverview />} />
                        <Route path="overview" element={<UserDashboardOverview />} />
                        <Route path="nurseries" element={<UserNurseryManagement />} />
                        <Route path="mushrooms" element={<UserMushroomManagement />} />
                        <Route path="lands" element={<UserLandManagement />} />
                        <Route path="jobs" element={<UserJobManagement />} />
                        <Route path="training-opportunities" element={<UserTrainingOpportunities />} />
                        <Route path="training-applications" element={<UserTrainingApplications />} />
                      </Route>

                      {/* Admin Routes */}
                      <Route path="/admin/login" element={<Login />} />
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute>
                            <AdminLayout />
                          </ProtectedRoute>
                        }
                      >
                        <Route index element={<Dashboard />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="ga4-traffic" element={<GA4TrafficDashboard />} />
                        <Route path="categories" element={<CategoryManagement />} />
                        <Route path="items" element={<ItemManagement />} />
                        <Route path="institutions" element={<InstitutionManagement />} />
                        <Route path="news" element={<NewsManagement />} />
                        <Route path="blogs" element={<BlogManagement />} />
                        <Route path="careers" element={<CareerManagement />} />
                        <Route path="gallery" element={<GalleryManagement />} />
                        <Route path="products" element={<ProductManagement />} />
                        <Route path="plants" element={<PlantManagement />} />
                        <Route path="agrolands" element={<AgriLandManagement />} />
                        <Route path="agri-lands" element={<AgriLandManagement />} />
                        <Route path="agrilands" element={<AgriLandManagement />} />
                        <Route path="asc" element={<AscManagement />} />
                        <Route path="orders" element={<OrderManagement />} />
                        <Route path="marketplace" element={<MarketplaceController />} />
                        <Route path="marketplace-controller" element={<MarketplaceController />} />
                        <Route path="courses" element={<CourseManagement />} />
                        <Route path="short-courses" element={<ShortCourseManagement />} />
                        <Route path="shortcourses" element={<ShortCourseManagement />} />
                        <Route path="publications-handbooks" element={<AgriPublicationAndHandbookManagement />} />
                        <Route path="agri-publications-handbooks" element={<AgriPublicationAndHandbookManagement />} />
                        <Route path="publications" element={<AgriPublicationAndHandbookManagement />} />
                        <Route path="users" element={<UserManagement />} />
                        <Route path="contacts" element={<ContactManagement />} />
                        <Route path="important-events" element={<ImportantEventManagement />} />
                        <Route path="social-links" element={<SocialLinkManagement />} />
                        <Route path="nurseries" element={<NurseryManagement />} />
                        <Route path="nursery-management" element={<NurseryManagement />} />
                        <Route path="mushrooms" element={<MushroomManagement />} />
                        <Route path="mushroom-management" element={<MushroomManagement />} />
                        <Route path="mushroom-suppliers" element={<MushroomManagement />} />
                        <Route path="loans" element={<LoanManagement />} />
                        <Route path="loan-management" element={<LoanManagement />} />
                        <Route path="agri-training-opportunities" element={<AgriOpportunityManagement />} />
                        <Route path="agri-opportunities" element={<AgriOpportunityManagement />} />
                        <Route path="agri-notices" element={<AgriNoticeManagement />} />
                        <Route path="notices" element={<AgriNoticeManagement />} />
                        <Route path="seasonal-effects" element={<SeasonalEffectManagement />} />
                      </Route>

                      {/* 
                        Dynamic Unprefixed Catch-all:
                        All unprefixed legacy routes (e.g. /about, /marketplace, /agricultural-educational-institutes)
                        are seamlessly and dynamically redirected to the user's active language prefix 
                        (e.g. /en/... or /si/...) by LegacyRedirect via LanguageProvider.
                      */}
                      <Route path="*" element={<LegacyRedirect />} />
                    </Routes>
                  </Suspense>
                  <CartModal />
                  <LoginModal />
                  <RegisterModal />
                </LanguageProvider>
              </BrowserRouter>
            </AuthProvider>
          </AuthModalProvider>
        </CartProvider>
      </LoadingProvider>
    </FontSizeProvider>
  );
}

export default App;
