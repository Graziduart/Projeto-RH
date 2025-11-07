import BaseApi, { ApiResponse } from './baseApi';

// Interface que corresponde ao que o backend realmente retorna
export interface BackendDashboardData {
  colaboradores: {
    total: number;
    ativos: number;
    inativos: number;
    taxaAtivacao: number;
    taxaInativacao: number;
  };
  recrutamento: {
    total: number;
    porStatus: {
      abertos: number;
      fechados: number;
      cancelados: number;
    };
    porCandidatos: {
      comCandidatos: number;
      semCandidatos: number;
    };
    candidatos: {
      total: number;
      ativos: number;
      contratados: number;
    };
    tempoMedioContratacao: number;
    eficienciaRecrutamento: number;
  };
  desempenho: {
    distribuicao: Record<string, number>;
    mediaNotas: number;
    totalAvaliacoes: number;
    conceitos: Record<string, number>;
  };
  turnover: {
    periodo: number;
    totalColaboradores: number;
    demissoes: number;
    admissoes: number;
    taxaTurnover: number;
    taxaAdmissao: number;
    colaboradoresPorMes: Record<string, number>;
    tendencia: string;
  };
  resumo: {
    totalColaboradores: number;
    colaboradoresAtivos: number;
    taxaTurnover: number;
    mediaNotas: number;
    processosAtivos: number;
    candidatosAtivos: number;
  };
  engajamento?: {
    participacaoAvaliacoes: number;
    engajamentoUsuarios: any;
    satisfacaoMedia: number;
    colaboradoresAtivos: number;
    totalColaboradores: number;
    taxaEngajamento: number;
  };
}

// Interface simplificada para o frontend
export interface DashboardData {
  totalColaboradores: number;
  taxaTurnover: number;
  tempoMedioContratacao: number;
  indiceEngajamento: number;
  processosSeletivosAtivos: number;
  candidatosEmAvaliacao: number;
  avaliacoesPendentes: number;
  relatoriosGerados: number;
  recentActivities?: Array<{
    id: number;
    action: string;
    description: string;
    time: string;
  }>;
}

export interface AnalyticsData {
  colaboradores: {
    total: number;
    porDepartamento: Array<{
      departamento: string;
      total: number;
    }>;
    porCargo: Array<{
      cargo: string;
      total: number;
    }>;
  };
  processosSeletivos: {
    total: number;
    porStatus: Array<{
      status: string;
      total: number;
    }>;
  };
  avaliacoes: {
    total: number;
    porStatus: Array<{
      status: string;
      total: number;
    }>;
    mediaGeral: number;
  };
}

/**
 * Serviço de API para Analytics
 */
export class AnalyticsApi extends BaseApi {
  /**
   * Obtém dados do dashboard
   * @returns Promise com dados do dashboard (estrutura do backend)
   */
  async getDashboardData(): Promise<ApiResponse<BackendDashboardData>> {
    return this.request<BackendDashboardData>('/analytics/dashboard');
  }

  /**
   * Obtém dados de analytics gerais
   * @param filters - Filtros opcionais (período, empresa, etc.)
   * @returns Promise com dados de analytics
   */
  async getAnalytics(filters?: {
    periodo?: string;
    empresaId?: string;
  }): Promise<ApiResponse<AnalyticsData>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<AnalyticsData>(`/analytics${query ? `?${query}` : ''}`);
  }
}

// Instância singleton
export const analyticsApi = new AnalyticsApi();
export default analyticsApi;

