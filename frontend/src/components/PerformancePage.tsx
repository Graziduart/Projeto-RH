import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, Eye, Calendar } from 'lucide-react';

interface PerformanceCycle {
  id: number;
  name: string;
  period: string;
  status: 'Ativo' | 'Concluído' | 'Planejado';
  participants: number;
  startDate: string;
  endDate: string;
}

interface PerformanceResult {
  id: number;
  employeeName: string;
  position: string;
  cycleName: string;
  score: number;
  status: 'Concluído' | 'Pendente';
  feedback: string;
}

const mockCycles: PerformanceCycle[] = [
  {
    id: 1,
    name: 'Avaliação Q4 2024',
    period: 'Out - Dez 2024',
    status: 'Ativo',
    participants: 45,
    startDate: '2024-10-01',
    endDate: '2024-12-31'
  },
  {
    id: 2,
    name: 'Avaliação Q3 2024',
    period: 'Jul - Set 2024',
    status: 'Concluído',
    participants: 42,
    startDate: '2024-07-01',
    endDate: '2024-09-30'
  },
  {
    id: 3,
    name: 'Avaliação Q1 2025',
    period: 'Jan - Mar 2025',
    status: 'Planejado',
    participants: 50,
    startDate: '2025-01-01',
    endDate: '2025-03-31'
  }
];

const mockResults: PerformanceResult[] = [
  {
    id: 1,
    employeeName: 'João Silva',
    position: 'Desenvolvedor Senior',
    cycleName: 'Avaliação Q3 2024',
    score: 8.5,
    status: 'Concluído',
    feedback: 'Excelente desempenho técnico e boa colaboração em equipe.'
  },
  {
    id: 2,
    employeeName: 'Maria Santos',
    position: 'Analista de Marketing',
    cycleName: 'Avaliação Q3 2024',
    score: 9.0,
    status: 'Concluído',
    feedback: 'Performance excepcional nas campanhas de marketing digital.'
  },
  {
    id: 3,
    employeeName: 'Pedro Oliveira',
    position: 'Gerente de Vendas',
    cycleName: 'Avaliação Q4 2024',
    score: 0,
    status: 'Pendente',
    feedback: ''
  },
  {
    id: 4,
    employeeName: 'Ana Costa',
    position: 'Designer',
    cycleName: 'Avaliação Q3 2024',
    score: 7.8,
    status: 'Concluído',
    feedback: 'Boa criatividade, precisa melhorar prazos de entrega.'
  }
];

export function PerformancePage() {
  const [cycles, setCycles] = useState<PerformanceCycle[]>(mockCycles);
  const [results] = useState<PerformanceResult[]>(mockResults);
  const [showCycleForm, setShowCycleForm] = useState(false);
  const [viewingResult, setViewingResult] = useState<PerformanceResult | null>(null);
  const [cycleFormData, setCycleFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    participants: ''
  });

  const handleCycleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startDate = new Date(cycleFormData.startDate);
    const endDate = new Date(cycleFormData.endDate);
    const period = `${startDate.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })} - ${endDate.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}`;
    
    const newCycle: PerformanceCycle = {
      id: Date.now(),
      name: cycleFormData.name,
      period,
      status: 'Planejado',
      participants: parseInt(cycleFormData.participants),
      startDate: cycleFormData.startDate,
      endDate: cycleFormData.endDate
    };
    
    setCycles([...cycles, newCycle]);
    setCycleFormData({ name: '', startDate: '', endDate: '', participants: '' });
    setShowCycleForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo': return 'bg-green-100 text-green-800';
      case 'Concluído': return 'bg-blue-100 text-blue-800';
      case 'Planejado': return 'bg-yellow-100 text-yellow-800';
      case 'Pendente': return 'bg-orange-100 text-orange-800';
      default: return '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8.5) return 'text-green-600 font-semibold';
    if (score >= 7.0) return 'text-blue-600 font-semibold';
    if (score >= 6.0) return 'text-yellow-600 font-semibold';
    return 'text-red-600 font-semibold';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Avaliação de Desempenho</h1>
          <p className="text-gray-600">Gerencie ciclos de avaliação e resultados</p>
        </div>
      </div>

      <Tabs defaultValue="cycles" className="space-y-6">
        <TabsList>
          <TabsTrigger value="cycles">Ciclos de Avaliação</TabsTrigger>
          <TabsTrigger value="results">Resultados</TabsTrigger>
        </TabsList>

        <TabsContent value="cycles" className="space-y-6">
          {/* Cycle Actions */}
          <div className="flex justify-end">
            <Dialog open={showCycleForm} onOpenChange={setShowCycleForm}>
              <DialogTrigger asChild>
                <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Ciclo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Novo Ciclo de Avaliação</DialogTitle>
                  <DialogDescription>
                    Configure um novo ciclo de avaliação de desempenho
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCycleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome do Ciclo</Label>
                    <Input
                      id="name"
                      value={cycleFormData.name}
                      onChange={(e) => setCycleFormData({ ...cycleFormData, name: e.target.value })}
                      placeholder="Ex: Avaliação Q1 2025"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Data de Início</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={cycleFormData.startDate}
                      onChange={(e) => setCycleFormData({ ...cycleFormData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Data de Término</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={cycleFormData.endDate}
                      onChange={(e) => setCycleFormData({ ...cycleFormData, endDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="participants">Número de Participantes</Label>
                    <Input
                      id="participants"
                      type="number"
                      value={cycleFormData.participants}
                      onChange={(e) => setCycleFormData({ ...cycleFormData, participants: e.target.value })}
                      placeholder="50"
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowCycleForm(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                      Criar Ciclo
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Cycles Table */}
          <Card>
            <CardHeader>
              <CardTitle>Ciclos de Avaliação ({cycles.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Participantes</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cycles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                        Nenhum ciclo de avaliação encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    cycles.map((cycle) => (
                      <TableRow key={cycle.id}>
                        <TableCell className="font-medium">{cycle.name}</TableCell>
                        <TableCell>{cycle.period}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(cycle.status)}>
                            {cycle.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{cycle.participants}</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            <Calendar className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          {/* Results Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">
                    {results.filter(r => r.status === 'Concluído').length}
                  </p>
                  <p className="text-sm text-gray-600">Concluídas</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">
                    {results.filter(r => r.status === 'Pendente').length}
                  </p>
                  <p className="text-sm text-gray-600">Pendentes</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">
                    {results.filter(r => r.status === 'Concluído').length > 0 
                      ? (results.filter(r => r.status === 'Concluído').reduce((acc, r) => acc + r.score, 0) / results.filter(r => r.status === 'Concluído').length).toFixed(1)
                      : '0.0'
                    }
                  </p>
                  <p className="text-sm text-gray-600">Média Geral</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">{results.length}</p>
                  <p className="text-sm text-gray-600">Total</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results Table */}
          <Card>
            <CardHeader>
              <CardTitle>Resultados das Avaliações</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Colaborador</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Ciclo</TableHead>
                    <TableHead>Nota</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        Nenhum resultado encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    results.map((result) => (
                      <TableRow key={result.id}>
                        <TableCell className="font-medium">{result.employeeName}</TableCell>
                        <TableCell>{result.position || 'N/A'}</TableCell>
                        <TableCell>{result.cycleName}</TableCell>
                        <TableCell>
                          <span className={result.status === 'Concluído' ? getScoreColor(result.score) : 'text-gray-400'}>
                            {result.status === 'Concluído' ? result.score.toFixed(1) : '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(result.status)}>
                            {result.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setViewingResult(result)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                              {viewingResult && (
                                <>
                                  <DialogHeader>
                                    <DialogTitle>Detalhes da Avaliação</DialogTitle>
                                    <DialogDescription>
                                      Visualize os detalhes completos da avaliação de desempenho
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Colaborador</Label>
                                      <p className="text-sm text-gray-600">{viewingResult.employeeName}</p>
                                    </div>
                                    <div>
                                      <Label>Cargo</Label>
                                      <p className="text-sm text-gray-600">{viewingResult.position || 'N/A'}</p>
                                    </div>
                                    <div>
                                      <Label>Ciclo</Label>
                                      <p className="text-sm text-gray-600">{viewingResult.cycleName}</p>
                                    </div>
                                    {viewingResult.status === 'Concluído' && (
                                      <>
                                        <div>
                                          <Label>Nota</Label>
                                          <p className={`text-lg ${getScoreColor(viewingResult.score)}`}>
                                            {viewingResult.score.toFixed(1)}
                                          </p>
                                        </div>
                                        <div>
                                          <Label>Feedback</Label>
                                          <p className="text-sm text-gray-600">{viewingResult.feedback || 'Sem feedback'}</p>
                                        </div>
                                      </>
                                    )}
                                    <Badge className={getStatusColor(viewingResult.status)}>
                                      {viewingResult.status}
                                    </Badge>
                                  </div>
                                </>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}