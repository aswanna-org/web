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
  BookMarked,
  Store,
  Calendar,
  Share2,
  Trees,
  Sparkles,
  Coins,
  Megaphone,
  Snowflake,
  type LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
  name: string;
  title?: string;
  path: string;
  aliases?: string[];
  icon: LucideIcon;
  badge?: string;
}

export interface AdminNavGroup {
  title: string;
  categoryLabel: string;
  items: AdminNavItem[];
}

export interface AdminRouteMeta {
  title: string;
  category: string;
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    title: 'MAIN',
    categoryLabel: 'Main',
    items: [
      {
        name: 'Dashboard Management',
        title: 'Dashboard Overview',
        path: '/admin',
        icon: LayoutDashboard,
      },
      {
        name: 'Analytics Management',
        path: '/admin/analytics',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'AGRO & SERVICES',
    categoryLabel: 'Agro & Services',
    items: [
      { name: 'Category Management', path: '/admin/categories', icon: Layers },
      { name: 'Item Management', path: '/admin/items', icon: Leaf },
      { name: 'Institution Management', path: '/admin/institutions', icon: Landmark },
      { name: 'Govijana Sewa Management', path: '/admin/asc', icon: Building2 },
      {
        name: 'Nursery Management',
        path: '/admin/nurseries',
        aliases: ['/admin/nursery-management'],
        icon: Trees,
      },
      {
        name: 'Mushroom Management',
        path: '/admin/mushrooms',
        aliases: ['/admin/mushroom-management', '/admin/mushroom-suppliers'],
        icon: Sparkles,
      },
      {
        name: 'Loan Schemes Management',
        path: '/admin/loans',
        aliases: ['/admin/loan-management'],
        icon: Coins,
      },
      {
        name: 'Agro Land Management',
        path: '/admin/agrolands',
        aliases: ['/admin/agri-lands', '/admin/agrilands'],
        icon: MapPin,
      },
    ],
  },
  {
    title: 'MARKET & COURSES',
    categoryLabel: 'Market & Courses',
    items: [
      { name: 'Product Management', path: '/admin/products', icon: Package },
      { name: 'Order Management', path: '/admin/orders', icon: ShoppingCart },
      {
        name: 'Marketplace Management',
        path: '/admin/marketplace',
        aliases: ['/admin/marketplace-controller'],
        icon: Store,
      },
      { name: 'Course Management', path: '/admin/courses', icon: GraduationCap },
      {
        name: 'Short Course Management',
        path: '/admin/short-courses',
        aliases: ['/admin/shortcourses'],
        icon: BookOpen,
      },
      {
        name: 'Agri Training Opportunities',
        path: '/admin/agri-training-opportunities',
        aliases: ['/admin/agri-opportunities'],
        icon: Briefcase,
      },
    ],
  },
  {
    title: 'CONTENT & MEDIA',
    categoryLabel: 'Content & Media',
    items: [
      { name: 'News Management', path: '/admin/news', icon: Newspaper },
      {
        name: 'Agri Notices Management',
        path: '/admin/agri-notices',
        aliases: ['/admin/notices'],
        icon: Megaphone,
      },
      { name: 'Blog Management', path: '/admin/blogs', icon: BookOpen },
      {
        name: 'Publication & Handbook Management',
        path: '/admin/publications-handbooks',
        aliases: ['/admin/agri-publications-handbooks', '/admin/publications'],
        icon: BookMarked,
      },
      { name: 'Important Events', path: '/admin/important-events', icon: Calendar },
      { name: 'Social Links Management', path: '/admin/social-links', icon: Share2 },
      { name: 'Career Management', path: '/admin/careers', icon: Briefcase },
      { name: 'Gallery Management', path: '/admin/gallery', icon: ImageIcon },
      { name: 'Seasonal Effects', path: '/admin/seasonal-effects', icon: Snowflake },
    ],
  },
  {
    title: 'MANAGEMENT',
    categoryLabel: 'Management',
    items: [
      { name: 'User Management', path: '/admin/users', icon: Users },
      { name: 'Contact Management', path: '/admin/contacts', icon: Mail },
    ],
  },
];

// Additional non-sidebar admin routes that still require accurate Topbar breadcrumbs
const EXTRA_ADMIN_ROUTES: Record<string, AdminRouteMeta> = {
  '/admin/ga4-traffic': { title: 'GA4 Traffic Dashboard', category: 'Main' },
  '/admin/plants': { title: 'Plant Management', category: 'Agro & Services' },
};

const ADMIN_ROUTE_LOOKUP: Record<string, AdminRouteMeta> = (() => {
  const map: Record<string, AdminRouteMeta> = { ...EXTRA_ADMIN_ROUTES };
  for (const group of ADMIN_NAV_GROUPS) {
    for (const item of group.items) {
      const meta: AdminRouteMeta = {
        title: item.title || item.name,
        category: group.categoryLabel,
      };
      map[item.path] = meta;
      if (item.aliases) {
        for (const alias of item.aliases) {
          map[alias] = meta;
        }
      }
    }
  }
  return map;
})();

export function getAdminRouteMeta(pathname: string): AdminRouteMeta {
  const normalized = pathname.replace(/\/$/, '') || '/admin';
  const match = ADMIN_ROUTE_LOOKUP[normalized];
  if (match) return match;

  const parts = normalized.split('/').filter(Boolean);
  const last = parts[parts.length - 1] || 'Dashboard';
  const formatted = last
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return {
    title: `${formatted} Management`,
    category: 'Admin',
  };
}
