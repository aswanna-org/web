import { useState, useEffect, type CSSProperties } from 'react';
import { Store, Sprout, Map, Building, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../context/CartContext';
import { useLocalizedPath } from '../../utils/language';

type AgroServiceIconId = 'marketplace' | 'plant-finder' | 'agro-lands' | 'govijana-sewa';

/** Inline Tabler-style stroke SVG icons (stroke-width 1.9, round caps & joins) */
function LiquidGlassIcon({ id, size }: { id: AgroServiceIconId; size: number }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'marketplace':
      return (
        <svg {...commonProps}>
          <path d="M3 21l18 0" />
          <path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" />
          <path d="M5 21l0 -10.15" />
          <path d="M19 21l0 -10.15" />
          <path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" />
        </svg>
      );
    case 'plant-finder':
      return (
        <svg {...commonProps}>
          <path d="M7 15h10v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-4z" />
          <path d="M12 15v-6" />
          <path d="M12 11a4 4 0 0 0 -4 -4h-1v1a4 4 0 0 0 4 4" />
          <path d="M12 9a4 4 0 0 1 4 -4h1v1a4 4 0 0 1 -4 4" />
        </svg>
      );
    case 'agro-lands':
      return (
        <svg {...commonProps}>
          <path d="M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13" />
          <path d="M9 4v13" />
          <path d="M15 7v13" />
        </svg>
      );
    case 'govijana-sewa':
      return (
        <svg {...commonProps}>
          <path d="M4 21h16" />
          <path d="M6 21v-16a1 1 0 0 1 1 -1h10a1 1 0 0 1 1 1v16" />
          <path d="M9 8h1" />
          <path d="M14 8h1" />
          <path d="M9 12h1" />
          <path d="M14 12h1" />
          <path d="M9 16h1" />
          <path d="M14 16h1" />
          <path d="M11 21v-2a1 1 0 0 1 2 0v2" />
        </svg>
      );
  }
}

export default function SecondaryNav() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const { l } = useLocalizedPath();
  const { isCartOpen, setIsCartOpen, itemCount } = useCart();
  const isSinhala = i18n.language === 'si';
  const isHomePage = location.pathname === '/' || location.pathname === '/en' || location.pathname === '/si';

  // Desktop 4 main services with Apple Liquid Glass RGB tints
  const desktopLinks: {
    id: AgroServiceIconId;
    to: string;
    titleSi: string;
    titleEn: string;
    descSi: string;
    descEn: string;
    tint: string;
  }[] = [
    {
      id: 'marketplace',
      to: '/marketplace',
      titleSi: 'අලෙවිසැල',
      titleEn: 'Marketplace',
      descSi: 'බීජ, පොහොර, උපකරණ',
      descEn: 'Seeds, Fertilizers',
      tint: '196, 142, 58',
    },
    {
      id: 'plant-finder',
      to: '/plant-finder',
      titleSi: 'පැළ සොයන්න',
      titleEn: 'Plant Finder',
      descSi: 'පසට ගැළපෙන බෝග',
      descEn: 'Suitable crops',
      tint: '96, 170, 120',
    },
    {
      id: 'agro-lands',
      to: '/agro-lands',
      titleSi: 'කෘෂි ඉඩම්',
      titleEn: 'Agro Lands',
      descSi: 'විකිණීමට හා බද්දට',
      descEn: 'Sale and lease',
      tint: '88, 130, 172',
    },
    {
      id: 'govijana-sewa',
      to: '/govijana-sewa',
      titleEn: 'Govijana Sewa',
      titleSi: 'ගොවිජන සේවා',
      descEn: 'Find Agrarian Centers',
      descSi: 'මධ්‍යස්ථාන සොයන්න',
      tint: '34, 110, 72',
    },
  ];

  // Mobile 5 navigation tabs including the Cart
  const mobileTabs = [
    {
      id: 'marketplace',
      to: '/marketplace',
      icon: Store,
      titleSi: 'අලෙවිසැල',
      titleEn: 'Market',
      isCart: false,
    },
    {
      id: 'plant-finder',
      to: '/plant-finder',
      icon: Sprout,
      titleSi: 'පැළ',
      titleEn: 'Plants',
      isCart: false,
    },
    {
      id: 'agro-lands',
      to: '/agro-lands',
      icon: Map,
      titleSi: 'ඉඩම්',
      titleEn: 'Lands',
      isCart: false,
    },
    {
      id: 'govijana-sewa',
      to: '/govijana-sewa',
      icon: Building,
      titleSi: 'ගොවිජන',
      titleEn: 'Govijana',
      isCart: false,
    },
    {
      id: 'cart',
      to: '#cart',
      icon: ShoppingBag,
      titleSi: 'කූඩය',
      titleEn: 'Cart',
      isCart: true,
    }
  ];

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  const isFloating = isScrolled || !isHomePage;

  // Active Index: if cart drawer is open, highlight Cart tab; otherwise match current route
  const getActiveIndex = () => {
    if (isCartOpen) return 4;
    return mobileTabs.findIndex(
      (tab) => !tab.isCart && (location.pathname === l(tab.to) || (tab.to !== '/' && location.pathname.startsWith(l(tab.to))))
    );
  };

  const activeIndex = getActiveIndex();

  return (
    <>
      {/* Desktop Navigation (Liquid Glass Hero Grid on Home Top, or Floating Right Side Dock when scrolled / inner pages) */}
      <nav
        aria-label="Agro services"
        className={`hidden lg:block fixed z-40 transition-all duration-500 ease-in-out
          lg:top-[110px] xl:top-[125px] lg:left-0 lg:right-auto lg:w-full
          ${isFloating ? 'lg:!top-[128px] lg:!right-[28px] lg:!left-auto lg:!w-[212px]' : ''}
        `}
      >
        <div className={`w-full ${!isFloating ? 'lg:container lg:mx-auto lg:px-6 xl:px-8 lg:py-4' : ''}`}>
          <div className={!isFloating ? 'lg:grid lg:grid-cols-4 lg:gap-4 xl:gap-5' : 'flex flex-col gap-[10px]'}>
            {desktopLinks.map((link) => {
              const title = isSinhala ? link.titleSi : link.titleEn;
              const desc = isSinhala ? link.descSi : link.descEn;
              const pillStyle = { '--tint': link.tint } as CSSProperties;

              return (
                <Link
                  key={link.id}
                  to={l(link.to)}
                  title={`${title} - ${desc}`}
                  style={pillStyle}
                  className={`liquid-glass-pill w-full ${
                    isFloating ? 'liquid-glass-pill--dock' : 'liquid-glass-pill--hero'
                  }`}
                >
                  <span
                    className={`liquid-glass-orb ${
                      isFloating ? 'liquid-glass-orb--dock' : 'liquid-glass-orb--hero'
                    }`}
                  >
                    <LiquidGlassIcon id={link.id} size={isFloating ? 18 : 22} />
                  </span>

                  <span className="liquid-glass-copy">
                    <span
                      className={`liquid-glass-title truncate ${
                        isFloating ? 'text-[13px]' : 'text-[15.5px] xl:text-[16.5px]'
                      }`}
                    >
                      {title}
                    </span>
                    <span
                      className={`liquid-glass-subtitle truncate ${
                        isFloating ? 'text-[11px]' : 'text-[12.5px] xl:text-[13px]'
                      }`}
                    >
                      {desc}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (Elevated Active Tab, Aswanna Green Theme, Full Width, No Rounded Corners) */}
      <nav
        aria-label="Mobile Navigation"
        className="block lg:hidden fixed bottom-0 left-0 right-0 w-full z-40 bg-white border-t border-gray-200/90 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] pointer-events-auto select-none"
      >
        <div className="w-full grid grid-cols-5 items-end pt-1 pb-[max(8px,env(safe-area-inset-bottom))] px-1">
          {mobileTabs.map((tab, idx) => {
            const isActive = idx === activeIndex;
            const Icon = tab.icon;

            const tabContent = (
              <div className="w-full h-[58px] flex flex-col items-center justify-end relative pb-0.5 group">
                {isActive ? (
                  /* Raised / Elevated Floating Circular Active Item matching user screenshot */
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-[#006837] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(0,104,55,0.35)] border-[3px] border-white -translate-y-3.5 transition-transform duration-200">
                      <Icon className="w-6 h-6 text-white stroke-[2.3]" />

                      {/* Live Cart Count Badge on Active Circle */}
                      {tab.isCart && itemCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs border border-white">
                          {itemCount > 99 ? '99+' : itemCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-bold text-[#006837] -mt-2 whitespace-nowrap leading-tight tracking-tight">
                      {isSinhala ? tab.titleSi : tab.titleEn}
                    </span>
                  </div>
                ) : (
                  /* Inactive Flat Item */
                  <div className="flex flex-col items-center justify-center py-1">
                    <div className="relative flex items-center justify-center h-7">
                      <Icon className="w-6 h-6 text-gray-600 group-hover:text-gray-900 stroke-[1.8] transition-colors" />

                      {/* Live Cart Item Count Badge */}
                      {tab.isCart && itemCount > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 bg-[#006837] text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs border border-white">
                          {itemCount > 99 ? '99+' : itemCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-medium text-gray-600 group-hover:text-gray-900 mt-1 whitespace-nowrap leading-tight tracking-tight">
                      {isSinhala ? tab.titleSi : tab.titleEn}
                    </span>
                  </div>
                )}
              </div>
            );

            if (tab.isCart) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="flex items-center justify-center w-full focus:outline-none cursor-pointer"
                  aria-label="Open Cart"
                >
                  {tabContent}
                </button>
              );
            }

            return (
              <Link
                key={tab.id}
                to={l(tab.to)}
                className="flex items-center justify-center w-full focus:outline-none"
              >
                {tabContent}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
