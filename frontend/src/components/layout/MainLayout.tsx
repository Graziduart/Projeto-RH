import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useModal } from '../../contexts/ModalContext';
import '../../styles/modern-styles.css';
import './MainLayout.css';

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
    userName?: string;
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
  showNavbar = true, // Sempre mostrar navbar por padrão
  showFooter = true,
  showSidebar = true,
  pageTitle = "Dashboard",
  sidebarProps = {},
  navbarProps = {},
  footerProps = {}
}: MainLayoutProps) {
  const { isAnyModalOpen } = useModal();
  
  // Garantir que showNavbar sempre seja true a menos que explicitamente false
  // O header só deve ser ocultado quando há modais abertos E showNavbar for true
  const shouldShowNavbar = showNavbar !== false && !isAnyModalOpen;
  
  return (
    <div className="modern-layout-wrapper">
      {/* Sidebar */}
      {showSidebar && (
        <Sidebar 
          onLogout={onLogout}
          {...sidebarProps}
        />
      )}

      {/* Main Content Area */}
      <div className="modern-layout-content">
        {/* Navbar - Sempre mostrar, exceto quando houver modais abertos */}
        {shouldShowNavbar && (
          <Navbar 
            title={pageTitle}
            onLogout={onLogout}
            {...navbarProps}
          />
        )}

        {/* Page Content */}
        <main className="modern-layout-main">
          <div className="modern-layout-main-inner">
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
