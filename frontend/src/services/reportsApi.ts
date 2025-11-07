import BaseApi, { ApiResponse } from './baseApi';

export interface Report {
  id: string;
  tipo: string;
  nome: string;
  dataGeracao: string;
  url?: string;
  filtros?: Record<string, any>;
}

export interface ReportFilters {
  tipo?: string;
  dataInicio?: string;
  dataFim?: string;
  departamento?: string;
  empresaId?: string;
  [key: string]: any;
}

/**
 * Serviço de API para Relatórios
 */
export class ReportsApi extends BaseApi {
  /**
   * Lista todos os relatórios
   * @param filters - Filtros opcionais
   * @returns Promise com lista de relatórios
   */
  async getReports(filters?: {
    page?: number;
    limit?: number;
    tipo?: string;
  }): Promise<ApiResponse<Report[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request<Report[]>(`/reports${query ? `?${query}` : ''}`);
  }

  /**
   * Gera um novo relatório
   * @param type - Tipo de relatório
   * @param filters - Filtros para o relatório
   * @returns Promise com relatório gerado
   */
  async generateReport(type: string, filters: ReportFilters): Promise<ApiResponse<Report>> {
    return this.request<Report>('/reports/generate', {
      method: 'POST',
      body: JSON.stringify({ type, filters }),
    });
  }

  /**
   * Obtém um relatório por ID
   * @param id - ID do relatório
   * @returns Promise com dados do relatório
   */
  async getReport(id: string): Promise<ApiResponse<Report>> {
    return this.request<Report>(`/reports/${id}`);
  }

  /**
   * Baixa um relatório
   * @param id - ID do relatório
   * @param format - Formato do relatório (pdf, excel, csv)
   * @returns Promise com URL ou dados do arquivo
   */
  async downloadReport(id: string, format: 'pdf' | 'excel' | 'csv' = 'pdf'): Promise<ApiResponse<{ url: string }>> {
    return this.request<{ url: string }>(`/reports/${id}/download?format=${format}`);
  }
}

// Instância singleton
export const reportsApi = new ReportsApi();
export default reportsApi;


