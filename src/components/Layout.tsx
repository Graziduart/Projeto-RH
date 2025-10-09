import React from 'react';
import { MainLayout } from './layout/MainLayout';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  pageTitle?: string;
  showNavbar?: boolean;
  showFooter?: boolean;
  showSidebar?: boolean;
  userName?: string;
  userRole?: string;
}

export function Layout({ 
  children, 
  onLogout, 
  pageTitle = "Dashboard",
  showNavbar = true,
  showFooter = false,
  showSidebar = true,
  userName = "Usuário",
  userRole = "Usuário"
}: LayoutProps) {
  return (
    <MainLayout
      onLogout={onLogout}
      pageTitle={pageTitle}
      showNavbar={showNavbar}
      showFooter={showFooter}
      showSidebar={showSidebar}
      sidebarProps={{
        userName,
        userRole
      }}
      navbarProps={{
        userName
      }}
    >
      {children}
    </MainLayout>
  );
}