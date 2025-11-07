import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UserSearch, 
  TrendingUp, 
  FileText, 
  Upload,
  Shield,
  LogOut 
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'users', label: 'Usuários', icon: Shield, path: '/users' },
  { id: 'employees', label: 'Colaboradores', icon: Users, path: '/employees' },
  { id: 'recruitment', label: 'Recrutamento', icon: UserSearch, path: '/recruitment' },
  { id: 'performance', label: 'Avaliação', icon: TrendingUp, path: '/performance' },
  { id: 'reports', label: 'Relatórios', icon: FileText, path: '/reports' },
  { id: 'import', label: 'Importação', icon: Upload, path: '/import' },
];

export function Sidebar({ onLogout }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-[#0D1B2A] text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-[#1a2837]">
        <h1 className="text-xl font-semibold">Insight-RH</h1>
        <p className="text-gray-300 text-sm mt-1">Sistema de Gestão</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-[#1a2837] text-white' 
                      : 'text-gray-300 hover:bg-[#1a2837] hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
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
          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:bg-[#1a2837] hover:text-white rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}