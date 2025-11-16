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
   * Gera um novo relatório e faz download do arquivo
   * @param type - Tipo de relatório
   * @param filters - Filtros para o relatório
   * @returns Promise com sucesso do download
   */
  async generateReport(type: string, filters: ReportFilters): Promise<ApiResponse<{ downloaded: boolean }>> {
    try {
      const url = `${this.baseURL}/reports/generate`;
      const token = this.getToken();
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ type, filters }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro ao gerar relatório' }));
        throw new Error(errorData.error || 'Erro ao gerar relatório');
      }

      // Verificar se a resposta é um arquivo (binário)
      const contentType = response.headers.get('content-type');
      if (contentType && (contentType.includes('application/pdf') || contentType.includes('spreadsheet'))) {
        // Fazer download do arquivo
        const blob = await response.blob();
        const contentDisposition = response.headers.get('content-disposition');
        let filename = 'relatorio.xlsx';
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }

        // Criar link temporário para download
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);

        return {
          success: true,
          data: { downloaded: true },
        };
      } else {
        // Se não for arquivo, tentar ler como JSON
        const data = await response.json();
        return data;
      }
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao gerar relatório',
      };
    }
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










