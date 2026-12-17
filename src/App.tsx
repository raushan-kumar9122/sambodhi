import { useEffect, useState } from 'react';
import { ArrowLeft, Phone } from 'lucide-react';
import { Header } from './components/header';
import { HomePage } from './components/home/HomePage';
import { AboutPage } from './components/about/AboutPage';
import { ResortOverviewPage } from './components/overview/ResortOverviewPage';
import { Footer } from './components/footer/Footer';
import { CmsDynamicPage } from './components/cms/CmsDynamicPage';
import { BookingEnquiryPage } from './components/cms/BookingEnquiryPage';
import { AdminPortal } from './components/admin/AdminPortal';
import { ROUTE_CATALOG } from './data/navigation';
import { useCms } from './context/CmsContext';
import { useRouter } from './hooks/useRouter';

function formatSectionLabel(hash: string): string | null {
  if (!hash || hash === '#') return null;
  return hash
    .replace(/^#/, '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function App() {
  const { pathname, search, hash, navigate } = useRouter();
  const { global: cmsGlobal, seo, getPageBySlug } = useCms();
  const [mapsQuotaReached, setMapsQuotaReached] = useState(false);

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const publishedCmsPage = getPageBySlug(pathname);
  const activeRoute = ROUTE_CATALOG[pathname] ?? ROUTE_CATALOG['/'];
  const activeSection = formatSectionLabel(hash);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Sync SEO page title, meta description, and smooth-scroll to target section anchors
  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Admin Portal | Sambodhi Retreat CMS';
      return;
    }

    if (publishedCmsPage?.seo?.metaTitle) {
      document.title = publishedCmsPage.seo.metaTitle;
    } else if (pathname === '/') {
      document.title =
        seo.defaultMetaTitle ||
        'Sambodhi Retreat | Luxury Boutique Sanctuary — Dhanbad, Jharkhand';
    } else if (pathname === '/about') {
      document.title =
        'Our Story | Sambodhi Retreat — Gobindpur, Dhanbad, Jharkhand';
    } else if (pathname === '/about/resort-overview') {
      document.title =
        'Resort Overview | Sambodhi Retreat — Gobindpur, Dhanbad, Jharkhand';
    } else {
      const tpl = seo.siteTitleTemplate || '%s | Sambodhi Retreat';
      document.title = tpl.replace('%s', publishedCmsPage?.title || activeRoute.title);
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        publishedCmsPage?.seo?.metaDescription || seo.defaultMetaDescription,
      );
    }

    if (hash && hash.length > 1) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [
    isAdminRoute,
    pathname,
    hash,
    activeRoute.title,
    publishedCmsPage,
    seo.defaultMetaTitle,
    seo.defaultMetaDescription,
    seo.siteTitleTemplate,
  ]);

  // Isolated Enterprise Admin Panel Route (/admin, /admin/login, /admin/dashboard)
  if (isAdminRoute) {
    return <AdminPortal pathname={pathname} onNavigate={navigate} />;
  }

  // Maintenance Mode Gate for Public Visitors (Admin routes stay accessible)
  if (cmsGlobal.maintenanceMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#10291F] px-6 py-16 text-center text-[#F8F6EF]">
        <div className="border border-[#A88A36]/40 bg-[#F8F6EF] px-4 py-2">
          <img
            src={cmsGlobal.logoUrl}
            alt={cmsGlobal.siteName}
            className="h-20 w-auto object-contain mix-blend-multiply"
          />
        </div>
        <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFC57B]">
          Sanctuary Update in Progress
        </p>
        <h1 className="mt-3 font-serif text-3xl text-[#FFFFFF] sm:text-4xl">
          {cmsGlobal.siteName}
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F8F6EF]/80">
          {cmsGlobal.maintenanceMessage}
        </p>
        <a
          href={cmsGlobal.phoneHref}
          className="mt-8 inline-flex items-center gap-2 bg-[#A88A36] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#10291F]"
        >
          <Phone className="h-4 w-4" />
          <span>{cmsGlobal.phoneDisplay}</span>
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-charcoal)]">
      {mapsQuotaReached ? (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      ) : null}

      {cmsGlobal.announcementEnabled && cmsGlobal.announcementText ? (
        <div className="bg-[#A88A36] px-4 py-2 text-center text-xs font-medium tracking-wide text-[#10291F]">
          {cmsGlobal.announcementText}
        </div>
      ) : null}

      {/* Existing Approved Header — Preserved Intact & Synced with Published CMS */}
      <Header
        currentPath={pathname}
        currentHash={hash}
        onNavigate={navigate}
      />

      {pathname === '/' ? (
        <HomePage onNavigate={navigate} />
      ) : pathname === '/about' ? (
        <AboutPage onNavigate={navigate} />
      ) : pathname === '/about/resort-overview' ? (
        <ResortOverviewPage onNavigate={navigate} />
      ) : pathname === '/book-your-stay' ? (
        <BookingEnquiryPage search={search} onNavigate={navigate} />
      ) : publishedCmsPage ? (
        <CmsDynamicPage page={publishedCmsPage} onNavigate={navigate} />
      ) : (
        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
            {activeRoute.path}
            {activeSection ? ` · ${activeSection}` : ''}
          </p>

          <h1 className="mt-4 font-serif text-[clamp(2rem,4vw,3.25rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]">
            {activeSection ?? activeRoute.title}
          </h1>

          <div className="mx-auto my-6 h-px w-12 bg-[#A88A36]" aria-hidden="true" />

          <p className="max-w-lg font-[family-name:var(--font-body)] text-[15px] leading-[1.78] text-[#292B28]/75">
            {activeRoute.subtitle}
          </p>

          <p className="mt-5 max-w-md text-[13px] leading-[1.7] text-[#292B28]/58">
            Publish this page from the Sambodhi Retreat Admin CMS or speak directly with our reservations desk at {cmsGlobal.phoneDisplay}.
          </p>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-10 inline-flex min-h-[46px] items-center gap-2.5 border border-[#173D32] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] transition-colors duration-200 hover:bg-[#173D32] hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#A88A36]" strokeWidth={1.75} aria-hidden="true" />
            <span>RETURN TO HOMEPAGE</span>
          </button>
        </main>
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
}
