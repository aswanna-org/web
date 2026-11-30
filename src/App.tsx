import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Careers from './pages/public/Careers';
import JobDetail from './pages/public/JobDetail';
import CareerDispatcher from './pages/public/CareerDispatcher';
import News from './pages/public/News';
import NewsDetail from './pages/public/NewsDetail';
import Blog from './pages/public/Blog';
import BlogDetail from './pages/public/BlogDetail';
import Education from './pages/public/Education';
import EducationDetail from './pages/public/EducationDetail';
import ShortCourses from './pages/public/ShortCourses';
import ShortCourseDetail from './pages/public/ShortCourseDetail';
import ResearchPapers from './pages/public/ResearchPapers';
import ResearchPaperDetail from './pages/public/ResearchPaperDetail';
import PublicationsManuals from './pages/public/PublicationsManuals';
import PublicationDetail from './pages/public/PublicationDetail';
import AgriExtensionMaterials from './pages/public/AgriExtensionMaterials';
import AgriExtensionMaterialDetail from './pages/public/AgriExtensionMaterialDetail';
import AgriculturalEducationalInstitutes from './pages/public/AgriculturalEducationalInstitutes';
import AgriculturalEducationalInstituteDetail from './pages/public/AgriculturalEducationalInstituteDetail';
import Gallery from './pages/public/Gallery';
import AgroCategories from './pages/public/AgroCategories';
import AgroMainCategoryDetail from './pages/public/AgroMainCategoryDetail';
import AgroCategoryDetail from './pages/public/AgroCategoryDetail';
import AgroProductDetail from './pages/public/AgroProductDetail';
import Marketplace from './pages/public/Marketplace';
import MarketplaceDetail from './pages/public/MarketplaceDetail';
import PlantFinder from './pages/public/PlantFinder';
import AgroLands from './pages/public/AgroLands';
import AgroLandDetail from './pages/public/AgroLandDetail';
import { CartProvider } from './context/CartContext';
import { LoadingProvider } from './context/LoadingContext';
import { FontSizeProvider } from './context/FontSizeContext';
import CartModal from './components/public/CartModal';
import LoginModal from './components/public/LoginModal';
import RegisterModal from './components/public/RegisterModal';
import GovijanaSewa from './pages/public/GovijanaSewa';
import GovijanaSewaDetail from './pages/public/GovijanaSewaDetail';
import AgriInfoHub from './pages/public/AgriInfoHub';
import GovernmentInstitutions from './pages/public/GovernmentInstitutions';
import PrivateInstitutions from './pages/public/PrivateInstitutions';
import InternationalInstitutions from './pages/public/InternationalInstitutions';
import InstitutionDetail from './pages/public/InstitutionDetail';
import SocialPlatformDetail from './pages/public/SocialPlatformDetail';
import NurseryDetail from './pages/public/NurseryDetail';
import MushroomFinder from './pages/public/MushroomFinder';
import MushroomDetail from './pages/public/MushroomDetail';
import Loans from './pages/public/Loans';
import LoanBranchSubCategories from './pages/public/LoanBranchSubCategories';
import LoanSubCategoryInstitutions from './pages/public/LoanSubCategoryInstitutions';
import LoanInstitutionDetail from './pages/public/LoanInstitutionDetail';
import LoanDetail from './pages/public/LoanDetail';
import PrivacyPolicy from './pages/public/PrivacyPolicy';
import TermsOfService from './pages/public/TermsOfService';
import FAQ from './pages/public/FAQ';
import NotFound from './pages/public/NotFound';
import LanguageRouteWrapper from './components/public/LanguageRouteWrapper';
import LegacyRedirect from './components/public/LegacyRedirect';

// Admin imports
import AdminLayout from './admin/layouts/AdminLayout';
import Dashboard from './admin/pages/Dashboard';
import CategoryManagement from './admin/pages/CategoryManagement';
import ItemManagement from './admin/pages/ItemManagement';
import NewsManagement from './admin/pages/NewsManagement';
import BlogManagement from './admin/pages/BlogManagement';
import CareerManagement from './admin/pages/CareerManagement';
import GalleryManagement from './admin/pages/GalleryManagement';
import ProductManagement from './admin/pages/ProductManagement';
import PlantManagement from './admin/pages/PlantManagement';
import AgriLandManagement from './admin/pages/AgriLandManagement';
import AscManagement from './admin/pages/AscManagement';
import OrderManagement from './admin/pages/OrderManagement';
import CourseManagement from './admin/pages/CourseManagement';
import ShortCourseManagement from './admin/pages/ShortCourseManagement';
import AgriPublicationAndHandbookManagement from './admin/pages/AgriPublicationAndHandbookManagement';
import UserManagement from './admin/pages/UserManagement';
import ContactManagement from './admin/pages/ContactManagement';
import InstitutionManagement from './admin/pages/InstitutionManagement';
import Analytics from './admin/pages/Analytics';
import GA4TrafficDashboard from './admin/pages/GA4TrafficDashboard';
import Login from './admin/pages/Login';
import MarketplaceController from './admin/pages/MarketplaceController';
import ImportantEventManagement from './admin/pages/ImportantEventManagement';
import SocialLinkManagement from './admin/pages/SocialLinkManagement';
import NurseryManagement from './admin/pages/NurseryManagement';
import MushroomManagement from './admin/pages/MushroomManagement';
import LoanManagement from './admin/pages/LoanManagement';
import { ProtectedRoute } from './admin/components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

// User Dashboard imports
import UserProtectedRoute from './components/common/UserProtectedRoute';
import UserDashboardLayout from './user/layouts/UserDashboardLayout';
import UserDashboardOverview from './user/pages/UserDashboardOverview';
import UserNurseryManagement from './user/pages/UserNurseryManagement';
import UserMushroomManagement from './user/pages/UserMushroomManagement';
import UserLandManagement from './user/pages/UserLandManagement';
import UserJobManagement from './user/pages/UserJobManagement';

import ScrollToTop from './components/common/ScrollToTop';
import GAPageTracker from './components/common/GAPageTracker';

function App() {
  return (
    <FontSizeProvider>
      <LoadingProvider>
        <CartProvider>
          <AuthProvider>
            <BrowserRouter>
              <ScrollToTop />
              <GAPageTracker />
              <Routes>
                {/* Root redirect to English default */}
                <Route path="/" element={<Navigate to="/en" replace />} />

                {/* Multilingual Public Routes (:lang prefix = 'en' | 'si') */}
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
                  <Route path="blog/:slug" element={<BlogDetail />} />
                  <Route path="education" element={<Education />} />
                  <Route path="education/category/:slug" element={<Education />} />
                  <Route path="education/type/:slug" element={<Education />} />
                  <Route path="education/:slug" element={<EducationDetail />} />
                  <Route path="short-courses" element={<ShortCourses />} />
                  <Route path="short-courses-workshops" element={<ShortCourses />} />
                  <Route path="short-courses/:slug" element={<ShortCourseDetail />} />
                  <Route path="short-courses-workshops/:slug" element={<ShortCourseDetail />} />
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

                  <Route path="*" element={<NotFound />} />
                </Route>

                {/* Legacy Unprefixed Public Route Redirects */}
                <Route path="about" element={<Navigate to="/en/about" replace />} />
                <Route path="contact" element={<Navigate to="/en/contact" replace />} />
                <Route path="careers/*" element={<LegacyRedirect />} />
                <Route path="careers" element={<Navigate to="/en/careers" replace />} />
                <Route path="faq" element={<Navigate to="/en/faq" replace />} />
                <Route path="pages/*" element={<LegacyRedirect />} />
                <Route path="privacy-policy" element={<Navigate to="/en/privacy-policy" replace />} />
                <Route path="privacy" element={<Navigate to="/en/privacy-policy" replace />} />
                <Route path="terms-of-service" element={<Navigate to="/en/terms-of-service" replace />} />
                <Route path="terms-and-conditions" element={<Navigate to="/en/terms-of-service" replace />} />
                <Route path="terms" element={<Navigate to="/en/terms-of-service" replace />} />
                <Route path="news/*" element={<LegacyRedirect />} />
                <Route path="news" element={<Navigate to="/en/news" replace />} />
                <Route path="blog/*" element={<LegacyRedirect />} />
                <Route path="blog" element={<Navigate to="/en/blog" replace />} />
                <Route path="education/*" element={<LegacyRedirect />} />
                <Route path="education" element={<Navigate to="/en/education" replace />} />
                <Route path="short-courses/*" element={<LegacyRedirect />} />
                <Route path="short-courses" element={<Navigate to="/en/short-courses" replace />} />
                <Route path="short-courses-workshops/*" element={<LegacyRedirect />} />
                <Route path="short-courses-workshops" element={<Navigate to="/en/short-courses" replace />} />
                <Route path="research-papers/*" element={<LegacyRedirect />} />
                <Route path="research-papers" element={<Navigate to="/en/research-papers" replace />} />
                <Route path="publications-manuals/*" element={<LegacyRedirect />} />
                <Route path="publications-manuals" element={<Navigate to="/en/publications-manuals" replace />} />
                <Route path="publications-handbooks/*" element={<LegacyRedirect />} />
                <Route path="publications-handbooks" element={<Navigate to="/en/publications-manuals" replace />} />
                <Route path="publications/*" element={<LegacyRedirect />} />
                <Route path="publications" element={<Navigate to="/en/publications-manuals" replace />} />
                <Route path="agri-extension-materials/*" element={<LegacyRedirect />} />
                <Route path="agri-extension-materials" element={<Navigate to="/en/agri-extension-materials" replace />} />
                <Route path="agri-extension-learning-materials/*" element={<LegacyRedirect />} />
                <Route path="agri-extension-learning-materials" element={<Navigate to="/en/agri-extension-materials" replace />} />
                <Route path="agricultural-educational-institutes/*" element={<LegacyRedirect />} />
                <Route path="agricultural-educational-institutes" element={<Navigate to="/en/agricultural-educational-institutes" replace />} />
                <Route path="gallery/*" element={<LegacyRedirect />} />
                <Route path="gallery" element={<Navigate to="/en/gallery" replace />} />
                <Route path="govijana-sewa/*" element={<LegacyRedirect />} />
                <Route path="govijana-sewa" element={<Navigate to="/en/govijana-sewa" replace />} />
                <Route path="agro/*" element={<LegacyRedirect />} />
                <Route path="agro" element={<Navigate to="/en/agro" replace />} />
                <Route path="marketplace/*" element={<LegacyRedirect />} />
                <Route path="marketplace" element={<Navigate to="/en/marketplace" replace />} />
                <Route path="plant-finder/*" element={<LegacyRedirect />} />
                <Route path="plant-finder" element={<Navigate to="/en/plant-finder" replace />} />
                <Route path="plant-nurseries/*" element={<LegacyRedirect />} />
                <Route path="mushrooms/*" element={<LegacyRedirect />} />
                <Route path="mushrooms" element={<Navigate to="/en/mushrooms" replace />} />
                <Route path="mushroom-suppliers/*" element={<LegacyRedirect />} />
                <Route path="agro-lands/*" element={<LegacyRedirect />} />
                <Route path="agro-lands" element={<Navigate to="/en/agro-lands" replace />} />
                <Route path="agri-lands/*" element={<LegacyRedirect />} />
                <Route path="agri-lands" element={<Navigate to="/en/agro-lands" replace />} />
                <Route path="agri-info-hub/*" element={<LegacyRedirect />} />
                <Route path="agri-info-hub" element={<Navigate to="/en/agri-info-hub" replace />} />
                <Route path="government-institutions" element={<Navigate to="/en/government-institutions" replace />} />
                <Route path="private-institutions" element={<Navigate to="/en/private-institutions" replace />} />
                <Route path="international-institutions" element={<Navigate to="/en/international-institutions" replace />} />
                <Route path="institutions/*" element={<LegacyRedirect />} />
                <Route path="social/*" element={<LegacyRedirect />} />
                <Route path="social-connect/*" element={<LegacyRedirect />} />
                <Route path="community/*" element={<LegacyRedirect />} />
                <Route path="loans/*" element={<LegacyRedirect />} />
                <Route path="loans" element={<Navigate to="/en/loans" replace />} />

                {/* User Dashboard Routes (Strictly: Nurseries, Mushrooms, Land, Jobs) */}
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
                </Route>

                {/* Unprefixed catch-all redirects through LegacyRedirect */}
                <Route path="*" element={<LegacyRedirect />} />
              </Routes>
              <CartModal />
              <LoginModal />
              <RegisterModal />
            </BrowserRouter>
          </AuthProvider>
        </CartProvider>
      </LoadingProvider>
    </FontSizeProvider>
  );
}

export default App;
