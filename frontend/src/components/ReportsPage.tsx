import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { reportsApi } from '../services/api';

interface ReportFilter {
  type: string;
  period: string;
  department: string;
  startDate: string;
  endDate: string;
}

interface ReportResult {
  title: string;
  description: string;
  data: any[];
  totalRecords: number;
}

const reportTypes = [
  { value: 'employees', label: 'Relatório de Colaboradores' },
  { value: 'recruitment', label: 'Relatório de Recrutamento' },
  { value: 'performance', label: 'Relatório de Performance' },
  { value: 'payroll', label: 'Relatório de Folha de Pagamento' },
  { value: 'turnover', label: 'Relatório de Turnover' }
];

const departments = [
  { value: 'all', label: 'Todos os Departamentos' },
  { value: 'ti', label: 'TI' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'vendas', label: 'Vendas' },
  { value: 'rh', label: 'Recursos Humanos' },
  { value: 'financeiro', label: 'Financeiro' }
];

const periods = [
  { value: 'current-month', label: 'Mês Atual' },
  { value: 'last-month', label: 'Mês Anterior' },
  { value: 'current-quarter', label: 'Trimestre Atual' },
  { value: 'last-quarter', label: 'Trimestre Anterior' },
  { value: 'current-year', label: 'Ano Atual' },
  { value: 'custom', label: 'Período Personalizado' }
];

export function ReportsPage() {
  const [currentTab, setCurrentTab] = useState('generate');
  const [filters, setFilters] = useState<ReportFilter>({
    type: '',
    period: '',
    department: '',
    startDate: '',
    endDate: ''
  });
  const [reportResult, setReportResult] = useState<ReportResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    if (!filters.type) {
      alert('Por favor, selecione um tipo de relatório');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Gerar relatório via API
      const reportFilters = {
        tipo: filters.type,
        periodo: filters.period,
        departamento: filters.department,
        dataInicio: filters.startDate || undefined,
        dataFim: filters.endDate || undefined,
      };

      // Para relatórios, vamos fazer download direto
      // O backend retorna arquivo binário, então precisamos ajustar
      const response = await reportsApi.generateReport(filters.type, reportFilters);
      
      if (response.success && response.data) {
        // Se a API retornar dados, usar
        setReportResult({
          title: `Relatório de ${filters.type}`,
          description: `Relatório gerado com sucesso`,
          data: Array.isArray(response.data) ? response.data : [],
          totalRecords: Array.isArray(response.data) ? response.data.length : 0
        });
        setCurrentTab('view');
      } else {
        alert('Erro ao gerar relatório: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('Erro ao gerar relatório. Verifique o console para mais detalhes.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMockReportData = (type: string): ReportResult => {
    switch (type) {
      case 'employees':
        return {
          title: 'Relatório de Colaboradores',
          description: 'Dados gerais dos colaboradores ativos',
          data: [
            { departamento: 'TI', ativos: 45, inativos: 3, total: 48 },
            { departamento: 'Marketing', ativos: 12, inativos: 1, total: 13 },
            { departamento: 'Vendas', ativos: 28, inativos: 2, total: 30 },
            { departamento: 'RH', ativos: 8, inativos: 0, total: 8 }
          ],
          totalRecords: 99
        };
      case 'recruitment':
        return {
          title: 'Relatório de Recrutamento',
          description: 'Estatísticas de processos seletivos',
          data: [
            { mes: 'Janeiro', vagas: 5, candidatos: 45, contratacoes: 3 },
            { mes: 'Fevereiro', vagas: 8, candidatos: 67, contratacoes: 5 },
            { mes: 'Março', vagas: 6, candidatos: 52, contratacoes: 4 },
            { mes: 'Abril', vagas: 12, candidatos: 89, contratacoes: 8 }
          ],
          totalRecords: 4
        };
      case 'performance':
        return {
          title: 'Relatório de Performance',
          description: 'Resultados das avaliações de desempenho',
          data: [
            { departamento: 'TI', media: 8.5, avaliados: 45, pendentes: 2 },
            { departamento: 'Marketing', media: 8.8, avaliados: 12, pendentes: 0 },
            { departamento: 'Vendas', media: 7.9, avaliados: 25, pendentes: 3 },
            { departamento: 'RH', media: 9.1, avaliados: 8, pendentes: 0 }
          ],
          totalRecords: 90
        };
      case 'turnover':
        return {
          title: 'Relatório de Turnover',
          description: 'Análise de rotatividade de pessoal',
          data: [
            { mes: 'Janeiro', admissoes: 3, demissoes: 1, turnover: '2.1%' },
            { mes: 'Fevereiro', admissoes: 5, demissoes: 2, turnover: '3.8%' },
            { mes: 'Março', admissoes: 4, demissoes: 3, turnover: '4.2%' },
            { mes: 'Abril', admissoes: 8, demissoes: 2, turnover: '2.8%' }
          ],
          totalRecords: 4
        };
      default:
        return {
          title: 'Relatório Personalizado',
          description: 'Dados personalizados conforme filtros aplicados',
          data: [],
          totalRecords: 0
        };
    }
  };

  const handleExport = async (format: 'pdf' | 'excel') => {
    if (!filters.type) {
      alert('Por favor, selecione um tipo de relatório');
      return;
    }

    try {
      // Construir URL de download baseado no tipo
      const reportType = filters.type;
      const formatUpper = format.toUpperCase();
      const endpoint = `/reports/${reportType}/${format}`;
      
      // Criar link de download
      const token = localStorage.getItem('token');
      const url = `http://localhost:3000/api${endpoint}?${new URLSearchParams({
        periodo: filters.period || '',
        departamento: filters.department || '',
      }).toString()}`;
      
      // Fazer download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `relatorio-${reportType}.${format}`);
      if (token) {
        // Adicionar token ao header seria melhor, mas para download direto:
        link.setAttribute('target', '_blank');
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      alert('Erro ao exportar relatório. Verifique o console para mais detalhes.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Relatórios</h1>
          <p className="text-gray-600">Gere e visualize relatórios do sistema</p>
        </div>
      </div>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="generate">Gerar Relatório</TabsTrigger>
          <TabsTrigger value="view" disabled={!reportResult}>Visualizar</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Filtros do Relatório</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Report Type */}
              <div className="space-y-2">
                <Label>Tipo de Relatório</Label>
                <Select
                  value={filters.type}
                  onValueChange={(value) => setFilters({ ...filters, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de relatório" />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Period and Department */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Período</Label>
                  <Select
                    value={filters.period}
                    onValueChange={(value) => setFilters({ ...filters, period: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o período" />
                    </SelectTrigger>
                    <SelectContent>
                      {periods.map((period) => (
                        <SelectItem key={period.value} value={period.value}>
                          {period.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Departamento</Label>
                  <Select
                    value={filters.department}
                    onValueChange={(value) => setFilters({ ...filters, department: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o departamento" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.value} value={dept.value}>
                          {dept.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Custom Date Range */}
              {filters.period === 'custom' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Data Inicial</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={filters.startDate}
                      onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Data Final</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={filters.endDate}
                      onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* Generate Button */}
              <div className="flex justify-end">
                <Button
                  onClick={handleGenerateReport}
                  disabled={isGenerating}
                  className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Gerando...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 mr-2" />
                      Gerar Relatório
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="view" className="space-y-6">
          {reportResult && (
            <>
              {/* Report Header */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{reportResult.title}</CardTitle>
                      <p className="text-gray-600 mt-1">{reportResult.description}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Total de registros: {reportResult.totalRecords}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => handleExport('pdf')}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleExport('excel')}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Excel
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Report Data */}
              <Card>
                <CardHeader>
                  <CardTitle>Dados do Relatório</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          {reportResult.data.length > 0 && Object.keys(reportResult.data[0]).map((key) => (
                            <th key={key} className="text-left p-3 font-medium text-gray-700 capitalize">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {reportResult.data.map((row, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            {Object.values(row).map((value, colIndex) => (
                              <td key={colIndex} className="p-3 text-gray-600">
                                {String(value)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Report Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Resumo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{reportResult.totalRecords}</p>
                      <p className="text-sm text-blue-600">Total de Registros</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {new Date().toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-green-600">Data de Geração</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">
                        {filters.department === 'all' ? 'Todos' : filters.department.toUpperCase()}
                      </p>
                      <p className="text-sm text-purple-600">Departamento</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}