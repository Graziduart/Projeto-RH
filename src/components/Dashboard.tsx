import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';

const kpis = [
  {
    title: 'Total de Colaboradores',
    value: '247',
    icon: Users,
    color: 'text-[#0D1B2A]',
    bgColor: 'bg-gray-50',
  },
  {
    title: 'Taxa de Turnover',
    value: '8.3%',
    icon: UserX,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  {
    title: 'Tempo Médio de Contratação',
    value: '21 dias',
    icon: Clock,
    color: 'text-[#0D1B2A]',
    bgColor: 'bg-gray-50',
  },
  {
    title: 'Índice de Engajamento',
    value: '87%',
    icon: UserCheck,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
];

const recentActivities = [
  { id: 1, action: 'Nova contratação', description: 'João Silva - Desenvolvedor', time: '2h atrás' },
  { id: 2, action: 'Avaliação concluída', description: 'Maria Santos - Ciclo Q4 2024', time: '4h atrás' },
  { id: 3, action: 'Vaga publicada', description: 'Analista de Marketing - SP', time: '1 dia atrás' },
  { id: 4, action: 'Relatório gerado', description: 'Relatório Mensal - Outubro', time: '2 dias atrás' },
];

export function Dashboard() {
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
            {recentActivities.map((activity) => (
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
                <span className="font-semibold text-slate-800">8</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Candidatos em Avaliação</span>
                <span className="font-semibold text-slate-800">34</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avaliações Pendentes</span>
                <span className="font-semibold text-slate-800">15</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Relatórios Gerados</span>
                <span className="font-semibold text-slate-800">7</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}