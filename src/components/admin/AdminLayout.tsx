import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Blocks,
  CalendarCheck2,
  Compass,
  ExternalLink,
  FileEdit,
  FileText,
  Globe,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Navigation,
  Palette,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { AdminModuleId, PermissionKey } from '../../types/cms';

interface SidebarItem {
  id: AdminModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionKey;
  superAdminOnly?: boolean;
  group: 'Overview' | 'Website & Design' | 'Hospitality' | 'Operations';
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'pages', label: 'Pages', icon: FileText, permission: 'pages', group: 'Website & Design' },
  { id: 'page-builder', label: 'Page Builder', icon: Blocks, permission: 'pages', group: 'Website & Design' },
  { id: 'design-studio', label: 'Design Studio', icon: Palette, permission: 'design', group: 'Website & Design' },
  { id: 'media', label: 'Media Library', icon: ImageIcon, permission: 'media', group: 'Website & Design' },
  { id: 'content', label: 'Content Editor', icon: FileEdit, permission: 'content', group: 'Website & Design' },
  { id: 'accommodation', label: 'Accommodation', icon: BedDouble, permission: 'accommodations', group: 'Hospitality' },
  { id: 'bookings', label: 'Bookings & Enquiries', icon: CalendarCheck2, permission: 'bookings', group: 'Hospitality' },
  { id: 'dining', label: 'Dining', icon: UtensilsCrossed, permission: 'dining', group: 'Hospitality' },
  { id: 'experiences', label: 'Experiences', icon: Compass, permission: 'experiences', group: 'Hospitality' },
  { id: 'celebrations', label: 'Celebrations', icon: Sparkles, permission: 'content', group: 'Hospitality' },
  { id: 'gallery', label: 'Gallery & Video', icon: Images, permission: 'gallery', group: 'Hospitality' },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote, permission: 'testimonials', group: 'Hospitality' },
  { id: 'offers', label: 'Offers & Packages', icon: Tag, permission: 'offers', group: 'Hospitality' },
  { id: 'seo', label: 'SEO Manager', icon: Globe, permission: 'seo', group: 'Operations' },
  { id: 'navigation', label: 'Navigation & Footer', icon: Navigation, permission: 'navigation', group: 'Operations' },
  { id: 'users', label: 'User Management', icon: Shield, superAdminOnly: true, group: 'Operations' },
  { id: 'settings', label: 'Website Settings', icon: Settings, permission: 'settings', group: 'Operations' },
  { id: 'account-security', label: 'Account Security', icon: ShieldCheck, group: 'Operations' },
  { id: 'logs', label: 'Activity Logs & Backup', icon: ScrollText, permission: 'logs', group: 'Operations' },
];

interface AdminLayoutProps {
  activeModule: AdminModuleId;
  onSelectModule: (id: AdminModuleId) => void;
  onNavigatePublic: (href: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeModule,
  onSelectModule,
  onNavigatePublic,
  children,
}) => {
  const { profile, isSuperAdmin, can, logout } = useAuth();
  const { global } = useCms();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const allowedItems = useMemo(
    () =>
      SIDEBAR_ITEMS.filter((item) => {
        if (item.superAdminOnly) return isSuperAdmin;
        if (!item.permission) return true;
        return can(item.permission);
      }),
    [can, isSuperAdmin],
  );

  const grouped = useMemo(() => {
    const groups: ('Overview' | 'Website & Design' | 'Hospitality' | 'Operations')[] = [
      'Overview',
      'Website & Design',
      'Hospitality',
      'Operations',
    ];
    return groups
      .map((g) => ({
        group: g,
        items: allowedItems.filter((item) => item.group === g),
      }))
      .filter((entry) => entry.items.length > 0);
  }, [allowedItems]);

  const activeItem = SIDEBAR_ITEMS.find((i) => i.id === activeModule) ?? SIDEBAR_ITEMS[0];

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col bg-[#173D32] text-[#F8F6EF]">
      <div className="flex items-center justify-between border-b border-[#A88A36]/25 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="border border-[#A88A36]/40 bg-[#F8F6EF] p-1">
            <img
              src={global.logoUrl}
              alt={global.siteName}
              className="h-9 w-auto object-contain mix-blend-multiply"
            />
          </div>
          <div>
            <p className="font-serif text-sm font-medium tracking-wide text-[#FFFFFF]">
              Sambodhi CMS
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#DFC57B]">
              {profile?.role.replace('_', ' ')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="text-[#F8F6EF]/75 hover:text-[#FFFFFF] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {grouped.map((section) => (
          <div key={section.group} className="mb-5">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFC57B]/75">
              {section.group}
            </p>
            <ul className="mt-2 space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectModule(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-[13px] transition-colors ${
                        isActive
                          ? 'border-l-2 border-[#A88A36] bg-[#10291F] font-medium text-[#FFFFFF]'
                          : 'border-l-2 border-transparent text-[#F8F6EF]/80 hover:bg-[#10291F]/55 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#DFC57B]' : 'text-[#F8F6EF]/60'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#A88A36]/25 bg-[#10291F]/60 px-4 py-3.5">
        <p className="truncate text-xs font-medium text-[#FFFFFF]">{profile?.displayName}</p>
        <p className="truncate text-[11px] text-[#F8F6EF]/60">{profile?.email}</p>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-3 flex w-full items-center justify-center gap-2 border border-[#A88A36]/35 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DFC57B] transition-colors hover:bg-[#A88A36] hover:text-[#10291F]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F6EF] font-[family-name:var(--font-body)] text-[#292B28]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[272px] shrink-0 shadow-2xl">{renderSidebarNav()}</div>
          <div
            className="flex-1 bg-[#10291F]/55 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#173D32]/12 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#173D32]/15 text-[#173D32] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                Sambodhi Retreat · Admin Panel
              </p>
              <h1 className="font-serif text-lg font-medium text-[#10291F] sm:text-xl">
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="inline-flex items-center gap-1.5 border border-[#173D32]/20 bg-[#F8F6EF] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32] transition-colors hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
