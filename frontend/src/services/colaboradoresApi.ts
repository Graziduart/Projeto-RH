import BaseApi, { ApiResponse } from './baseApi';

export interface Colaborador {
  id: string;
  nome: string;
  cpf: string;
  dataNascimento: string;
  cargo: string;
  departamento?: string;
  salario?: number;
  dataAdmissao: string;
  dataDemissao?: string;
  ativo: boolean;
  empresa?: {
    id: string;
    nomeFantasia: string;
  };
  usuario?: {
    id: string;
    email: string;
    perfil: string;
    ultimoLogin?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateColaboradorData {
  nome: string;
  cpf: string;
  dataNascimento: string;
  cargo: string;
  departamento?: string;
  salario?: number;
  dataAdmissao: string;
  empresaId: string;
}

export interface UpdateColaboradorData {
  nome?: string;
  cpf?: string;
  dataNascimento?: string;
  cargo?: string;
  departamento?: string;
  salario?: number;
  dataAdmissao?: string;
  dataDemissao?: string;
  ativo?: boolean;
}

/**
 * Serviço de API para Colaboradores
 */
export class ColaboradoresApi extends BaseApi {
  /**
   * Lista todos os colaboradores
   * @param filters - Filtros opcionais (página, limite, etc.)
   * @returns Promise com lista de colaboradores
   */
  async getColaboradores(filters?: {
    page?: number;
    limit?: number;
    search?: string;
    departamento?: string;
    ativo?: boolean;
  }): Promise<ApiResponse<Colaborador[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<Colaborador[]>(`/colaboradores${query ? `?${query}` : ''}`);
  }

  /**
   * Obtém um colaborador por ID
   * @param id - ID do colaborador
   * @returns Promise com dados do colaborador
   */
  async getColaborador(id: string): Promise<ApiResponse<Colaborador>> {
    return this.request<Colaborador>(`/colaboradores/${id}`);
  }

  /**
   * Cria um novo colaborador
   * @param data - Dados do colaborador
   * @returns Promise com colaborador criado
   */
  async createColaborador(data: CreateColaboradorData): Promise<ApiResponse<Colaborador>> {
    return this.request<Colaborador>('/colaboradores', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Atualiza um colaborador existente
   * @param id - ID do colaborador
   * @param data - Dados para atualização
   * @returns Promise com colaborador atualizado
   */
  async updateColaborador(id: string, data: UpdateColaboradorData): Promise<ApiResponse<Colaborador>> {
    return this.request<Colaborador>(`/colaboradores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Demite um colaborador (marca como inativo e registra data de demissão)
   * @param id - ID do colaborador
   * @param dataDemissao - Data da demissão (opcional)
   * @returns Promise com colaborador atualizado
   */
  async demitirColaborador(id: string, dataDemissao?: string): Promise<ApiResponse<Colaborador>> {
    return this.request<Colaborador>(`/colaboradores/${id}/demitir`, {
      method: 'PUT',
      body: JSON.stringify({ dataDemissao }),
    });
  }

  /**
   * Remove um colaborador
   * @param id - ID do colaborador
   * @returns Promise com resposta da API (message vem no nível raiz)
   */
  async deleteColaborador(id: string): Promise<ApiResponse<void> & { message?: string }> {
    return this.request<void>(`/colaboradores/${id}`, {
      method: 'DELETE',
    }) as Promise<ApiResponse<void> & { message?: string }>;
  }

  /**
   * Ativa/desativa um colaborador
   * @param id - ID do colaborador
   * @param ativo - Status ativo/inativo
   * @returns Promise com colaborador atualizado
   */
  async toggleStatus(id: string, ativo: boolean): Promise<ApiResponse<Colaborador>> {
    return this.updateColaborador(id, { ativo });
  }

  /**
   * Alterna o status ativo/inativo de um colaborador (toggle)
   * @param id - ID do colaborador
   * @returns Promise com colaborador atualizado
   */
  async toggleActive(id: string): Promise<ApiResponse<Colaborador>> {
    // Primeiro buscar o colaborador para obter o status atual
    const colaboradorResponse = await this.getColaborador(id);
    if (!colaboradorResponse.success || !colaboradorResponse.data) {
      return {
        success: false,
        error: 'Colaborador não encontrado',
      };
    }
    
    // Fazer o toggle (inverter o status)
    const novoStatus = !colaboradorResponse.data.ativo;
    
    return this.request<Colaborador>(`/colaboradores/${id}/toggle-active`, {
      method: 'PUT',
      body: JSON.stringify({ ativo: novoStatus }),
    });
  }
}

// Instância singleton
export const colaboradoresApi = new ColaboradoresApi();
export default colaboradoresApi;


