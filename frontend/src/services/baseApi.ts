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
  private requestQueue: Map<string, Promise<any>> = new Map();
  private lastRequestTime: Map<string, number> = new Map();
  private rateLimitUntil: number = 0; // Timestamp até quando estamos em rate limit
  private readonly MIN_REQUEST_INTERVAL = 1000; // 1 segundo entre requisições do mesmo endpoint
  private readonly MAX_QUEUE_SIZE = 10; // Máximo de requisições na fila
  private readonly AUTH_ME_INTERVAL = 10000; // 10 segundos entre chamadas a /auth/me
  private readonly RATE_LIMIT_COOLDOWN = 60000; // 60 segundos de cooldown após rate limit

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
    
    // Verificar se estamos em cooldown de rate limit
    const now = Date.now();
    if (this.rateLimitUntil > now) {
      const waitTime = this.rateLimitUntil - now;
      console.warn(`Rate limit ativo. Aguardando ${Math.ceil(waitTime / 1000)} segundos...`);
      return {
        success: false,
        error: `Muitas requisições deste IP, tente novamente em ${Math.ceil(waitTime / 1000)} segundos.`,
      };
    }

    // Limpar fila se estiver muito grande (evitar memory leak)
    if (this.requestQueue.size > this.MAX_QUEUE_SIZE) {
      this.requestQueue.clear();
      console.warn('Fila de requisições limpa para evitar memory leak');
    }

    // Verificar se há uma requisição pendente para o mesmo endpoint
    const requestKey = `${options.method || 'GET'}:${endpoint}`;
    const existingRequest = this.requestQueue.get(requestKey);
    if (existingRequest) {
      return existingRequest;
    }

    // Rate limiting básico - evitar requisições muito frequentes ao mesmo endpoint
    const lastRequest = this.lastRequestTime.get(requestKey);
    
    // Intervalo especial para /auth/me (endpoint crítico que pode causar rate limit)
    const minInterval = endpoint === '/auth/me' ? this.AUTH_ME_INTERVAL : this.MIN_REQUEST_INTERVAL;
    
    if (lastRequest && (now - lastRequest) < minInterval) {
      const waitTime = minInterval - (now - lastRequest);
      console.warn(`Rate limiting: aguardando ${waitTime}ms antes de fazer requisição a ${endpoint}`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    this.lastRequestTime.set(requestKey, Date.now());
    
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

    // Criar promise para a requisição
    const requestPromise = (async () => {
      try {
        const response = await fetch(url, config);
        const data = await response.json();

        // Se receber 429 (Too Many Requests), ativar cooldown e não tentar refresh token
        if (response.status === 429) {
          // Ativar cooldown de rate limit
          this.rateLimitUntil = Date.now() + this.RATE_LIMIT_COOLDOWN;
          const errorMessage = data.error || data.message || 'Muitas requisições deste IP, tente novamente mais tarde.';
          console.error('Rate limit ativado:', errorMessage);
          throw new Error(errorMessage);
        }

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

              // Se receber rate limit no refresh, não tentar novamente
              if (refreshResponse.status === 429) {
                throw new Error(refreshData.error || refreshData.message || 'Muitas requisições deste IP, tente novamente mais tarde.');
              }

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

                // Se receber rate limit no retry, retornar erro
                if (retryResponse.status === 429) {
                  throw new Error(retryData.error || retryData.message || 'Muitas requisições deste IP, tente novamente mais tarde.');
                }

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
              // Se for erro de rate limiting, não limpar tokens
              if (refreshError instanceof Error && (refreshError.message.includes('Muitas requisições') || refreshError.message.includes('rate limit'))) {
                throw refreshError;
              }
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
          // Tentar capturar mensagem de erro de diferentes formatos
          const errorMessage = data.error || data.message || data.error?.message || 'Erro na requisição';
          throw new Error(errorMessage);
        }

        return data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        
        // Não logar erros de autenticação esperados (token inválido/expirado)
        // quando não há token ou quando é uma verificação inicial
        const isAuthError = errorMessage.includes('Token de acesso') || 
                           errorMessage.includes('inválido') || 
                           errorMessage.includes('expirado') ||
                           errorMessage.includes('expirada') ||
                           errorMessage.includes('não encontrado');
        
        if (!isAuthError || endpoint !== '/auth/me') {
          console.error('API Error:', error);
        }
        
        return {
          success: false,
          error: errorMessage,
        };
      } finally {
        // Remover da fila após completar
        this.requestQueue.delete(requestKey);
      }
    })();

    // Adicionar à fila
    this.requestQueue.set(requestKey, requestPromise);
    
    return requestPromise;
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
        // Tentar capturar mensagem de erro de diferentes formatos
        const errorMessage = data.error || data.message || data.error?.message || 'Erro na requisição';
        throw new Error(errorMessage);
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
    // Sempre buscar o token mais recente do storage compartilhado
    this.token = getSharedToken();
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

