import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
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
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D1B2A] mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, login, logout } = useAuth();

  return (
    <Router>
      <Routes>
        {/* Rota de login */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? 
            <Navigate to="/dashboard" replace /> : 
            <LoginPage onLogin={login} />
          } 
        />
        
        {/* Rotas protegidas */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Dashboard">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Dashboard">
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Gestão de Usuários">
                <UserManagementPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/employees" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Colaboradores">
                <EmployeesPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/recruitment" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Recrutamento">
                <RecruitmentPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/performance" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Avaliação de Performance">
                <PerformancePage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/reports" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Relatórios">
                <ReportsPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/import" 
          element={
            <ProtectedRoute>
              <Layout onLogout={logout} pageTitle="Importação de Dados">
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

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}