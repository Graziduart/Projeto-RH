import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/LoginPage';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { UserManagementPage } from './components/UserManagementPage';
import { RegisterUserPage } from './components/RegisterUserPage';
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

// Componente para rota de login
function LoginRoute() {
  const { isAuthenticated, login } = useAuth();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <LoginPage onLogin={login} />;
}

// Componente para rotas com layout
function LayoutRoute({ children, pageTitle }: { children: React.ReactNode; pageTitle: string }) {
  const { logout } = useAuth();
  
  return (
    <Layout onLogout={logout} pageTitle={pageTitle}>
      {children}
    </Layout>
  );
}

function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Rota de login */}
        <Route 
          path="/login" 
          element={<LoginRoute />} 
        />
        
        {/* Rotas protegidas */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Dashboard">
                <Dashboard />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Dashboard">
                <Dashboard />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Gestão de Usuários">
                <UserManagementPage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/register-user" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Cadastrar Usuário">
                <RegisterUserPage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/employees" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Colaboradores">
                <EmployeesPage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/recruitment" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Recrutamento">
                <RecruitmentPage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/performance" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Avaliação de Performance">
                <PerformancePage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/reports" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Relatórios">
                <ReportsPage />
              </LayoutRoute>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/import" 
          element={
            <ProtectedRoute>
              <LayoutRoute pageTitle="Importação de Dados">
                <DataImportPage />
              </LayoutRoute>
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