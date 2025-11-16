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

  // Combinar menu items padrão com items de admin se o usuário for admin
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
    <div className="w-64 bg-[#0D1B2A] text-white flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-[#1a2837]">
        {showLogo && (
          <div className="flex items-center space-x-3 mb-2">
            {logo ? (
              <img src={logo} alt="Logo" className="w-8 h-8" />
            ) : (
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">I</span>
              </div>
            )}
            <h1 className="text-xl font-semibold">{companyName}</h1>
          </div>
        )}
        <p className="text-gray-300 text-sm">{companyDescription}</p>
      </div>

      {/* User Info */}
      {showUserInfo && (
        <div style={{ padding: '1rem', borderBottom: '1px solid #1a2837' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ 
              width: '2.5rem', 
              height: '2.5rem', 
              backgroundColor: '#3b82f6', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <span style={{ 
                color: 'white', 
                fontWeight: '600', 
                fontSize: '0.875rem' 
              }}>
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p style={{ 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: 'white',
                margin: 0 
              }}>
                {userName}
              </p>
              <p style={{ 
                fontSize: '0.75rem', 
                color: '#9ca3af',
                margin: 0 
              }}>
                {userRole}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {allMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors group ${
                    isActive 
                      ? 'bg-[#1a2837] text-white' 
                      : 'text-gray-300 hover:bg-[#1a2837] hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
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
      <div className="p-4 border-t border-[#1a2837]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:bg-[#1a2837] hover:text-white rounded-lg transition-colors group"
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}
