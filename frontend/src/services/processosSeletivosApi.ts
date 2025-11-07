import BaseApi, { ApiResponse } from './baseApi';

export interface ProcessoSeletivo {
  id: string;
  tituloVaga: string;
  descricao: string;
  requisitos?: string;
  departamento?: string;
  salarioMin?: number;
  salarioMax?: number;
  status: 'ABERTO' | 'FECHADO' | 'CANCELADO';
  dataAbertura: string;
  dataFechamento?: string;
  ativo: boolean;
  empresaId: string;
  empresa?: {
    id: string;
    nomeFantasia: string;
  };
  candidatos?: any[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProcessoSeletivoData {
  tituloVaga: string;
  descricao: string;
  requisitos?: string;
  departamento?: string;
  salarioMin?: number;
  salarioMax?: number;
  empresaId?: string; // Opcional - backend obtém do usuário autenticado
}

export interface UpdateProcessoSeletivoData {
  tituloVaga?: string;
  descricao?: string;
  requisitos?: string;
  departamento?: string;
  salarioMin?: number;
  salarioMax?: number;
  status?: 'ABERTO' | 'FECHADO' | 'CANCELADO';
  dataFechamento?: string;
  ativo?: boolean;
}

/**
 * Serviço de API para Processos Seletivos
 */
export class ProcessosSeletivosApi extends BaseApi {
  /**
   * Lista todos os processos seletivos
   * @param filters - Filtros opcionais
   * @returns Promise com lista de processos seletivos
   */
  async getProcessosSeletivos(filters?: {
    page?: number;
    limit?: number;
    status?: string;
    departamento?: string;
    ativo?: boolean;
  }): Promise<ApiResponse<ProcessoSeletivo[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<ProcessoSeletivo[]>(`/processos-seletivos${query ? `?${query}` : ''}`);
  }

  /**
   * Obtém um processo seletivo por ID
   * @param id - ID do processo seletivo
   * @returns Promise com dados do processo seletivo
   */
  async getProcessoSeletivo(id: string): Promise<ApiResponse<ProcessoSeletivo>> {
    return this.request<ProcessoSeletivo>(`/processos-seletivos/${id}`);
  }

  /**
   * Cria um novo processo seletivo
   * @param data - Dados do processo seletivo
   * @returns Promise com processo seletivo criado
   */
  async createProcessoSeletivo(data: CreateProcessoSeletivoData): Promise<ApiResponse<ProcessoSeletivo>> {
    return this.request<ProcessoSeletivo>('/processos-seletivos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Atualiza um processo seletivo existente
   * @param id - ID do processo seletivo
   * @param data - Dados para atualização
   * @returns Promise com processo seletivo atualizado
   */
  async updateProcessoSeletivo(id: string, data: UpdateProcessoSeletivoData): Promise<ApiResponse<ProcessoSeletivo>> {
    return this.request<ProcessoSeletivo>(`/processos-seletivos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Remove um processo seletivo
   * @param id - ID do processo seletivo
   * @returns Promise com resposta da API
   */
  async deleteProcessoSeletivo(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/processos-seletivos/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Fecha um processo seletivo
   * @param id - ID do processo seletivo
   * @returns Promise com processo seletivo atualizado
   */
  async closeProcessoSeletivo(id: string): Promise<ApiResponse<ProcessoSeletivo>> {
    return this.updateProcessoSeletivo(id, {
      status: 'FECHADO',
      dataFechamento: new Date().toISOString(),
    });
  }
}

// Instância singleton
export const processosSeletivosApi = new ProcessosSeletivosApi();
export default processosSeletivosApi;


