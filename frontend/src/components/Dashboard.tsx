import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';
import { analyticsApi } from '../services/api';

interface DashboardData {
  totalColaboradores: number;
  taxaTurnover: number;
  tempoMedioContratacao: number;
  indiceEngajamento: number;
  processosSeletivosAtivos: number;
  candidatosEmAvaliacao: number;
  avaliacoesPendentes: number;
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
          
          // Mapear dados do backend para o formato esperado pelo frontend
          // O backend retorna: { resumo: { totalColaboradores, ... }, colaboradores, recrutamento, ... }
          const resumo = data.resumo || {};
          const colaboradores = data.colaboradores || {};
          const recrutamento = data.recrutamento || {};
          const desempenho = data.desempenho || {};
          const turnover = data.turnover || {};
          
          // Calcular índice de engajamento a partir dos dados disponíveis
          // Pode ser taxa de engajamento, participação em avaliações, ou métrica combinada
          let indiceEngajamento = 0;
          if (data.engajamento?.taxaEngajamento) {
            indiceEngajamento = data.engajamento.taxaEngajamento * 100; // Converter para porcentagem
          } else if (data.engajamento?.participacaoAvaliacoes) {
            indiceEngajamento = data.engajamento.participacaoAvaliacoes * 100;
          } else if (desempenho.totalAvaliacoes && colaboradores.total) {
            // Calcular engajamento como % de colaboradores com avaliações
            indiceEngajamento = (desempenho.totalAvaliacoes / colaboradores.total) * 100;
          }
          
          setDashboardData({
            totalColaboradores: resumo.totalColaboradores ?? colaboradores.total ?? 0,
            taxaTurnover: resumo.taxaTurnover ?? turnover.taxaTurnover ?? 0,
            tempoMedioContratacao: resumo.tempoMedioContratacao ?? recrutamento.tempoMedioContratacao ?? 0,
            indiceEngajamento: Math.round(indiceEngajamento * 100) / 100, // Arredondar para 2 casas decimais
            processosSeletivosAtivos: resumo.processosAtivos ?? recrutamento.porStatus?.abertos ?? recrutamento.total ?? 0,
            candidatosEmAvaliacao: resumo.candidatosAtivos ?? recrutamento.candidatos?.ativos ?? recrutamento.candidatos?.total ?? 0,
            avaliacoesPendentes: desempenho.totalAvaliacoes ?? 0,
            relatoriosGerados: 0, // Não disponível no backend atual
            recentActivities: [], // Será implementado futuramente
          });
        } else {
          // Se a API não retornar dados, mostrar valores zerados ao invés de mock
          console.warn('API não retornou dados válidos, usando valores padrão');
          setDashboardData({
            totalColaboradores: 0,
            taxaTurnover: 0,
            tempoMedioContratacao: 0,
            indiceEngajamento: 0,
            processosSeletivosAtivos: 0,
            candidatosEmAvaliacao: 0,
            avaliacoesPendentes: 0,
            relatoriosGerados: 0,
            recentActivities: [],
          });
        }
      } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
        // Em caso de erro, mostrar valores zerados
        setDashboardData({
          totalColaboradores: 0,
          taxaTurnover: 0,
          tempoMedioContratacao: 0,
          indiceEngajamento: 0,
          processosSeletivosAtivos: 0,
          candidatosEmAvaliacao: 0,
          avaliacoesPendentes: 0,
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
      <div className="p-6 space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D1B2A]"></div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center text-gray-500">
          Erro ao carregar dados do dashboard
        </div>
      </div>
    );
  }

  // Garantir que todos os valores existam com valores padrão
  const safeData = {
    totalColaboradores: dashboardData.totalColaboradores ?? 0,
    taxaTurnover: dashboardData.taxaTurnover ?? 0,
    tempoMedioContratacao: dashboardData.tempoMedioContratacao ?? 0,
    indiceEngajamento: dashboardData.indiceEngajamento ?? 0,
    processosSeletivosAtivos: dashboardData.processosSeletivosAtivos ?? 0,
    candidatosEmAvaliacao: dashboardData.candidatosEmAvaliacao ?? 0,
    avaliacoesPendentes: dashboardData.avaliacoesPendentes ?? 0,
    relatoriosGerados: dashboardData.relatoriosGerados ?? 0,
    recentActivities: dashboardData.recentActivities ?? [],
  };

  const kpis = [
    {
      title: 'Total de Colaboradores',
      value: safeData.totalColaboradores.toString(),
      icon: Users,
      color: 'text-[#0D1B2A]',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'Taxa de Turnover',
      value: `${safeData.taxaTurnover}%`,
      icon: UserX,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Tempo Médio de Contratação',
      value: `${safeData.tempoMedioContratacao} dias`,
      icon: Clock,
      color: 'text-[#0D1B2A]',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'Índice de Engajamento',
      value: `${safeData.indiceEngajamento}%`,
      icon: UserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0D1B2A]">People Analytics</h1>
          <p className="text-gray-600">Indicadores estratégicos de recursos humanos</p>
        </div>
        <div className="text-sm text-gray-500">
          Última atualização: {new Date().toLocaleString('pt-BR')}
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                    <p className="text-2xl font-bold text-[#0D1B2A] mt-2">{kpi.value}</p>
                  </div>
                  <div className={`${kpi.bgColor} p-3 rounded-full`}>
                    <Icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {safeData.recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                <div className="w-2 h-2 bg-slate-600 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estatísticas do Mês</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Processos Seletivos Ativos</span>
                <span className="font-semibold text-slate-800">{safeData.processosSeletivosAtivos}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Candidatos em Avaliação</span>
                <span className="font-semibold text-slate-800">{safeData.candidatosEmAvaliacao}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avaliações Pendentes</span>
                <span className="font-semibold text-slate-800">{safeData.avaliacoesPendentes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Relatórios Gerados</span>
                <span className="font-semibold text-slate-800">{safeData.relatoriosGerados}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}