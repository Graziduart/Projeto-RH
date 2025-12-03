import BaseApi, { ApiResponse } from './baseApi';

export interface Candidato {
  id: string;
  nome: string;
  email: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  curriculoPath?: string;
  status: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO';
  observacoes?: string;
  dataInscricao: string;
  ativo: boolean;
  processoSeletivoId: string;
  processoSeletivo?: {
    id: string;
    tituloVaga: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCandidatoData {
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  telefone?: string;
  status?: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO';
  observacoes?: string;
  processoSeletivoId: string;
}

export interface UpdateCandidatoData {
  nome?: string;
  email?: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  status?: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO';
  observacoes?: string;
  ativo?: boolean;
}

/**
 * Serviço de API para Candidatos
 */
export class CandidatosApi extends BaseApi {
  /**
   * Lista todos os candidatos
   * @param filters - Filtros opcionais
   * @returns Promise com lista de candidatos
   */
  async getCandidatos(filters?: {
    page?: number;
    limit?: number;
    status?: string;
    processoSeletivoId?: string;
  }): Promise<ApiResponse<Candidato[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<Candidato[]>(`/candidatos${query ? `?${query}` : ''}`);
  }

  /**
   * Obtém um candidato por ID
   * @param id - ID do candidato
   * @returns Promise com dados do candidato
   */
  async getCandidato(id: string): Promise<ApiResponse<Candidato>> {
    return this.request<Candidato>(`/candidatos/${id}`);
  }

  /**
   * Cria um novo candidato
   * @param data - Dados do candidato
   * @returns Promise com candidato criado
   */
  async createCandidato(data: CreateCandidatoData): Promise<ApiResponse<Candidato>> {
    return this.request<Candidato>('/candidatos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Atualiza um candidato existente
   * @param id - ID do candidato
   * @param data - Dados para atualização
   * @returns Promise com candidato atualizado
   */
  async updateCandidato(id: string, data: UpdateCandidatoData): Promise<ApiResponse<Candidato>> {
    return this.request<Candidato>(`/candidatos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Remove um candidato
   * @param id - ID do candidato
   * @returns Promise com resposta da API
   */
  async deleteCandidato(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/candidatos/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Atualiza o status de um candidato
   * @param id - ID do candidato
   * @param status - Novo status
   * @returns Promise com candidato atualizado
   */
  async updateStatus(id: string, status: Candidato['status']): Promise<ApiResponse<Candidato>> {
    return this.updateCandidato(id, { status });
  }
}

// Instância singleton
export const candidatosApi = new CandidatosApi();
export default candidatosApi;













