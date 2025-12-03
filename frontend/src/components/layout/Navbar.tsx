import React, { useState, useRef, useEffect } from 'react';
import { LogOut, ChevronDown } from 'lucide-react';
import './Navbar.css';

interface NavbarProps {
  title?: string;
  userName?: string;
  onLogout?: () => void;
}

export function Navbar({ 
  title = "Dashboard",
  userName = "Usuário",
  onLogout
}: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="modern-navbar">
      <div className="modern-navbar-container">
        {/* Left: Page Title */}
        <div className="modern-navbar-left">
          <div className="modern-navbar-title-wrapper">
            <div className="modern-navbar-title-accent"></div>
            <h1 className="modern-navbar-title">{title}</h1>
          </div>
        </div>

        {/* Right: User Info */}
        <div className="modern-navbar-right">
          <div 
            className={`modern-navbar-user ${isMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            ref={menuRef}
          >
            <div className="modern-navbar-user-avatar">
              <span className="modern-navbar-user-avatar-text">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="modern-navbar-user-name">{userName}</p>
            <ChevronDown 
              size={16} 
              className={`modern-navbar-user-chevron ${isMenuOpen ? 'open' : ''}`}
            />
            
            {/* Submenu */}
            {isMenuOpen && (
              <div className="modern-navbar-user-menu">
                <button 
                  className="modern-navbar-user-menu-item"
                  onClick={handleLogout}
                >
                  <LogOut size={18} className="modern-navbar-user-menu-icon" />
                  <span>Sair</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
