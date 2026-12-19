import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminModuleId } from '../../types/cms';
import { AdminLogin } from './AdminLogin';
import { ResetPasswordPage } from './ResetPasswordPage';
import { AdminLayout } from './AdminLayout';
import { DashboardModule } from './DashboardModule';
import { PagesManagerModule } from './PagesManagerModule';
import { PageBuilderModule } from './PageBuilderModule';
import { DesignStudioModule } from './DesignStudioModule';
import { MediaLibraryModule } from './MediaLibraryModule';
import { ContentEditorModule } from './ContentEditorModule';
import { BookingsManagerModule } from './BookingsManagerModule';
import { HospitalityManagersModule } from './HospitalityManagersModule';
import { AccountSecurityModule } from './AccountSecurityModule';
import {
  ActivityLogsBackupModule,
  NavigationFooterModule,
  SeoManagerModule,
  WebsiteSettingsModule,
} from './OperationsModules';
import { UserManagementModule } from './UserManagementModule';

interface AdminPortalProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ pathname, onNavigate }) => {
  const { authReady, isAuthorizedStaff } = useAuth();
  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [builderTargetPageId, setBuilderTargetPageId] = useState<string | null>(null);

  const isResetRoute = pathname === '/admin/reset-password';

  // Sync canonical /admin/login and /admin/dashboard URLs cleanly
  useEffect(() => {
    if (!authReady || isResetRoute) return;
    if (!isAuthorizedStaff && pathname !== '/admin/login') {
      onNavigate('/admin/login');
    } else if (isAuthorizedStaff && (pathname === '/admin/login' || pathname === '/admin')) {
      onNavigate('/admin/dashboard');
    }
  }, [authReady, isAuthorizedStaff, isResetRoute, pathname, onNavigate]);

  if (isResetRoute) {
    return <ResetPasswordPage onNavigate={onNavigate} />;
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#10291F] text-xs uppercase tracking-[0.22em] text-[#DFC57B]">
        Verifying Sambodhi Retreat Session...
      </div>
    );
  }

  if (!isAuthorizedStaff) {
    return <AdminLogin onNavigate={onNavigate} />;
  }

  const handleOpenInBuilder = (pageId: string) => {
    setBuilderTargetPageId(pageId);
    setActiveModule('page-builder');
  };

  return (
    <AdminLayout
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      onNavigatePublic={onNavigate}
    >
      {activeModule === 'dashboard' ? (
        <DashboardModule onSelectModule={setActiveModule} />
      ) : activeModule === 'pages' ? (
        <PagesManagerModule onOpenInBuilder={handleOpenInBuilder} />
      ) : activeModule === 'page-builder' ? (
        <PageBuilderModule initialPageId={builderTargetPageId} />
      ) : activeModule === 'design-studio' ? (
        <DesignStudioModule />
      ) : activeModule === 'media' ? (
        <MediaLibraryModule />
      ) : activeModule === 'content' ? (
        <ContentEditorModule />
      ) : activeModule === 'bookings' ? (
        <BookingsManagerModule />
      ) : activeModule === 'accommodation' ? (
        <HospitalityManagersModule kind="accommodation" />
      ) : activeModule === 'dining' ? (
        <HospitalityManagersModule kind="dining" />
      ) : activeModule === 'experiences' ? (
        <HospitalityManagersModule kind="experiences" />
      ) : activeModule === 'celebrations' ? (
        <HospitalityManagersModule kind="celebrations" />
      ) : activeModule === 'gallery' ? (
        <HospitalityManagersModule kind="gallery" />
      ) : activeModule === 'testimonials' ? (
        <HospitalityManagersModule kind="testimonials" />
      ) : activeModule === 'offers' ? (
        <HospitalityManagersModule kind="offers" />
      ) : activeModule === 'seo' ? (
        <SeoManagerModule />
      ) : activeModule === 'navigation' ? (
        <NavigationFooterModule />
      ) : activeModule === 'users' ? (
        <UserManagementModule />
      ) : activeModule === 'settings' ? (
        <WebsiteSettingsModule />
      ) : activeModule === 'account-security' ? (
        <AccountSecurityModule />
      ) : (
        <ActivityLogsBackupModule />
      )}
    </AdminLayout>
  );
};
