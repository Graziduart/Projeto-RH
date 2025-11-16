import BaseApi, { ApiResponse } from './baseApi';

export interface AvaliacaoDesempenho {
  id: string;
  titulo: string;
  descricao?: string;
  competencias?: Array<{
    nome: string;
    peso: number;
  }>;
  dataInicio: string;
  dataFim: string;
  status: 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
  feedback?: string;
  nota?: number;
  observacoes?: string;
  ativo: boolean;
  empresaId: string;
  avaliadorId: string;
  avaliadoId: string;
  avaliador?: {
    id: string;
    nome: string;
  };
  avaliado?: {
    id: string;
    nome: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAvaliacaoData {
  titulo: string;
  descricao?: string;
  competencias?: Array<{
    nome: string;
    peso: number;
  }>;
  dataInicio: string;
  dataFim: string;
  empresaId: string;
  avaliadorId: string;
  avaliadoId: string;
}

export interface UpdateAvaliacaoData {
  titulo?: string;
  descricao?: string;
  competencias?: Array<{
    nome: string;
    peso: number;
  }>;
  dataInicio?: string;
  dataFim?: string;
  status?: 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';
  feedback?: string;
  nota?: number;
  observacoes?: string;
  ativo?: boolean;
}

/**
 * Serviço de API para Avaliações de Desempenho
 */
export class AvaliacoesApi extends BaseApi {
  /**
   * Lista todas as avaliações
   * @param filters - Filtros opcionais
   * @returns Promise com lista de avaliações
   */
  async getAvaliacoes(filters?: {
    page?: number;
    limit?: number;
    status?: string;
    avaliadoId?: string;
    avaliadorId?: string;
  }): Promise<ApiResponse<AvaliacaoDesempenho[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<AvaliacaoDesempenho[]>(`/avaliacoes${query ? `?${query}` : ''}`);
  }

  /**
   * Obtém uma avaliação por ID
   * @param id - ID da avaliação
   * @returns Promise com dados da avaliação
   */
  async getAvaliacao(id: string): Promise<ApiResponse<AvaliacaoDesempenho>> {
    return this.request<AvaliacaoDesempenho>(`/avaliacoes/${id}`);
  }

  /**
   * Cria uma nova avaliação
   * @param data - Dados da avaliação
   * @returns Promise com avaliação criada
   */
  async createAvaliacao(data: CreateAvaliacaoData): Promise<ApiResponse<AvaliacaoDesempenho>> {
    return this.request<AvaliacaoDesempenho>('/avaliacoes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Atualiza uma avaliação existente
   * @param id - ID da avaliação
   * @param data - Dados para atualização
   * @returns Promise com avaliação atualizada
   */
  async updateAvaliacao(id: string, data: UpdateAvaliacaoData): Promise<ApiResponse<AvaliacaoDesempenho>> {
    return this.request<AvaliacaoDesempenho>(`/avaliacoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Remove uma avaliação
   * @param id - ID da avaliação
   * @returns Promise com resposta da API
   */
  async deleteAvaliacao(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/avaliacoes/${id}`, {
      method: 'DELETE',
    });
  }
}

// Instância singleton
export const avaliacoesApi = new AvaliacoesApi();
export default avaliacoesApi;










