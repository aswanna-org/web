import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Layers,
  Leaf,
  Landmark,
  Building2,
  MapPin,
  Package,
  ShoppingCart,
  GraduationCap,
  Newspaper,
  BookOpen,
  Image as ImageIcon,
  Briefcase,
  Users,
  Mail,
  X,
  BookMarked,
  Store,
  Calendar,
  Share2,
  Trees,
  Sparkles,
  Coins,
  Megaphone
} from 'lucide-react';

interface NavGroup {
  title: string;
  items: {
    name: string;
    path: string;
    icon: any;
    badge?: string;
  }[];
}

const navGroups: NavGroup[] = [
  {
    title: 'MAIN',
    items: [
      { name: 'Dashboard Management', path: '/admin', icon: LayoutDashboard },
      { name: 'Analytics Management', path: '/admin/analytics', icon: BarChart3 }
    ]
  },
  {
    title: 'AGRO & SERVICES',
    items: [
      { name: 'Category Management', path: '/admin/categories', icon: Layers },
      { name: 'Item Management', path: '/admin/items', icon: Leaf },
      { name: 'Institution Management', path: '/admin/institutions', icon: Landmark },
      { name: 'Govijana Sewa Management', path: '/admin/asc', icon: Building2 },
      { name: 'Nursery Management', path: '/admin/nurseries', icon: Trees },
      { name: 'Mushroom Management', path: '/admin/mushrooms', icon: Sparkles },
      { name: 'Loan Schemes Management', path: '/admin/loans', icon: Coins },
      { name: 'Agro Land Management', path: '/admin/agrolands', icon: MapPin }
    ]
  },
  {
    title: 'MARKET & COURSES',
    items: [
      { name: 'Product Management', path: '/admin/products', icon: Package },
      { name: 'Order Management', path: '/admin/orders', icon: ShoppingCart },
      { name: 'Marketplace Management', path: '/admin/marketplace', icon: Store },
      { name: 'Course Management', path: '/admin/courses', icon: GraduationCap },
      { name: 'Short Course Management', path: '/admin/short-courses', icon: BookOpen },
      { name: 'Agri Training Opportunities', path: '/admin/agri-training-opportunities', icon: Briefcase }
    ]
  },
  {
    title: 'CONTENT & MEDIA',
    items: [
      { name: 'News Management', path: '/admin/news', icon: Newspaper },
      { name: 'Agri Notices Management', path: '/admin/agri-notices', icon: Megaphone },
      { name: 'Blog Management', path: '/admin/blogs', icon: BookOpen },
      { name: 'Publication & Handbook Management', path: '/admin/publications-handbooks', icon: BookMarked },
      { name: 'Important Events', path: '/admin/important-events', icon: Calendar },
      { name: 'Social Links Management', path: '/admin/social-links', icon: Share2 },
      { name: 'Career Management', path: '/admin/careers', icon: Briefcase },
      { name: 'Gallery Management', path: '/admin/gallery', icon: ImageIcon }
    ]
  },
  {
    title: 'MANAGEMENT',
    items: [
      { name: 'User Management', path: '/admin/users', icon: Users },
      { name: 'Contact Management', path: '/admin/contacts', icon: Mail }
    ]
  }
];

const Sidebar = ({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (val: boolean) => void }) => {
  const [isHovered, setIsHovered] = useState(false);
  const location = useLocation();

  // Automatically close mobile drawer when navigating
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, setIsOpen]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 
        Sidebar Container:
        - Mobile: Full drawer with width w-72 (288px), z-50 above everything, opens with translate-x-0
        - Desktop: In-flow shrink-0 sidebar that expands from 72px (collapsed icon bar) to 72 (w-72) on hover
      */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed inset-y-0 left-0 z-50 bg-[#0b1324] text-slate-200 flex flex-col border-r border-slate-800/80 transition-[width,transform] duration-300 ease-in-out lg:static lg:z-auto lg:shrink-0 lg:translate-x-0 overflow-hidden w-72 ${
          isHovered ? 'lg:w-72' : 'lg:w-[72px]'
        } ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center border-b border-slate-800 shrink-0 bg-[#090f1d] overflow-hidden">
          {/* On mobile always show full brand with Close X button; On desktop toggle based on hover */}
          <div className={`w-full flex items-center justify-between px-4 transition-all duration-300 ${!isHovered ? 'hidden lg:hidden' : 'flex'}`}>
            <Link to="/admin" className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/30 shrink-0 hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5 fill-white/20" />
              </div>
              <div className="overflow-hidden whitespace-nowrap">
                <span className="font-extrabold text-base tracking-wide text-white block leading-none">
                  Aswanna<span className="text-emerald-400">Admin</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Control Panel
                </span>
              </div>
            </Link>
            <button
              type="button"
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
              onClick={() => setIsOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          {/* Desktop Collapsed Brand Icon (Only shown on desktop when NOT hovered) */}
          <div className={`w-full items-center justify-between px-4 lg:justify-center ${isHovered ? 'hidden' : 'flex lg:flex'}`}>
            <Link to="/admin" className="flex items-center gap-3 lg:gap-0 lg:justify-center min-w-0">
              <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/30 hover:scale-105 transition-transform shrink-0">
                <Leaf className="w-5 h-5 fill-white/20" />
              </div>
              {/* Text for mobile even when isHovered is false */}
              <div className="lg:hidden overflow-hidden whitespace-nowrap">
                <span className="font-extrabold text-base tracking-wide text-white block leading-none">
                  Aswanna<span className="text-emerald-400">Admin</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Control Panel
                </span>
              </div>
            </Link>
            <button
              type="button"
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
              onClick={() => setIsOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Area */}
        <nav
          className={`flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-3 ${
            !isHovered ? 'lg:px-0' : 'lg:px-3'
          }`}
        >
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1 w-full">
              {/* Group Title: On mobile always show title; On desktop show title when hovered, divider when collapsed */}
              <div className={`px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap overflow-hidden ${!isHovered ? 'block lg:hidden' : 'block'}`}>
                {group.title}
              </div>
              {!isHovered && (
                <div className="hidden lg:block w-8 mx-auto h-px bg-slate-800/80 my-2" />
              )}

              <div className="space-y-1 w-full">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      end={item.path === '/admin'}
                      title={item.name}
                      className={({ isActive }) =>
                        `flex items-center transition-all duration-200 group w-full gap-3 px-3.5 py-2.5 rounded-xl justify-start ${
                          !isHovered
                            ? 'lg:w-11 lg:h-11 lg:mx-auto lg:justify-center lg:rounded-xl lg:p-0 lg:gap-0'
                            : 'lg:w-full lg:gap-3 lg:px-3.5 lg:py-2.5 lg:rounded-xl lg:justify-start'
                        } ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40 font-bold'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`
                      }
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon size={19} className="shrink-0 transition-transform group-hover:scale-110" />
                      
                      {/* Nav item text: Always visible on mobile, conditionally on desktop based on hover */}
                      <span className={`text-xs font-semibold whitespace-nowrap overflow-hidden transition-all duration-200 ${!isHovered ? 'inline lg:hidden' : 'inline'}`}>
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className={`ml-auto px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-emerald-500/20 text-emerald-300 whitespace-nowrap ${!isHovered ? 'inline lg:hidden' : 'inline'}`}>
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
