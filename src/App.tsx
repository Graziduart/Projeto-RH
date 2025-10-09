import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './components/LoginPage';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { UserManagementPage } from './components/UserManagementPage';
import { EmployeesPage } from './components/EmployeesPage';
import { RecruitmentPage } from './components/RecruitmentPage';
import { PerformancePage } from './components/PerformancePage';
import { ReportsPage } from './components/ReportsPage';
import { DataImportPage } from './components/DataImportPage';

// Componente para proteger rotas que requerem autenticação
function ProtectedRoute({ children, isLoggedIn }: { children: React.ReactNode; isLoggedIn: boolean }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <Router>
      <Routes>
        {/* Rota de login */}
        <Route 
          path="/login" 
          element={
            isLoggedIn ? 
            <Navigate to="/dashboard" replace /> : 
            <LoginPage onLogin={handleLogin} />
          } 
        />
        
        {/* Rotas protegidas */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Dashboard">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Dashboard">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/users" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Gestão de Usuários">
                <UserManagementPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/employees" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Colaboradores">
                <EmployeesPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/recruitment" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Recrutamento">
                <RecruitmentPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/performance" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Avaliação de Performance">
                <PerformancePage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/reports" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Relatórios">
                <ReportsPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/import" 
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Layout onLogout={handleLogout} pageTitle="Importação de Dados">
                <DataImportPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        {/* Rota padrão - redireciona para dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}