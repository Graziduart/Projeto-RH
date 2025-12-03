import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { authApi } from '../services/api';

interface User {
  id: string;
  nome?: string;
  email: string;
  perfil: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  ativo?: boolean;
  ultimoLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshUserRef = React.useRef<Promise<void> | null>(null);
  const lastRefreshTimeRef = React.useRef<number>(0);
  const MIN_REFRESH_INTERVAL = 10000; // 10 segundos entre refreshes

  const isAuthenticated = !!user;

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await authApi.login(email, password);
      
      if (response.success && response.data) {
        setUser(response.data.usuario);
        return true;
      }
      
      // Mostrar erro específico se houver
      if (response.error) {
        console.error('Erro no login:', response.error);
        toast.error(response.error);
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao fazer login';
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    // Evitar múltiplas chamadas simultâneas
    if (isRefreshing || refreshUserRef.current) {
      return refreshUserRef.current;
    }

    // Rate limiting: evitar refreshes muito frequentes
    const now = Date.now();
    const timeSinceLastRefresh = now - lastRefreshTimeRef.current;
    if (timeSinceLastRefresh < MIN_REFRESH_INTERVAL) {
      const waitTime = MIN_REFRESH_INTERVAL - timeSinceLastRefresh;
      console.warn(`Aguardando ${waitTime}ms antes de fazer refresh novamente...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    const refreshPromise = (async () => {
      try {
        setIsRefreshing(true);
        lastRefreshTimeRef.current = Date.now();
        
        const response = await authApi.getCurrentUser();
        
        if (response.success && response.data) {
          setUser(response.data);
        } else {
          // Se o erro for de rate limiting, não limpar tokens, apenas não atualizar usuário
          if (response.error?.includes('Muitas requisições') || response.error?.includes('rate limit')) {
            console.warn('Rate limit atingido, mantendo usuário atual');
            // Manter o usuário atual se existir
            return;
          }
          
          // Se o erro for de token inválido/expirado, limpar tokens silenciosamente
          if (response.error?.includes('expirada') || 
              response.error?.includes('expirado') || 
              response.error?.includes('inválido') ||
              response.error?.includes('Token de acesso')) {
            authApi.clearToken();
            setUser(null);
            // Não logar erro - é comportamento esperado quando não há sessão válida
            return;
          }
          
          setUser(null);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        
        // Não logar erros de token inválido/expirado - é comportamento esperado
        if (errorMessage.includes('Token de acesso') || 
            errorMessage.includes('inválido') || 
            errorMessage.includes('expirado') ||
            errorMessage.includes('expirada')) {
          authApi.clearToken();
          setUser(null);
          return;
        }
        
        // Não limpar usuário se for erro de rate limiting
        if (!errorMessage.includes('Muitas requisições') && !errorMessage.includes('rate limit')) {
          // Apenas logar erros inesperados
          console.error('Refresh error:', error);
          setUser(null);
        }
      } finally {
        setIsRefreshing(false);
        refreshUserRef.current = null;
      }
    })();

    refreshUserRef.current = refreshPromise;
    return refreshPromise;
  };

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout | null = null;
    
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token && mounted) {
        // Aguardar um pouco antes de fazer o primeiro refresh para evitar rate limit
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (mounted) {
          await refreshUser();
        }
      }
      
      if (mounted) {
        setIsLoading(false);
      }
    };

    // Usar timeout para evitar chamadas imediatas
    timeoutId = setTimeout(() => {
      initAuth();
    }, 100);
    
    return () => {
      mounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

