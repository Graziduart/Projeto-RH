import React, { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Clock, TrendingUp, Activity } from 'lucide-react';
import { analyticsApi } from '../services/api';
import './Dashboard.css';

interface DashboardData {
  totalColaboradores: number;
  taxaTurnover: number;
  tempoMedioContratacao: number;
  indiceEngajamento: number;
  processosSeletivosAtivos: number;
  candidatosEmAvaliacao: number;
  relatoriosGerados: number;
  recentActivities: Array<{
    id: number;
    action: string;
    description: string;
    time: string;
  }>;
}

export function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await analyticsApi.getDashboardData();
        
        if (response.success && response.data) {
          const data = response.data;
          
          const resumo = data.resumo || {};
          const colaboradores = data.colaboradores || {};
          const recrutamento = data.recrutamento || {};
          const turnover = data.turnover || {};
          
          let indiceEngajamento = 0;
          if (data.engajamento?.taxaEngajamento !== undefined) {
            indiceEngajamento = typeof data.engajamento.taxaEngajamento === 'number' && data.engajamento.taxaEngajamento <= 1
              ? data.engajamento.taxaEngajamento * 100
              : data.engajamento.taxaEngajamento;
          }
          
          setDashboardData({
            totalColaboradores: resumo.totalColaboradores ?? colaboradores.total ?? 0,
            taxaTurnover: Math.round((resumo.taxaTurnover ?? turnover.taxaTurnover ?? 0) * 100) / 100,
            tempoMedioContratacao: recrutamento.tempoMedioContratacao ?? 0,
            indiceEngajamento: Math.round(indiceEngajamento * 100) / 100,
            processosSeletivosAtivos: resumo.processosAtivos ?? recrutamento.porStatus?.abertos ?? 0,
            candidatosEmAvaliacao: resumo.candidatosAtivos ?? recrutamento.candidatos?.ativos ?? 0,
            relatoriosGerados: 0,
            recentActivities: [],
          });
        } else {
          console.warn('API não retornou dados válidos, usando valores padrão');
          setDashboardData({
            totalColaboradores: 0,
            taxaTurnover: 0,
            tempoMedioContratacao: 0,
            indiceEngajamento: 0,
            processosSeletivosAtivos: 0,
            candidatosEmAvaliacao: 0,
            relatoriosGerados: 0,
            recentActivities: [],
          });
        }
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
        setDashboardData({
          totalColaboradores: 0,
          taxaTurnover: 0,
          tempoMedioContratacao: 0,
          indiceEngajamento: 0,
          processosSeletivosAtivos: 0,
          candidatosEmAvaliacao: 0,
          relatoriosGerados: 0,
          recentActivities: [],
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="dashboard-wrapper">
        <div className="dashboard-loading">
          <div className="dashboard-spinner"></div>
          <p className="dashboard-loading-text">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="dashboard-wrapper">
        <div className="dashboard-error">
          Erro ao carregar dados do dashboard
        </div>
      </div>
    );
  }

  const safeData = {
    totalColaboradores: dashboardData.totalColaboradores ?? 0,
    taxaTurnover: dashboardData.taxaTurnover ?? 0,
    tempoMedioContratacao: dashboardData.tempoMedioContratacao ?? 0,
    indiceEngajamento: dashboardData.indiceEngajamento ?? 0,
    processosSeletivosAtivos: dashboardData.processosSeletivosAtivos ?? 0,
    candidatosEmAvaliacao: dashboardData.candidatosEmAvaliacao ?? 0,
    relatoriosGerados: dashboardData.relatoriosGerados ?? 0,
    recentActivities: dashboardData.recentActivities ?? [],
  };

  const kpis = [
    {
      title: 'Total de Colaboradores',
      value: safeData.totalColaboradores.toString(),
      icon: Users,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      title: 'Taxa de Turnover',
      value: `${safeData.taxaTurnover}%`,
      icon: UserX,
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    },
    {
      title: 'Tempo Médio de Contratação',
      value: `${safeData.tempoMedioContratacao} dias`,
      icon: Clock,
      gradient: 'linear-gradient(135deg, #0D1B2A 0%, #1a2837 100%)',
    },
    {
      title: 'Índice de Engajamento',
      value: `${safeData.indiceEngajamento}%`,
      icon: UserCheck,
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
  ];

  return (
    <div className="dashboard-wrapper">
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <div>
            <h1 className="dashboard-title">People Analytics</h1>
            <p className="dashboard-subtitle">Indicadores estratégicos de recursos humanos</p>
          </div>
          <div className="dashboard-update-time">
            <Activity size={16} className="dashboard-update-icon" />
            <span>Última atualização: {new Date().toLocaleString('pt-BR')}</span>
          </div>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="dashboard-kpis">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={index} 
              className="dashboard-kpi-card modern-animate-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="dashboard-kpi-content">
                <div className="dashboard-kpi-info">
                  <p className="dashboard-kpi-title">{kpi.title}</p>
                  <p className="dashboard-kpi-value">{kpi.value}</p>
                </div>
                <div 
                  className="dashboard-kpi-icon-wrapper"
                  style={{ background: kpi.gradient }}
                >
                  <Icon className="dashboard-kpi-icon" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Cards */}
      <div className="dashboard-stats">
        <div className="dashboard-stat-card modern-animate-in" style={{ animationDelay: '0.4s' }}>
          <div className="dashboard-stat-header">
            <TrendingUp className="dashboard-stat-header-icon" />
            <h3 className="dashboard-stat-title">Estatísticas do Mês</h3>
          </div>
          <div className="dashboard-stat-content">
            <div className="dashboard-stat-item">
              <span className="dashboard-stat-label">Processos Seletivos Ativos</span>
              <span className="dashboard-stat-value">{safeData.processosSeletivosAtivos}</span>
            </div>
            <div className="dashboard-stat-item">
              <span className="dashboard-stat-label">Candidatos em Avaliação</span>
              <span className="dashboard-stat-value">{safeData.candidatosEmAvaliacao}</span>
            </div>
            <div className="dashboard-stat-item">
              <span className="dashboard-stat-label">Relatórios Gerados</span>
              <span className="dashboard-stat-value">{safeData.relatoriosGerados}</span>
            </div>
          </div>
        </div>

        {safeData.recentActivities.length > 0 && (
          <div className="dashboard-stat-card modern-animate-in" style={{ animationDelay: '0.5s' }}>
            <div className="dashboard-stat-header">
              <Activity className="dashboard-stat-header-icon" />
              <h3 className="dashboard-stat-title">Atividades Recentes</h3>
            </div>
            <div className="dashboard-stat-content">
              {safeData.recentActivities.map((activity) => (
                <div key={activity.id} className="dashboard-activity-item">
                  <div className="dashboard-activity-dot"></div>
                  <div className="dashboard-activity-content">
                    <p className="dashboard-activity-action">{activity.action}</p>
                    <p className="dashboard-activity-description">{activity.description}</p>
                    <p className="dashboard-activity-time">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
