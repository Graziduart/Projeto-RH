import React, { useState } from 'react';
import { useToast } from '../hooks/useToast';
import { Mail, Lock } from 'lucide-react';
import './LoginPage.css';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      showToast.warning('Por favor, preencha todos os campos.');
      return;
    }
    
    setIsLoading(true);
    const success = await onLogin(email, password);
    setIsLoading(false);
    
    if (!success) {
      showToast.error('Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-page-container">
        {/* Logo/Title */}
        <div className="login-page-header">
          <h1 className="login-page-title">Insight-RH</h1>
          <p className="login-page-subtitle">Sistema de Gestão de Recursos Humanos</p>
        </div>

        {/* Card de Login */}
        <div className="login-page-card">
          <div className="login-page-card-header">
            <h2 className="login-page-card-title">Bem-vindo de volta</h2>
            <p className="login-page-card-description">
              Entre com suas credenciais para acessar o sistema
            </p>
          </div>
          
          <form onSubmit={handleLogin} className="login-page-form">
            {/* Campo Email */}
            <div className="login-page-field">
              <label htmlFor="login-email" className="login-page-label">
                Email
              </label>
              <div className="login-page-input-wrapper">
                <Mail className="login-page-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  disabled={isLoading}
                  className="login-page-input"
                />
              </div>
            </div>
            
            {/* Campo Senha */}
            <div className="login-page-field">
              <label htmlFor="login-password" className="login-page-label">
                Senha
              </label>
              <div className="login-page-input-wrapper">
                <Lock className="login-page-input-icon" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  required
                  disabled={isLoading}
                  className="login-page-input"
                />
              </div>
            </div>
            
            {/* Botão de Login */}
            <button 
              type="submit" 
              disabled={isLoading}
              className="login-page-button"
            >
              {isLoading ? (
                <span className="login-page-button-content">
                  <svg className="login-page-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="login-page-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="login-page-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Entrando...
                </span>
              ) : (
                'Entrar'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
