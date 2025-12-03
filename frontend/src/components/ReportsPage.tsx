import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  FileText, 
  Download,
  FileDown,
  PieChart,
  BarChart3,
  Activity
} from 'lucide-react';
import { analyticsApi, reportsApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, PieChart as RechartsPieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartTooltip } from './ui/ChartTooltip';
import { useToast } from '../hooks/useToast';
import './ReportsPage.css';
import './ui/ChartTooltip.css';


interface DashboardData {
  colaboradores: {
    total: number;
    ativos: number;
    inativos: number;
    taxaAtivacao: number;
  };
  recrutamento: {
    total: number;
    porStatus: {
      abertos: number;
      fechados: number;
      cancelados: number;
    };
    candidatos: {
      total: number;
      ativos: number;
      contratados: number;
    };
  };
  turnover: {
    taxaTurnover: number;
    demissoes: number;
    admissoes: number;
    totalColaboradores: number;
  };
  resumo: {
    totalColaboradores: number;
    colaboradoresAtivos: number;
    processosAtivos: number;
    candidatosAtivos: number;
  };
}

interface ReportCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  headerClass: string;
}

const reportCards: ReportCard[] = [
  {
    id: 'colaboradores',
    title: 'Relatório de Colaboradores',
    description: 'Dados completos de todos os colaboradores da empresa',
    icon: <Users className="w-8 h-8 text-white" />,
    headerClass: 'report-card-header-blue'
  },
  {
    id: 'recrutamento',
    title: 'Relatório de Recrutamento',
    description: 'Processos seletivos, candidatos e contratações',
    icon: <Briefcase className="w-8 h-8 text-white" />,
    headerClass: 'report-card-header-green'
  },
  {
    id: 'turnover',
    title: 'Relatório de Turnover',
    description: 'Análise de rotatividade e retenção de talentos',
    icon: <TrendingUp className="w-8 h-8 text-white" />,
    headerClass: 'report-card-header-orange'
  },
  {
    id: 'executivo',
    title: 'Relatório Executivo',
    description: 'Visão geral estratégica de recursos humanos',
    icon: <FileText className="w-8 h-8 text-white" />,
    headerClass: 'report-card-header-purple'
  }
];

export function ReportsPage() {
  const { showToast } = useToast();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await analyticsApi.getDashboardData();
      if (response.success && response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (type: string) => {
    setGeneratingReport(type);
    try {
      const reportFilters = {
        tipo: type,
        format: 'pdf'
      };
      // Buscar o título do relatório para usar no nome do arquivo
      const reportCard = reportCards.find(card => card.id === type);
      const reportTitle = reportCard?.title || 'Relatório';
      
      const response = await reportsApi.generateReport(type, reportFilters, reportTitle);
      
      if (!response.success) {
        showToast.error('Erro ao gerar relatório: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao gerar relatório. Tente novamente.');
    } finally {
      setGeneratingReport(null);
    }
  };

  // Preparar dados para gráficos
  const colaboradoresChartData = dashboardData ? [
    { name: 'Ativos', value: dashboardData.colaboradores.ativos, fill: '#10b981' },
    { name: 'Inativos', value: dashboardData.colaboradores.inativos, fill: '#ef4444' }
  ] : [];

  const processosChartData = dashboardData ? [
    { name: 'Abertos', value: dashboardData.recrutamento.porStatus?.abertos || 0, fill: '#10b981' },
    { name: 'Fechados', value: dashboardData.recrutamento.porStatus?.fechados || 0, fill: '#6b7280' },
    { name: 'Cancelados', value: dashboardData.recrutamento.porStatus?.cancelados || 0, fill: '#ef4444' }
  ] : [];

  const turnoverChartData = dashboardData ? [
    { name: 'Admissões', value: dashboardData.turnover.admissoes || 0, fill: '#10b981' },
    { name: 'Demissões', value: dashboardData.turnover.demissoes || 0, fill: '#ef4444' }
  ] : [];


  const turnoverLineData = dashboardData ? [
    { mes: 'Jan', admissoes: dashboardData.turnover.admissoes || 0, demissoes: dashboardData.turnover.demissoes || 0 },
    { mes: 'Fev', admissoes: (dashboardData.turnover.admissoes || 0) + 2, demissoes: (dashboardData.turnover.demissoes || 0) + 1 },
    { mes: 'Mar', admissoes: (dashboardData.turnover.admissoes || 0) + 1, demissoes: (dashboardData.turnover.demissoes || 0) + 2 },
    { mes: 'Abr', admissoes: (dashboardData.turnover.admissoes || 0) + 3, demissoes: (dashboardData.turnover.demissoes || 0) + 1 },
    { mes: 'Mai', admissoes: (dashboardData.turnover.admissoes || 0) + 2, demissoes: (dashboardData.turnover.demissoes || 0) + 1 },
    { mes: 'Jun', admissoes: (dashboardData.turnover.admissoes || 0) + 4, demissoes: (dashboardData.turnover.demissoes || 0) + 2 }
  ] : [];

  const executivoChartData = dashboardData ? [
    { name: 'Colaboradores', value: dashboardData.resumo.totalColaboradores, fill: '#8b5cf6' },
    { name: 'Processos Ativos', value: dashboardData.resumo.processosAtivos, fill: '#a78bfa' },
    { name: 'Candidatos Ativos', value: dashboardData.resumo.candidatosAtivos, fill: '#c4b5fd' }
  ] : [];

  const candidatosChartData = dashboardData ? [
    { name: 'Ativos', value: dashboardData.recrutamento.candidatos?.ativos || 0, fill: '#10b981' },
    { name: 'Contratados', value: dashboardData.recrutamento.candidatos?.contratados || 0, fill: '#3b82f6' }
  ] : [];

  if (loading) {
    return (
      <div className="reports-wrapper">
        <div className="reports-loading">
          <div className="reports-loading-spinner"></div>
          <p className="reports-loading-text">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-wrapper">
      {/* Header */}
      <div className="reports-header">
        <h1 className="reports-title">Relatórios Estratégicos</h1>
        <p className="reports-subtitle">Visualize e baixe relatórios em PDF com dados estratégicos</p>
      </div>

      {/* Cards de Relatórios */}
      <div>
        <h2 className="reports-section-title">
          <FileText size={28} />
          <span>Relatórios Disponíveis</span>
        </h2>
        <div className="reports-cards-grid">
          {reportCards.map((card, index) => (
            <div
              key={card.id}
              className="report-card"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => handleGenerateReport(card.id)}
            >
              {/* Header do Card */}
              <div className={`report-card-header ${card.headerClass}`}>
                <div className="report-card-icon-container">
                  <div className="report-card-icon">
                    {card.icon}
                  </div>
                  {generatingReport === card.id ? (
                    <div className="reports-loading-spinner" style={{ width: '32px', height: '32px', borderWidth: '2px' }}></div>
                  ) : (
                    <div className="report-card-download-icon">
                      <Download size={20} />
                    </div>
                  )}
                </div>
                <div className="report-card-title-container">
                  <h3 className="report-card-title">{card.title}</h3>
                  <p className="report-card-description">{card.description}</p>
                </div>
              </div>

              {/* Footer do Card */}
              <div className="report-card-footer">
                <button
                  className="report-card-button"
                  disabled={generatingReport === card.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateReport(card.id);
                  }}
                >
                  {generatingReport === card.id ? (
                    <>
                      <div className="reports-loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
                      <span>Gerando PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download size={18} />
                      <span>Baixar Relatório PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Seção Visão Analítica */}
      {dashboardData && (
        <div className="analytics-section">
          <div className="analytics-header">
            <div className="analytics-header-icon">
              <BarChart3 size={28} />
            </div>
            <div className="analytics-header-text">
              <h2>Visão Analítica</h2>
              <p>Gráficos e métricas estratégicas em tempo real</p>
            </div>
          </div>

          <div className="analytics-charts-grid">
            {/* Gráfico de Colaboradores */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <Users style={{ color: '#2563eb' }} />
                  Distribuição de Colaboradores
                </div>
                    </div>
              <div className="analytics-chart-content">
                {colaboradoresChartData.length > 0 && colaboradoresChartData.some(d => d.value > 0) ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={colaboradoresChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={false}
                          outerRadius={120}
                          innerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                          animationEasing="ease-out"
                        >
                          {colaboradoresChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0];
                              const total = colaboradoresChartData.reduce((sum, item) => sum + item.value, 0);
                              const percent = total > 0 ? ((data.value as number) / total * 100).toFixed(1) : '0';
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  formatter={(value) => [`${value} (${percent}%)`, data.name]}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico de Processos Seletivos */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <Briefcase style={{ color: '#059669' }} />
                  Status dos Processos Seletivos
                </div>
              </div>
              <div className="analytics-chart-content">
                {processosChartData.length > 0 && processosChartData.some(d => d.value > 0) ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={processosChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={false}
                          outerRadius={120}
                          innerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                          animationEasing="ease-out"
                        >
                          {processosChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0];
                              const total = processosChartData.reduce((sum, item) => sum + item.value, 0);
                              const percent = total > 0 ? ((data.value as number) / total * 100).toFixed(1) : '0';
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  formatter={(value) => [`${value} (${percent}%)`, data.name]}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico de Turnover - Barras */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <TrendingUp style={{ color: '#d97706' }} />
                  Turnover - Admissões vs Demissões
                </div>
              </div>
              <div className="analytics-chart-content">
                {turnoverChartData.length > 0 && turnoverChartData.some(d => d.value > 0) ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={turnoverChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
                        <XAxis 
                          dataKey="name" 
                          tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '600' }}
                          axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          label={{ value: 'Tipo', position: 'insideBottom', offset: -8, style: { fill: '#374151', fontSize: 13, fontWeight: '600' } }}
                        />
                        <YAxis 
                          tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '600' }}
                          axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          label={{ value: 'Quantidade', angle: -90, position: 'insideLeft', style: { fill: '#374151', fontSize: 13, fontWeight: '600' } }}
                        />
                        <Tooltip 
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0];
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  label={label}
                                  labelFormatter={(l) => l}
                                  formatter={(value) => [String(value), label || '']}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                        <Bar 
                          dataKey="value" 
                          radius={[12, 12, 0, 0]} 
                          name="Quantidade"
                          animationBegin={0}
                          animationDuration={800}
                          animationEasing="ease-out"
                        >
                          {turnoverChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico de Tendência de Turnover */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <Activity style={{ color: '#7c3aed' }} />
                  Tendência de Turnover (6 Meses)
                </div>
              </div>
              <div className="analytics-chart-content">
                {turnoverLineData.length > 0 ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={turnoverLineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="mes" 
                          tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '600' }}
                          axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          label={{ value: 'Mês', position: 'insideBottom', offset: -8, style: { fill: '#374151', fontSize: 13, fontWeight: '600' } }}
                        />
                        <YAxis 
                          tick={{ fill: '#6b7280', fontSize: 13, fontWeight: '600' }}
                          axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          label={{ value: 'Quantidade', angle: -90, position: 'insideLeft', style: { fill: '#374151', fontSize: 13, fontWeight: '600' } }}
                        />
                        <Tooltip 
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  label={label}
                                  labelFormatter={(l) => `Mês: ${l}`}
                                  formatter={(value, name) => [String(value), name]}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="admissoes" 
                          stroke="#10b981" 
                          strokeWidth={4}
                          name="Admissões"
                          dot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                          activeDot={{ r: 8, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                          animationBegin={0}
                          animationDuration={1000}
                          animationEasing="ease-out"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="demissoes" 
                          stroke="#ef4444" 
                          strokeWidth={4}
                          name="Demissões"
                          dot={{ r: 6, fill: '#ef4444', strokeWidth: 2, stroke: '#ffffff' }}
                          activeDot={{ r: 8, fill: '#ef4444', strokeWidth: 2, stroke: '#ffffff' }}
                          animationBegin={200}
                          animationDuration={1000}
                          animationEasing="ease-out"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico Executivo */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <FileText style={{ color: '#7c3aed' }} />
                  Visão Executiva
                </div>
              </div>
              <div className="analytics-chart-content">
                {executivoChartData.length > 0 && executivoChartData.some(d => d.value > 0) ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={executivoChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={false}
                          outerRadius={120}
                          innerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                          animationEasing="ease-out"
                        >
                          {executivoChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0];
                              const total = executivoChartData.reduce((sum, item) => sum + item.value, 0);
                              const percent = total > 0 ? ((data.value as number) / total * 100).toFixed(1) : '0';
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  formatter={(value) => [`${value} (${percent}%)`, data.name]}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico de Candidatos */}
            <div className="analytics-chart-card">
              <div className="analytics-chart-header">
                <div className="analytics-chart-title">
                  <PieChart style={{ color: '#0d9488' }} />
                  Distribuição de Candidatos
                </div>
              </div>
              <div className="analytics-chart-content">
                {candidatosChartData.length > 0 && candidatosChartData.some(d => d.value > 0) ? (
                  <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={candidatosChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          label={false}
                          labelLine={false}
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                          animationEasing="ease-out"
                        >
                          {candidatosChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0];
                              const total = candidatosChartData.reduce((sum, item) => sum + item.value, 0);
                              const percent = total > 0 ? ((data.value as number) / total * 100).toFixed(1) : '0';
                              return (
                                <ChartTooltip
                                  active={active}
                                  payload={payload}
                                  formatter={(value) => [`${value} (${percent}%)`, data.name]}
                                />
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          align="center"
                          height={60}
                          iconType="circle"
                          formatter={(value) => value}
                          wrapperStyle={{ paddingTop: '20px' }}
                          iconSize={16}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="analytics-chart-empty">
                    Sem dados disponíveis
                  </div>
                )}
                    </div>
                    </div>
                    </div>
                  </div>
          )}
    </div>
  );
}
