import BaseApi, { ApiResponse } from './baseApi';

export interface User {
  id: string;
  nome?: string;
  email: string;
  perfil: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  ativo: boolean;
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
  createdAt?: string;
  updatedAt?: string;
  ultimoLogin?: string;
}

export interface CreateUserData {
  nome?: string;
  email: string;
  senha: string;
  perfil: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  colaboradorId?: string;
  // Campos do colaborador (obrigatórios quando não há colaboradorId)
  cpf?: string;
  dataNascimento?: string;
  dataAdmissao?: string;
}

export interface UpdateUserData {
  nome?: string;
  email?: string;
  perfil?: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  ativo?: boolean;
  colaboradorId?: string;
}

/**
 * Serviço de API para Usuários
 */
export class UserApi extends BaseApi {
  /**
   * Lista todos os usuários
   * @param filters - Filtros opcionais
   * @returns Promise com lista de usuários
   */
  async getUsers(filters?: {
    page?: number;
    limit?: number;
    search?: string;
    perfil?: string;
    ativo?: boolean;
  }): Promise<ApiResponse<User[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<User[]>(`/users${query ? `?${query}` : ''}`);
  }

  /**
   * Obtém um usuário por ID
   * @param id - ID do usuário
   * @returns Promise com dados do usuário
   */
  async getUser(id: string): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${id}`);
  }

  /**
   * Cria um novo usuário
   * @param data - Dados do usuário
   * @returns Promise com usuário criado
   */
  async createUser(data: CreateUserData): Promise<ApiResponse<User>> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Atualiza um usuário existente
   * @param id - ID do usuário
   * @param data - Dados para atualização
   * @returns Promise com usuário atualizado
   */
  async updateUser(id: string, data: UpdateUserData): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Remove um usuário
   * @param id - ID do usuário
   * @returns Promise com resposta da API
   */
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Ativa/Desativa um usuário
   * @param id - ID do usuário
   * @returns Promise com resposta da API
   */
  async toggleActive(id: string): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${id}/toggle-active`, {
      method: 'PUT',
    });
  }
}

// Instância singleton
export const userApi = new UserApi();
export default userApi;







