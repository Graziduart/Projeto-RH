/**
 * Arquivo centralizado para exportar todos os serviços de API
 * Mantém compatibilidade com código existente enquanto migra para módulos separados
 */

// Exportar tipos e interfaces
export type { ApiResponse } from './baseApi';
export type { 
  Colaborador, 
  CreateColaboradorData, 
  UpdateColaboradorData 
} from './colaboradoresApi';
export type { 
  Candidato, 
  CreateCandidatoData, 
  UpdateCandidatoData 
} from './candidatosApi';
export type { 
  ProcessoSeletivo, 
  CreateProcessoSeletivoData, 
  UpdateProcessoSeletivoData 
} from './processosSeletivosApi';
export type { 
  AvaliacaoDesempenho, 
  CreateAvaliacaoData, 
  UpdateAvaliacaoData 
} from './avaliacoesApi';
export type { DashboardData, AnalyticsData } from './analyticsApi';
export type { Report, ReportFilters } from './reportsApi';
export type { ImportResult } from './importApi';
export type { User, CreateUserData, UpdateUserData } from './userApi';

// Exportar APIs individuais
export { authApi, AuthApi } from './authApi';
export { colaboradoresApi, ColaboradoresApi } from './colaboradoresApi';
export { candidatosApi, CandidatosApi } from './candidatosApi';
export { processosSeletivosApi, ProcessosSeletivosApi } from './processosSeletivosApi';
export { avaliacoesApi, AvaliacoesApi } from './avaliacoesApi';
export { analyticsApi, AnalyticsApi } from './analyticsApi';
export { reportsApi, ReportsApi } from './reportsApi';
export { importApi, ImportApi } from './importApi';
export { userApi, UserApi } from './userApi';

// Exportar BaseApi para uso em módulos customizados
export { BaseApi } from './baseApi';

// Classe de compatibilidade - mantém interface antiga para migração gradual
import { authApi } from './authApi';
import { colaboradoresApi } from './colaboradoresApi';
import { candidatosApi } from './candidatosApi';
import { processosSeletivosApi } from './processosSeletivosApi';
import { avaliacoesApi } from './avaliacoesApi';
import { analyticsApi } from './analyticsApi';
import { reportsApi } from './reportsApi';
import { importApi } from './importApi';

/**
 * @deprecated Use os módulos específicos (authApi, colaboradoresApi, etc.)
 * Esta classe mantém compatibilidade com código existente
 */
class ApiService {
  // Auth methods
  async login(email: string, password: string) {
    return authApi.login(email, password);
  }

  async logout() {
    return authApi.logout();
  }

  async getCurrentUser() {
    return authApi.getCurrentUser();
  }

  // Colaboradores methods
  async getColaboradores() {
    return colaboradoresApi.getColaboradores();
  }

  async getColaborador(id: string) {
    return colaboradoresApi.getColaborador(id);
  }

  async createColaborador(data: any) {
    return colaboradoresApi.createColaborador(data);
  }

  async updateColaborador(id: string, data: any) {
    return colaboradoresApi.updateColaborador(id, data);
  }

  async deleteColaborador(id: string) {
    return colaboradoresApi.deleteColaborador(id);
  }

  // Processos Seletivos methods
  async getProcessosSeletivos() {
    return processosSeletivosApi.getProcessosSeletivos();
  }

  async getProcessoSeletivo(id: string) {
    return processosSeletivosApi.getProcessoSeletivo(id);
  }

  async createProcessoSeletivo(data: any) {
    return processosSeletivosApi.createProcessoSeletivo(data);
  }

  async updateProcessoSeletivo(id: string, data: any) {
    return processosSeletivosApi.updateProcessoSeletivo(id, data);
  }

  async deleteProcessoSeletivo(id: string) {
    return processosSeletivosApi.deleteProcessoSeletivo(id);
  }

  // Candidatos methods
  async getCandidatos() {
    return candidatosApi.getCandidatos();
  }

  async getCandidato(id: string) {
    return candidatosApi.getCandidato(id);
  }

  async createCandidato(data: any) {
    return candidatosApi.createCandidato(data);
  }

  async updateCandidato(id: string, data: any) {
    return candidatosApi.updateCandidato(id, data);
  }

  async deleteCandidato(id: string) {
    return candidatosApi.deleteCandidato(id);
  }

  // Avaliações methods
  async getAvaliacoes() {
    return avaliacoesApi.getAvaliacoes();
  }

  async getAvaliacao(id: string) {
    return avaliacoesApi.getAvaliacao(id);
  }

  async createAvaliacao(data: any) {
    return avaliacoesApi.createAvaliacao(data);
  }

  async updateAvaliacao(id: string, data: any) {
    return avaliacoesApi.updateAvaliacao(id, data);
  }

  async deleteAvaliacao(id: string) {
    return avaliacoesApi.deleteAvaliacao(id);
  }

  // Analytics methods
  async getAnalytics() {
    return analyticsApi.getAnalytics();
  }

  async getDashboardData() {
    return analyticsApi.getDashboardData();
  }

  // Reports methods
  async getReports() {
    return reportsApi.getReports();
  }

  async generateReport(type: string, filters: any) {
    return reportsApi.generateReport(type, filters);
  }

  // Import methods
  async importData(type: string, file: File) {
    return importApi.importData(type, file);
  }
}

// Instância singleton para compatibilidade
export const apiService = new ApiService();
export default apiService;
