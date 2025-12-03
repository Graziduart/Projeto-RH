import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import { User, Mail, Lock, Shield, ArrowLeft } from 'lucide-react';
import './RegisterUserPage.css';

export function RegisterUserPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmSenha: '',
    perfil: 'GESTOR' as 'ADMINISTRADOR' | 'GESTOR',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.senha !== formData.confirmSenha) {
      showToast.warning('As senhas não coincidem');
      return;
    }

    if (formData.senha.length < 6) {
      showToast.warning('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setIsLoading(true);
    try {
      const response = await userApi.createUser({
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha,
        perfil: formData.perfil,
      });

      if (response.success) {
        showToast.success('Usuário cadastrado com sucesso!');
        navigate('/users');
      } else {
        showToast.error(response.error || 'Erro ao cadastrar usuário');
      }
    } catch (error) {
      console.error('Erro ao cadastrar usuário:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao cadastrar usuário. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page-wrapper">
      <div className="register-page-container">
        {/* Header */}
        <div className="register-page-header">
          <button 
            onClick={() => navigate('/users')}
            className="register-page-back-button"
          >
            <ArrowLeft size={20} />
            <span>Voltar</span>
          </button>
          <h1 className="register-page-title">Cadastrar Novo Usuário</h1>
          <p className="register-page-subtitle">
            Cadastre usuários com perfil de Gestor ou Administrador. Colaboradores devem ser cadastrados no módulo de Colaboradores.
          </p>
        </div>

        {/* Form Card */}
        <div className="register-page-card modern-card">
          <form onSubmit={handleSubmit} className="register-page-form">
            {/* Nome */}
            <div className="register-page-field">
              <label htmlFor="register-nome" className="register-page-label">
                Nome
              </label>
              <div className="register-page-input-wrapper">
                <User className="register-page-input-icon" />
                <input
                  id="register-nome"
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Digite o nome do usuário"
                  required
                  disabled={isLoading}
                  className="register-page-input modern-input"
                />
              </div>
            </div>

            {/* Email */}
            <div className="register-page-field">
              <label htmlFor="register-email" className="register-page-label">
                Email
              </label>
              <div className="register-page-input-wrapper">
                <Mail className="register-page-input-icon" />
                <input
                  id="register-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="usuario@exemplo.com"
                  required
                  disabled={isLoading}
                  className="register-page-input modern-input"
                />
              </div>
            </div>

            {/* Senha */}
            <div className="register-page-field">
              <label htmlFor="register-senha" className="register-page-label">
                Senha
              </label>
              <div className="register-page-input-wrapper">
                <Lock className="register-page-input-icon" />
                <input
                  id="register-senha"
                  type="password"
                  value={formData.senha}
                  onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                  placeholder="Digite a senha"
                  required
                  minLength={6}
                  disabled={isLoading}
                  className="register-page-input modern-input"
                />
              </div>
              <p className="register-page-hint">Mínimo de 6 caracteres</p>
            </div>

            {/* Confirmar Senha */}
            <div className="register-page-field">
              <label htmlFor="register-confirmSenha" className="register-page-label">
                Confirmar Senha
              </label>
              <div className="register-page-input-wrapper">
                <Lock className="register-page-input-icon" />
                <input
                  id="register-confirmSenha"
                  type="password"
                  value={formData.confirmSenha}
                  onChange={(e) => setFormData({ ...formData, confirmSenha: e.target.value })}
                  placeholder="Confirme a senha"
                  required
                  minLength={6}
                  disabled={isLoading}
                  className="register-page-input modern-input"
                />
              </div>
            </div>

            {/* Perfil */}
            <div className="register-page-field">
              <label htmlFor="register-perfil" className="register-page-label">
                Perfil
              </label>
              <div className="register-page-select-wrapper">
                <Shield className="register-page-select-icon" />
                <select
                  id="register-perfil"
                  value={formData.perfil}
                  onChange={(e) => setFormData({ ...formData, perfil: e.target.value as 'ADMINISTRADOR' | 'GESTOR' })}
                  disabled={isLoading}
                  className="register-page-select modern-input"
                >
                  <option value="ADMINISTRADOR">Administrador</option>
                  <option value="GESTOR">Gestor</option>
                </select>
              </div>
              <p className="register-page-hint">
                Colaboradores devem ser cadastrados no módulo de Colaboradores
              </p>
            </div>

            {/* Buttons */}
            <div className="register-page-actions">
              <button
                type="button"
                onClick={() => navigate('/users')}
                disabled={isLoading}
                className="register-page-button-cancel"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="register-page-button-submit modern-button"
              >
                {isLoading ? (
                  <span className="register-page-button-content">
                    <svg className="register-page-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="register-page-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="register-page-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Cadastrando...
                  </span>
                ) : (
                  'Cadastrar'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
