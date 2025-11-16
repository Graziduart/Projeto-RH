import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface MainLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  showNavbar?: boolean;
  showFooter?: boolean;
  showSidebar?: boolean;
  pageTitle?: string;
  sidebarProps?: {
    logo?: string;
    companyName?: string;
    companyDescription?: string;
    menuItems?: Array<{
      id: string;
      label: string;
      icon: React.ComponentType<{ size?: number; className?: string }>;
      path: string;
      badge?: string | number;
    }>;
    showLogo?: boolean;
    showUserInfo?: boolean;
    userName?: string;
    userRole?: string;
    userPerfil?: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  };
  navbarProps?: {
    title?: string;
    showSearch?: boolean;
    showNotifications?: boolean;
    showUserMenu?: boolean;
    userName?: string;
    onSearch?: (query: string) => void;
    onNotificationClick?: () => void;
    onUserMenuClick?: () => void;
  };
  footerProps?: {
    showSocialLinks?: boolean;
    showCopyright?: boolean;
    companyName?: string;
    year?: number;
  };
}

export function MainLayout({ 
  children, 
  onLogout,
  showNavbar = true,
  showFooter = true,
  showSidebar = true,
  pageTitle = "Dashboard",
  sidebarProps = {},
  navbarProps = {},
  footerProps = {}
}: MainLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      {showSidebar && (
        <Sidebar 
          onLogout={onLogout}
          {...sidebarProps}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        {showNavbar && (
          <Navbar 
            title={pageTitle}
            {...navbarProps}
          />
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="p-6">
            {children}
          </div>
        </main>

        {/* Footer */}
        {showFooter && (
          <Footer {...footerProps} />
        )}
      </div>
    </div>
  );
}
