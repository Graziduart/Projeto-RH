import React from 'react';
import { MainLayout } from './layout/MainLayout';
import { useAuth } from '../contexts/AuthContext';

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
  showNavbar = true, // Sempre mostrar navbar por padrão
  showFooter = false,
  showSidebar = true,
  userName: propUserName,
  userRole: propUserRole
}: LayoutProps) {
  const { user } = useAuth();
  
  // Usar dados do usuário logado se disponível, senão usar props
  const userName = user?.nome || user?.email?.split('@')[0] || propUserName || "Usuário";
  const userRole = user?.perfil === 'ADMINISTRADOR' ? 'Administrador' : 
                   user?.perfil === 'GESTOR' ? 'Gestor' : 
                   user?.perfil === 'COLABORADOR' ? 'Colaborador' : 
                   propUserRole || "Usuário";
  const userPerfil = user?.perfil;

  return (
    <MainLayout
      onLogout={onLogout}
      pageTitle={pageTitle}
      showNavbar={showNavbar !== false} // Garantir que sempre seja true a menos que explicitamente false
      showFooter={showFooter}
      showSidebar={showSidebar}
      sidebarProps={{
        userName,
        userRole,
        userPerfil
      }}
      navbarProps={{
        userName
      }}
    >
      {children}
    </MainLayout>
  );
}