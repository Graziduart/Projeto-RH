import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UserSearch, 
  FileText, 
  Upload,
  Shield,
  LogOut,
  UserPlus
} from 'lucide-react';
import './Sidebar.css';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  path: string;
  badge?: string | number;
}

interface SidebarProps {
  onLogout: () => void;
  logo?: string;
  companyName?: string;
  companyDescription?: string;
  menuItems?: MenuItem[];
  showLogo?: boolean;
  showUserInfo?: boolean;
  userName?: string;
  userRole?: string;
  userPerfil?: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
}

const defaultMenuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'users', label: 'Usuários', icon: Shield, path: '/users' },
  { id: 'employees', label: 'Colaboradores', icon: Users, path: '/employees' },
  { id: 'recruitment', label: 'Recrutamento', icon: UserSearch, path: '/recruitment' },
  { id: 'reports', label: 'Relatórios', icon: FileText, path: '/reports' },
  { id: 'import', label: 'Importação', icon: Upload, path: '/import' },
];

const adminMenuItems: MenuItem[] = [
  { id: 'register-user', label: 'Cadastrar Usuário', icon: UserPlus, path: '/register-user' },
];

export function Sidebar({ 
  onLogout,
  logo,
  companyName = "Insight-RH",
  companyDescription = "Sistema de Gestão",
  menuItems: propMenuItems,
  showLogo = true,
  showUserInfo = true,
  userName = "Usuário",
  userRole = "Usuário",
  userPerfil
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = propMenuItems || defaultMenuItems;
  const isAdmin = userPerfil === 'ADMINISTRADOR';
  const allMenuItems = isAdmin 
    ? [...menuItems, ...adminMenuItems]
    : menuItems;

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="modern-sidebar">
      {/* Header */}
      <div className="modern-sidebar-header">
        {showLogo && (
          <div className="modern-sidebar-logo">
            {logo ? (
              <img src={logo} alt="Logo" className="modern-sidebar-logo-img" />
            ) : (
              <div className="modern-sidebar-logo-icon">
                <span className="modern-sidebar-logo-text">I</span>
              </div>
            )}
            <h1 className="modern-sidebar-title">{companyName}</h1>
          </div>
        )}
        <p className="modern-sidebar-description">{companyDescription}</p>
      </div>

      {/* User Info */}
      {showUserInfo && (
        <div className="modern-sidebar-user">
          <div className="modern-sidebar-user-avatar">
            <span className="modern-sidebar-user-avatar-text">
              {userName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="modern-sidebar-user-info">
            <p className="modern-sidebar-user-name">{userName}</p>
            <p className="modern-sidebar-user-role">{userRole}</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="modern-sidebar-nav">
        <ul className="modern-sidebar-menu">
          {allMenuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li 
                key={item.id}
                style={{ animationDelay: `${index * 0.05}s` }}
                className="modern-sidebar-menu-item"
              >
                <Link
                  to={item.path}
                  className={`modern-sidebar-menu-link ${isActive ? 'modern-sidebar-menu-link-active' : ''}`}
                >
                  <div className="modern-sidebar-menu-link-content">
                    <Icon size={20} className="modern-sidebar-menu-icon" />
                    <span className="modern-sidebar-menu-label">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="modern-sidebar-menu-badge">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="modern-sidebar-footer">
        <button
          onClick={handleLogout}
          className="modern-sidebar-logout"
        >
          <LogOut size={20} className="modern-sidebar-logout-icon" />
          <span className="modern-sidebar-logout-text">Sair</span>
        </button>
      </div>
    </div>
  );
}
