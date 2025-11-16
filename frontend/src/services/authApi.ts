import BaseApi, { ApiResponse } from './baseApi';

interface LoginResponse {
  usuario: {
    id: string;
    email: string;
    perfil: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
    colaborador?: {
      id: string;
      nome: string;
      cargo: string;
      departamento: string;
      empresa?: {
        id: string;
        nomeFantasia: string;
      };
    };
  };
  accessToken: string;
  refreshToken: string;
}

interface User {
  id: string;
  email: string;
  perfil: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  colaborador?: {
    id: string;
    nome: string;
    cargo: string;
    departamento: string;
    empresa?: {
      id: string;
      nomeFantasia: string;
      razaoSocial?: string;
    };
  };
  empresa?: {
    id: string;
    nomeFantasia: string;
    razaoSocial?: string;
  };
}

/**
 * Serviço de API para autenticação
 */
export class AuthApi extends BaseApi {
  /**
   * Realiza login do usuário
   * @param email - Email do usuário
   * @param password - Senha do usuário
   * @returns Promise com dados do usuário e tokens
   */
  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    try {
      const url = `${this.baseURL}/auth/login`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, senha: password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || data.message || 'Erro ao fazer login',
        };
      }

      // Login bem-sucedido
      if (data.success && data.data) {
        const accessToken = data.data.accessToken;
        const refreshToken = data.data.refreshToken || '';
        
        // Atualizar token em todas as instâncias
        this.setToken(accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        // Garantir que todas as APIs compartilhem o mesmo token
        this.refreshTokenFromStorage();
      }

      return data;
    } catch (error) {
      console.error('Erro ao conectar com o servidor:', error);
      return {
        success: false,
        error: 'Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:3000',
      };
    }
  }

  /**
   * Realiza logout do usuário
   * @returns Promise com resposta da API
   */
  async logout(): Promise<ApiResponse<void>> {
    const response = await this.request<void>('/auth/logout', {
      method: 'POST',
    });

    this.clearToken();

    return response;
  }

  /**
   * Obtém o usuário atual autenticado
   * @returns Promise com dados do usuário
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await this.request<User>('/auth/me');
      
      // Validar e normalizar dados do usuário
      if (response.success && response.data) {
        // Garantir que a estrutura está correta
        const user = response.data;
        
        // Se não tiver colaborador mas tiver empresa, criar estrutura mínima
        if (!user.colaborador && user.empresa) {
          return {
            ...response,
            data: {
              ...user,
              colaborador: undefined,
            }
          };
        }
      }
      
      return response;
    } catch (error) {
      console.error('Erro ao buscar usuário atual:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro ao buscar usuário' 
      };
    }
  }

  /**
   * Renova o token de acesso usando refresh token
   * @param refreshToken - Refresh token
   * @returns Promise com novos tokens
   */
  async refreshToken(refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    return this.request('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  /**
   * Solicita recuperação de senha - retorna perguntas de segurança
   * @param email - Email do usuário
   * @returns Promise com perguntas de segurança e sessionToken
   */
  async forgotPassword(email: string): Promise<ApiResponse<{ 
    message: string; 
    sessionToken: string; 
    perguntaAtual: { tipo: string; pergunta: string; placeholder: string };
    perguntasDisponiveis: Array<{ tipo: string; pergunta: string; placeholder: string }>;
  }>> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Valida resposta de segurança
   * @param sessionToken - Token de sessão
   * @param tipoPergunta - Tipo da pergunta (cpf ou dataNascimento)
   * @param resposta - Resposta do usuário
   * @returns Promise com resetToken
   */
  async validateSecurityAnswer(
    sessionToken: string, 
    tipoPergunta: 'cpf' | 'dataNascimento', 
    resposta: string
  ): Promise<ApiResponse<{ message: string; resetToken: string }>> {
    return this.request('/auth/validate-security-answer', {
      method: 'POST',
      body: JSON.stringify({ sessionToken, tipoPergunta, resposta }),
    });
  }

  /**
   * Reseta a senha usando token
   * @param token - Token de recuperação
   * @param senha - Nova senha
   * @returns Promise com resposta da API
   */
  async resetPassword(token: string, novaSenha: string): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, senha: novaSenha }),
    });
  }

  /**
   * Altera a senha do usuário autenticado
   * @param senhaAtual - Senha atual
   * @param novaSenha - Nova senha
   * @returns Promise com resposta da API
   */
  async changePassword(senhaAtual: string, novaSenha: string): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ senhaAtual, novaSenha }),
    });
  }
}

// Instância singleton
export const authApi = new AuthApi();
export default authApi;

