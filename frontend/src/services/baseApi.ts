const API_BASE_URL = 'http://localhost:3000/api';

// Instância compartilhada para sincronização de token entre módulos
let sharedToken: string | null = null;

/**
 * Atualiza o token compartilhado em todas as instâncias
 */
export function updateSharedToken(token: string | null): void {
  sharedToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

/**
 * Obtém o token compartilhado
 */
export function getSharedToken(): string | null {
  return sharedToken || localStorage.getItem('token');
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Classe base para serviços de API
 * Fornece funcionalidades comuns como gerenciamento de token e requisições HTTP
 */
export class BaseApi {
  protected baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    // Inicializar token compartilhado se ainda não foi inicializado
    if (sharedToken === null) {
      sharedToken = localStorage.getItem('token');
    }
    this.token = sharedToken;
  }

  /**
   * Método base para fazer requisições HTTP
   * @param endpoint - Endpoint da API (ex: '/auth/login')
   * @param options - Opções da requisição (method, body, headers, etc.)
   * @param retryOn401 - Se deve tentar renovar token em caso de 401 (default: true)
   * @returns Promise com a resposta da API
   */
  protected async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryOn401: boolean = true
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Atualizar token antes de fazer requisição
    this.token = getSharedToken();
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // Se receber 401 e tiver refresh token, tentar renovar
      if (response.status === 401 && retryOn401 && endpoint !== '/auth/refresh-token' && endpoint !== '/auth/login') {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (refreshToken) {
          try {
            // Tentar renovar o token
            const refreshResponse = await fetch(`${this.baseURL}/auth/refresh-token`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ refreshToken }),
            });

            const refreshData = await refreshResponse.json();

            if (refreshResponse.ok && refreshData.success && refreshData.data) {
              // Atualizar tokens
              const newAccessToken = refreshData.data.accessToken;
              const newRefreshToken = refreshData.data.refreshToken || refreshToken;
              
              this.setToken(newAccessToken);
              localStorage.setItem('refreshToken', newRefreshToken);
              
              // Tentar a requisição original novamente com o novo token
              const retryConfig: RequestInit = {
                ...config,
                headers: {
                  ...config.headers,
                  Authorization: `Bearer ${newAccessToken}`,
                },
              };

              const retryResponse = await fetch(url, retryConfig);
              const retryData = await retryResponse.json();

              if (!retryResponse.ok) {
                throw new Error(retryData.error || 'Erro na requisição após renovar token');
              }

              return retryData;
            } else {
              // Refresh token inválido ou expirado - limpar tokens
              this.clearToken();
              throw new Error('Sessão expirada. Por favor, faça login novamente.');
            }
          } catch (refreshError) {
            // Erro ao renovar token - limpar tokens
            this.clearToken();
            throw new Error('Sessão expirada. Por favor, faça login novamente.');
          }
        } else {
          // Não há refresh token - limpar e retornar erro
          this.clearToken();
          throw new Error(data.error || 'Token de acesso expirado');
        }
      }

      if (!response.ok) {
        throw new Error(data.error || 'Erro na requisição');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  }

  /**
   * Método para requisições com FormData (upload de arquivos)
   * @param endpoint - Endpoint da API
   * @param formData - FormData com os dados
   * @returns Promise com a resposta da API
   */
  protected async requestFormData<T>(
    endpoint: string,
    formData: FormData
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Atualizar token antes de fazer requisição
    this.token = getSharedToken();
    
    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Não definir Content-Type para FormData - o browser define automaticamente com boundary
      },
      body: formData,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro na requisição');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  }

  /**
   * Define o token de autenticação
   * @param token - Token JWT
   */
  setToken(token: string | null): void {
    this.token = token;
    updateSharedToken(token);
  }

  /**
   * Obtém o token atual
   * @returns Token JWT ou null
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * Remove o token (logout)
   */
  clearToken(): void {
    this.token = null;
    updateSharedToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }

  /**
   * Atualiza o token a partir do localStorage
   */
  refreshTokenFromStorage(): void {
    this.token = getSharedToken();
  }

  /**
   * Obtém a URL base da API
   */
  getBaseURL(): string {
    return this.baseURL;
  }
}

export default BaseApi;

