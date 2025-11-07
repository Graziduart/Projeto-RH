import BaseApi, { ApiResponse } from './baseApi';

export interface ImportResult {
  success: boolean;
  total: number;
  imported: number;
  failed: number;
  errors?: Array<{
    row: number;
    message: string;
  }>;
}

/**
 * Serviço de API para Importação de Dados
 */
export class ImportApi extends BaseApi {
  /**
   * Importa dados de um arquivo
   * @param type - Tipo de dados a importar (colaboradores, candidatos, avaliacoes)
   * @param file - Arquivo para importar
   * @returns Promise com resultado da importação
   */
  async importData(type: string, file: File): Promise<ApiResponse<ImportResult>> {
    const formData = new FormData();
    formData.append('file', file);

    // Endpoint específico baseado no tipo
    const endpoint = `/import/${type}`;
    return this.requestFormData<ImportResult>(endpoint, formData);
  }

  /**
   * Obtém histórico de importações
   * @returns Promise com histórico de importações
   */
  async getImportHistory(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/import/history');
  }

  /**
   * Obtém template de importação
   * @param type - Tipo de template
   * @returns Promise com URL do template
   */
  async getTemplate(type: string): Promise<ApiResponse<{ url: string }>> {
    return this.request<{ url: string }>(`/import/template/${type}`);
  }

  /**
   * Valida dados antes de importar
   * @param type - Tipo de dados
   * @param file - Arquivo para validar
   * @returns Promise com resultado da validação
   */
  async validateData(type: string, file: File): Promise<ApiResponse<ImportResult>> {
    const formData = new FormData();
    formData.append('file', file);

    const endpoint = `/import/validate/${type}`;
    return this.requestFormData<ImportResult>(endpoint, formData);
  }
}

// Instância singleton
export const importApi = new ImportApi();
export default importApi;

