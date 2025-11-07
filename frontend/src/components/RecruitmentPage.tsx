import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Eye, Edit, Trash2, Search } from 'lucide-react';
import { processosSeletivosApi, candidatosApi } from '../services/api';

interface ProcessoSeletivo {
  id: string;
  tituloVaga: string;
  descricao: string;
  requisitos: string;
  departamento: string;
  salarioMin?: number;
  salarioMax?: number;
  status: 'ABERTO' | 'FECHADO' | 'CANCELADO';
  dataAbertura: string;
  dataFechamento?: string;
  ativo: boolean;
  candidatos?: Candidato[];
}

interface Candidato {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  status: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO';
  observacoes?: string;
  dataInscricao: string;
  processoSeletivoId: string;
}


export function RecruitmentPage() {
  const [processosSeletivos, setProcessosSeletivos] = useState<ProcessoSeletivo[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [viewingJob, setViewingJob] = useState<ProcessoSeletivo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProcessoId, setSelectedProcessoId] = useState<string | null>(null);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [editingCandidateId, setEditingCandidateId] = useState<string | null>(null);
  const [viewingCandidate, setViewingCandidate] = useState<Candidato | null>(null);
  const [candidateFormData, setCandidateFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    processoSeletivoId: '',
    status: 'TRIAGEM' as 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO',
    observacoes: ''
  });
  const [jobFormData, setJobFormData] = useState({
    tituloVaga: '',
    departamento: '',
    descricao: '',
    requisitos: '',
    salarioMin: '',
    salarioMax: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [processosResponse, candidatosResponse] = await Promise.all([
          processosSeletivosApi.getProcessosSeletivos(),
          candidatosApi.getCandidatos()
        ]);

        if (processosResponse.success && processosResponse.data) {
          // Garantir que os dados sejam arrays
          const processos = Array.isArray(processosResponse.data) ? processosResponse.data : [];
          setProcessosSeletivos(processos);
        } else {
          console.warn('Resposta de processos seletivos não contém dados válidos:', processosResponse);
          setProcessosSeletivos([]);
          if (processosResponse.error) {
            console.error('Erro ao carregar processos seletivos:', processosResponse.error);
          }
        }

        if (candidatosResponse.success && candidatosResponse.data) {
          // Garantir que os dados sejam arrays
          const candidatos = Array.isArray(candidatosResponse.data) ? candidatosResponse.data : [];
          setCandidatos(candidatos);
        } else {
          console.warn('Resposta de candidatos não contém dados válidos:', candidatosResponse);
          setCandidatos([]);
          if (candidatosResponse.error) {
            console.error('Erro ao carregar candidatos:', candidatosResponse.error);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados. Verifique o console para mais detalhes.');
        setProcessosSeletivos([]);
        setCandidatos([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEditJob = (processo: ProcessoSeletivo) => {
    setEditingJobId(processo.id);
    setJobFormData({
      tituloVaga: processo.tituloVaga || '',
      departamento: processo.departamento || '',
      descricao: processo.descricao || '',
      requisitos: processo.requisitos || '',
      salarioMin: processo.salarioMin ? processo.salarioMin.toString() : '',
      salarioMax: processo.salarioMax ? processo.salarioMax.toString() : ''
    });
    setShowJobForm(true);
  };

  // Função para formatar telefone (00) 00000-0000 ou (00) 0000-0000
  const formatTelefone = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    const limitedNumbers = numbers.slice(0, 11);
    
    if (limitedNumbers.length <= 2) {
      return limitedNumbers;
    } else if (limitedNumbers.length <= 6) {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2)}`;
    } else if (limitedNumbers.length <= 10) {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
    } else {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 7)}-${limitedNumbers.slice(7, 11)}`;
    }
  };

  // Função para remover formatação do telefone (apenas números)
  const unformatTelefone = (value: string): string => {
    return value.replace(/\D/g, '');
  };

  // Handler para mudança no campo telefone
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTelefone(e.target.value);
    setCandidateFormData({ ...candidateFormData, telefone: formatted });
  };

  const handleEditCandidate = (candidato: Candidato) => {
    setEditingCandidateId(candidato.id);
    // Formatar telefone se existir
    const telefoneFormatted = candidato.telefone ? formatTelefone(candidato.telefone) : '';
    setCandidateFormData({
      nome: candidato.nome || '',
      email: candidato.email || '',
      telefone: telefoneFormatted,
      processoSeletivoId: candidato.processoSeletivoId || '',
      status: candidato.status || 'TRIAGEM',
      observacoes: candidato.observacoes || ''
    });
    setShowCandidateForm(true);
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validação
      if (!candidateFormData.nome.trim()) {
        alert('Por favor, preencha o nome do candidato');
        return;
      }
      if (!candidateFormData.email.trim()) {
        alert('Por favor, preencha o email do candidato');
        return;
      }
      if (!candidateFormData.processoSeletivoId) {
        alert('Por favor, selecione uma vaga');
        return;
      }

      // Remover formatação do telefone antes de enviar
      const telefoneNumbers = candidateFormData.telefone ? unformatTelefone(candidateFormData.telefone) : '';
      
      const candidatoData = {
        nome: candidateFormData.nome.trim(),
        email: candidateFormData.email.trim(),
        telefone: telefoneNumbers || undefined,
        processoSeletivoId: candidateFormData.processoSeletivoId,
        status: candidateFormData.status,
        observacoes: candidateFormData.observacoes.trim() || undefined,
      };

      let response;
      if (editingCandidateId) {
        // Atualizar candidato
        response = await candidatosApi.updateCandidato(editingCandidateId, candidatoData);
        if (response.success && response.data) {
          // Recarregar lista
          const refreshResponse = await candidatosApi.getCandidatos();
          if (refreshResponse.success && refreshResponse.data) {
            const candidatosArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setCandidatos(candidatosArray);
          }
          setCandidateFormData({
            nome: '',
            email: '',
            telefone: '',
            processoSeletivoId: '',
            status: 'TRIAGEM',
            observacoes: ''
          });
          setEditingCandidateId(null);
          setShowCandidateForm(false);
          alert('Candidato atualizado com sucesso!');
        } else {
          alert('Erro ao atualizar candidato: ' + (response.error || 'Erro desconhecido'));
        }
      } else {
        // Criar novo candidato
        response = await candidatosApi.createCandidato(candidatoData);
        if (response.success && response.data) {
          // Recarregar lista
          const refreshResponse = await candidatosApi.getCandidatos();
          if (refreshResponse.success && refreshResponse.data) {
            const candidatosArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setCandidatos(candidatosArray);
          }
          setCandidateFormData({
            nome: '',
            email: '',
            telefone: '',
            processoSeletivoId: '',
            status: 'TRIAGEM',
            observacoes: ''
          });
          setShowCandidateForm(false);
          alert('Candidato cadastrado com sucesso!');
        } else {
          alert('Erro ao cadastrar candidato: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar candidato:', error);
      alert('Erro ao salvar candidato. Verifique o console para mais detalhes.');
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este candidato?')) {
      return;
    }

    try {
      const response = await candidatosApi.deleteCandidato(id);
      if (response.success) {
        // Recarregar lista
        const refreshResponse = await candidatosApi.getCandidatos();
        if (refreshResponse.success && refreshResponse.data) {
          const candidatosArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
          setCandidatos(candidatosArray);
        }
        alert('Candidato excluído com sucesso!');
      } else {
        alert('Erro ao excluir candidato: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir candidato:', error);
      alert('Erro ao excluir candidato. Verifique o console para mais detalhes.');
    }
  };

  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validação de campos obrigatórios
      if (!jobFormData.tituloVaga.trim()) {
        alert('Por favor, preencha o título da vaga');
        return;
      }
      if (!jobFormData.departamento.trim()) {
        alert('Por favor, preencha o departamento');
        return;
      }
      if (!jobFormData.descricao.trim()) {
        alert('Por favor, preencha a descrição');
        return;
      }
      if (!jobFormData.requisitos.trim()) {
        alert('Por favor, preencha os requisitos');
        return;
      }

      const processoData = {
        tituloVaga: jobFormData.tituloVaga.trim(),
        departamento: jobFormData.departamento.trim(),
        descricao: jobFormData.descricao.trim(),
        requisitos: jobFormData.requisitos.trim(),
        salarioMin: jobFormData.salarioMin ? parseFloat(jobFormData.salarioMin) : undefined,
        salarioMax: jobFormData.salarioMax ? parseFloat(jobFormData.salarioMax) : undefined,
      };

      // Validar faixa salarial
      if (processoData.salarioMin && processoData.salarioMax && processoData.salarioMin > processoData.salarioMax) {
        alert('O salário mínimo não pode ser maior que o salário máximo');
        return;
      }

      let response;
      if (editingJobId) {
        // Atualizar processo existente
        response = await processosSeletivosApi.updateProcessoSeletivo(editingJobId, processoData);
      if (response.success && response.data) {
          // Recarregar lista de processos
          const refreshResponse = await processosSeletivosApi.getProcessosSeletivos();
          if (refreshResponse.success && refreshResponse.data) {
            const processos = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setProcessosSeletivos(processos);
          } else {
            // Atualizar apenas o processo editado na lista
            setProcessosSeletivos(processosSeletivos.map(p => 
              p.id === editingJobId ? response.data! : p
            ));
          }
          setJobFormData({ 
            tituloVaga: '', 
            departamento: '', 
            descricao: '', 
            requisitos: '',
            salarioMin: '',
            salarioMax: ''
          });
          setEditingJobId(null);
          setShowJobForm(false);
          alert('Processo seletivo atualizado com sucesso!');
        } else {
          alert('Erro ao atualizar processo seletivo: ' + (response.error || 'Erro desconhecido'));
        }
      } else {
        // Criar novo processo
        response = await processosSeletivosApi.createProcessoSeletivo(processoData);
        if (response.success && response.data) {
          // Recarregar lista de processos
          const refreshResponse = await processosSeletivosApi.getProcessosSeletivos();
          if (refreshResponse.success && refreshResponse.data) {
            const processos = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setProcessosSeletivos(processos);
          } else {
        setProcessosSeletivos([...processosSeletivos, response.data]);
          }
        setJobFormData({ 
          tituloVaga: '', 
          departamento: '', 
          descricao: '', 
          requisitos: '',
          salarioMin: '',
          salarioMax: ''
        });
        setShowJobForm(false);
          alert('Processo seletivo criado com sucesso!');
        } else {
          alert('Erro ao criar processo seletivo: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar processo seletivo:', error);
      alert('Erro ao salvar processo seletivo. Verifique o console para mais detalhes.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ABERTO': return 'bg-green-100 text-green-800';
      case 'FECHADO': return 'bg-gray-100 text-gray-800';
      case 'CANCELADO': return 'bg-red-100 text-red-800';
      case 'TRIAGEM': return 'bg-blue-100 text-blue-800';
      case 'ENTREVISTA': return 'bg-yellow-100 text-yellow-800';
      case 'APROVADO': return 'bg-green-100 text-green-800';
      case 'REJEITADO': return 'bg-red-100 text-red-800';
      case 'CONTRATADO': return 'bg-purple-100 text-purple-800';
      default: return '';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ABERTO': return 'Aberto';
      case 'FECHADO': return 'Fechado';
      case 'CANCELADO': return 'Cancelado';
      case 'TRIAGEM': return 'Triagem';
      case 'ENTREVISTA': return 'Entrevista';
      case 'APROVADO': return 'Aprovado';
      case 'REJEITADO': return 'Rejeitado';
      case 'CONTRATADO': return 'Contratado';
      default: return status;
    }
  };

  const candidatosByStatus = {
    Triagem: candidatos.filter(c => c.status === 'TRIAGEM').length,
    Entrevista: candidatos.filter(c => c.status === 'ENTREVISTA').length,
    Aprovado: candidatos.filter(c => c.status === 'APROVADO').length,
    Rejeitado: candidatos.filter(c => c.status === 'REJEITADO').length,
    Contratado: candidatos.filter(c => c.status === 'CONTRATADO').length,
  };

  const processosByStatus = {
    Abertos: processosSeletivos.filter(p => p.status === 'ABERTO' && p.ativo).length,
    Fechados: processosSeletivos.filter(p => p.status === 'FECHADO').length,
    Cancelados: processosSeletivos.filter(p => p.status === 'CANCELADO').length,
    Total: processosSeletivos.filter(p => p.ativo).length,
  };

  const totalCandidatos = candidatos.length;
  const candidatosPorProcesso = processosSeletivos.map(processo => ({
    processo,
    candidatos: candidatos.filter(c => c.processoSeletivoId === processo.id),
    count: candidatos.filter(c => c.processoSeletivoId === processo.id).length
  })).filter(item => item.count > 0);

  const filteredProcessos = processosSeletivos.filter(processo =>
    (processo.tituloVaga || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (processo.departamento || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Recrutamento</h1>
          <p className="text-gray-600">Gerencie vagas e candidatos</p>
        </div>
      </div>

      <Tabs defaultValue="jobs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="jobs">Vagas</TabsTrigger>
          <TabsTrigger value="candidates">Candidatos</TabsTrigger>
          <TabsTrigger value="funnel">Funil de Candidatos</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-6">
          {/* Job Actions */}
          <div className="flex justify-end">
            <Dialog open={showJobForm} onOpenChange={(open) => {
              setShowJobForm(open);
              if (!open) {
                setEditingJobId(null);
                setJobFormData({ 
                  tituloVaga: '', 
                  departamento: '', 
                  descricao: '', 
                  requisitos: '',
                  salarioMin: '',
                  salarioMax: ''
                });
              }
            }}>
              <DialogTrigger asChild>
                <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Vaga
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingJobId ? 'Editar Vaga' : 'Nova Vaga'}</DialogTitle>
                  <DialogDescription>
                    {editingJobId 
                      ? 'Atualize os dados da vaga de emprego'
                      : 'Preencha os dados para criar uma nova vaga de emprego'
                    }
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleJobSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tituloVaga">Título da Vaga</Label>
                    <Input
                      id="tituloVaga"
                      value={jobFormData.tituloVaga}
                      onChange={(e) => setJobFormData({ ...jobFormData, tituloVaga: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="departamento">Departamento</Label>
                    <Input
                      id="departamento"
                      value={jobFormData.departamento}
                      onChange={(e) => setJobFormData({ ...jobFormData, departamento: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="salarioMin">Salário Mínimo</Label>
                      <Input
                        id="salarioMin"
                        type="number"
                        step="0.01"
                        value={jobFormData.salarioMin}
                        onChange={(e) => setJobFormData({ ...jobFormData, salarioMin: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="salarioMax">Salário Máximo</Label>
                      <Input
                        id="salarioMax"
                        type="number"
                        step="0.01"
                        value={jobFormData.salarioMax}
                        onChange={(e) => setJobFormData({ ...jobFormData, salarioMax: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descricao">Descrição</Label>
                    <Textarea
                      id="descricao"
                      value={jobFormData.descricao}
                      onChange={(e) => setJobFormData({ ...jobFormData, descricao: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="requisitos">Requisitos</Label>
                    <Textarea
                      id="requisitos"
                      value={jobFormData.requisitos}
                      onChange={(e) => setJobFormData({ ...jobFormData, requisitos: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowJobForm(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                      Criar Vaga
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar vagas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Jobs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Processos Seletivos ({filteredProcessos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D1B2A]"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Título</TableHead>
                      <TableHead>Departamento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Candidatos</TableHead>
                      <TableHead>Data de Abertura</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProcessos.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                          Nenhum processo seletivo encontrado
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProcessos.map((processo) => (
                      <TableRow key={processo.id}>
                        <TableCell className="font-medium">{processo.tituloVaga}</TableCell>
                          <TableCell>{processo.departamento || '-'}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(processo.status)}>
                            {getStatusLabel(processo.status)}
                          </Badge>
                        </TableCell>
                          <TableCell>
                            {processo.candidatos?.length || 
                             (processo as any)._count?.candidatos || 
                             0}
                          </TableCell>
                          <TableCell>
                            {processo.dataAbertura 
                              ? new Date(processo.dataAbertura).toLocaleDateString('pt-BR')
                              : '-'}
                          </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setViewingJob(processo)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-lg">
                                {viewingJob && (
                                  <>
                                    <DialogHeader>
                                      <DialogTitle>{viewingJob.tituloVaga}</DialogTitle>
                                      <DialogDescription>
                                        Detalhes completos da vaga de emprego
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label>Departamento</Label>
                                        <p className="text-sm text-gray-600">{viewingJob.departamento || '-'}</p>
                                      </div>
                                      <div>
                                        <Label>Descrição</Label>
                                        <p className="text-sm text-gray-600 whitespace-pre-wrap">{viewingJob.descricao || '-'}</p>
                                      </div>
                                      <div>
                                        <Label>Requisitos</Label>
                                        <p className="text-sm text-gray-600 whitespace-pre-wrap">{viewingJob.requisitos || '-'}</p>
                                      </div>
                                      {(viewingJob.salarioMin || viewingJob.salarioMax) && (
                                        <div>
                                          <Label>Faixa Salarial</Label>
                                          <p className="text-sm text-gray-600">
                                            {viewingJob.salarioMin && viewingJob.salarioMax
                                              ? `R$ ${viewingJob.salarioMin.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} - R$ ${viewingJob.salarioMax.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                              : viewingJob.salarioMin
                                              ? `A partir de R$ ${viewingJob.salarioMin.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                              : viewingJob.salarioMax
                                              ? `Até R$ ${viewingJob.salarioMax.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                              : '-'
                                            }
                                          </p>
                                        </div>
                                      )}
                                      <div className="flex items-center space-x-4">
                                        <Badge className={getStatusColor(viewingJob.status)}>
                                          {getStatusLabel(viewingJob.status)}
                                        </Badge>
                                        <span className="text-sm text-gray-500">
                                          {viewingJob.candidatos?.length || 
                                           (viewingJob as any)._count?.candidatos || 
                                           0} candidato(s)
                                        </span>
                                      </div>
                                      {viewingJob.dataAbertura && (
                                        <div>
                                          <Label>Data de Abertura</Label>
                                          <p className="text-sm text-gray-600">
                                            {new Date(viewingJob.dataAbertura).toLocaleDateString('pt-BR')}
                                          </p>
                                        </div>
                                      )}
                                      {viewingJob.dataFechamento && (
                                        <div>
                                          <Label>Data de Fechamento</Label>
                                          <p className="text-sm text-gray-600">
                                            {new Date(viewingJob.dataFechamento).toLocaleDateString('pt-BR')}
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  </>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEditJob(processo)}
                              title="Editar vaga"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="candidates" className="space-y-6">
          {/* Candidate Actions */}
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center">
              <Input
                placeholder="Buscar candidatos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[300px]"
              />
              <Search className="w-4 h-4 text-gray-400" />
            </div>
            <Dialog open={showCandidateForm} onOpenChange={(open) => {
              setShowCandidateForm(open);
              if (!open) {
                setEditingCandidateId(null);
                setCandidateFormData({
                  nome: '',
                  email: '',
                  telefone: '',
                  processoSeletivoId: '',
                  status: 'TRIAGEM',
                  observacoes: ''
                });
              }
            }}>
              <DialogTrigger asChild>
                <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Candidato
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingCandidateId ? 'Editar Candidato' : 'Novo Candidato'}</DialogTitle>
                  <DialogDescription>
                    {editingCandidateId
                      ? 'Atualize os dados do candidato'
                      : 'Preencha os dados para cadastrar um novo candidato'
                    }
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCandidateSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="candidateNome">Nome Completo *</Label>
                    <Input
                      id="candidateNome"
                      value={candidateFormData.nome}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, nome: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidateEmail">Email *</Label>
                    <Input
                      id="candidateEmail"
                      type="email"
                      value={candidateFormData.email}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidateTelefone">Telefone</Label>
                    <Input
                      id="candidateTelefone"
                      value={candidateFormData.telefone}
                      onChange={handleTelefoneChange}
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                    />
                    {candidateFormData.telefone && unformatTelefone(candidateFormData.telefone).length < 10 && (
                      <p className="text-xs text-gray-500">
                        Telefone deve conter pelo menos 10 dígitos
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidateProcesso">Vaga *</Label>
                    <Select
                      value={candidateFormData.processoSeletivoId}
                      onValueChange={(value) => setCandidateFormData({ ...candidateFormData, processoSeletivoId: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma vaga" />
                      </SelectTrigger>
                      <SelectContent>
                        {processosSeletivos.filter(p => p.status === 'ABERTO' && p.ativo).map((processo) => (
                          <SelectItem key={processo.id} value={processo.id}>
                            {processo.tituloVaga} - {processo.departamento || 'Sem departamento'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidateStatus">Status *</Label>
                    <Select
                      value={candidateFormData.status}
                      onValueChange={(value: any) => setCandidateFormData({ ...candidateFormData, status: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TRIAGEM">Triagem</SelectItem>
                        <SelectItem value="ENTREVISTA">Entrevista</SelectItem>
                        <SelectItem value="APROVADO">Aprovado</SelectItem>
                        <SelectItem value="REJEITADO">Rejeitado</SelectItem>
                        <SelectItem value="CONTRATADO">Contratado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidateObservacoes">Observações</Label>
                    <Textarea
                      id="candidateObservacoes"
                      value={candidateFormData.observacoes}
                      onChange={(e) => setCandidateFormData({ ...candidateFormData, observacoes: e.target.value })}
                      rows={3}
                      placeholder="Anotações sobre o candidato..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowCandidateForm(false);
                        setEditingCandidateId(null);
                        setCandidateFormData({
                          nome: '',
                          email: '',
                          telefone: '',
                          processoSeletivoId: '',
                          status: 'TRIAGEM',
                          observacoes: ''
                        });
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                      {editingCandidateId ? 'Atualizar' : 'Cadastrar'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Candidates Table */}
          <Card>
            <CardHeader>
              <CardTitle>Candidatos ({candidatos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D1B2A]"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Vaga</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data de Inscrição</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(() => {
                      const filteredCandidatos = candidatos.filter(candidato => {
                        const searchLower = searchTerm.toLowerCase();
                        return (
                          candidato.nome.toLowerCase().includes(searchLower) ||
                          candidato.email.toLowerCase().includes(searchLower) ||
                          candidato.telefone?.toLowerCase().includes(searchLower)
                        );
                      });

                      if (filteredCandidatos.length === 0) {
                        return (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                              {searchTerm ? 'Nenhum candidato encontrado para a busca' : 'Nenhum candidato cadastrado'}
                            </TableCell>
                          </TableRow>
                        );
                      }

                      return filteredCandidatos.map((candidato) => {
                        const processo = processosSeletivos.find(p => p.id === candidato.processoSeletivoId);
                        return (
                          <TableRow key={candidato.id}>
                            <TableCell className="font-medium">{candidato.nome}</TableCell>
                            <TableCell>{candidato.email}</TableCell>
                            <TableCell>{candidato.telefone ? formatTelefone(candidato.telefone) : '-'}</TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-600">
                                {processo?.tituloVaga || 'Vaga não encontrada'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(candidato.status)}>
                                {getStatusLabel(candidato.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {candidato.dataInscricao
                                ? new Date(candidato.dataInscricao).toLocaleDateString('pt-BR')
                                : '-'}
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setViewingCandidate(candidato)}
                                      title="Ver detalhes"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-lg">
                                    {viewingCandidate && (
                                      <>
                                        <DialogHeader>
                                          <DialogTitle>{viewingCandidate.nome}</DialogTitle>
                                          <DialogDescription>
                                            Detalhes completos do candidato
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <div>
                                            <Label>Email</Label>
                                            <p className="text-sm text-gray-600">{viewingCandidate.email}</p>
                                          </div>
                                          {viewingCandidate.telefone && (
                                            <div>
                                              <Label>Telefone</Label>
                                              <p className="text-sm text-gray-600">{formatTelefone(viewingCandidate.telefone)}</p>
                                            </div>
                                          )}
                                          <div>
                                            <Label>Vaga</Label>
                                            <p className="text-sm text-gray-600">
                                              {processosSeletivos.find(p => p.id === viewingCandidate.processoSeletivoId)?.tituloVaga || 'Vaga não encontrada'}
                                            </p>
                                          </div>
                                          <div>
                                            <Label>Status</Label>
                                            <div className="mt-1">
                                              <Badge className={getStatusColor(viewingCandidate.status)}>
                                                {getStatusLabel(viewingCandidate.status)}
                                              </Badge>
                                            </div>
                                          </div>
                                          {viewingCandidate.observacoes && (
                                            <div>
                                              <Label>Observações</Label>
                                              <p className="text-sm text-gray-600 whitespace-pre-wrap">{viewingCandidate.observacoes}</p>
                                            </div>
                                          )}
                                          <div>
                                            <Label>Data de Inscrição</Label>
                                            <p className="text-sm text-gray-600">
                                              {viewingCandidate.dataInscricao
                                                ? new Date(viewingCandidate.dataInscricao).toLocaleDateString('pt-BR')
                                                : '-'}
                                            </p>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </DialogContent>
                                </Dialog>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditCandidate(candidato)}
                                  title="Editar candidato"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteCandidate(candidato.id)}
                                  title="Excluir candidato"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      });
                    })()}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          {/* Processos Seletivos Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{processosByStatus.Abertos}</p>
                  <p className="text-sm text-gray-600">Vagas Abertas</p>
                  </div>
                </CardContent>
              </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-600">{processosByStatus.Fechados}</p>
                  <p className="text-sm text-gray-600">Vagas Fechadas</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{processosByStatus.Cancelados}</p>
                  <p className="text-sm text-gray-600">Vagas Canceladas</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-[#0D1B2A]">{processosByStatus.Total}</p>
                  <p className="text-sm text-gray-600">Total de Vagas</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Funil Visual de Candidatos */}
          <Card>
            <CardHeader>
              <CardTitle>Funil de Candidatos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(candidatosByStatus).map(([status, count]) => {
                  const percentage = totalCandidatos > 0 ? (count / totalCandidatos) * 100 : 0;
                  const width = Math.max(percentage, 5); // Mínimo de 5% para visualização
                  
                  return (
                    <div key={status} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">{status}</span>
                        <span className="text-sm font-bold text-[#0D1B2A]">{count} candidatos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            status === 'Contratado' ? 'bg-green-500' :
                            status === 'Aprovado' ? 'bg-blue-500' :
                            status === 'Entrevista' ? 'bg-yellow-500' :
                            status === 'Triagem' ? 'bg-purple-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${width}%` }}
                        >
                          <span className="flex items-center justify-center h-full text-xs font-medium text-white">
                            {percentage > 10 ? `${percentage.toFixed(1)}%` : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Filtro e Tabela de Candidatos */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Candidatos ({selectedProcessoId ? candidatos.filter(c => c.processoSeletivoId === selectedProcessoId).length : candidatos.length})</CardTitle>
                <div className="flex gap-2 items-center">
                  <Select value={selectedProcessoId || 'all'} onValueChange={(value) => setSelectedProcessoId(value === 'all' ? null : value)}>
                    <SelectTrigger className="w-[250px]">
                      <SelectValue placeholder="Filtrar por vaga" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as vagas</SelectItem>
                      {processosSeletivos.filter(p => p.ativo).map((processo) => (
                        <SelectItem key={processo.id} value={processo.id}>
                          {processo.tituloVaga} ({candidatos.filter(c => c.processoSeletivoId === processo.id).length})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D1B2A]"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Vaga</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data de Inscrição</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(() => {
                      const filteredCandidatos = selectedProcessoId
                        ? candidatos.filter(c => c.processoSeletivoId === selectedProcessoId)
                        : candidatos;
                      
                      if (filteredCandidatos.length === 0) {
                        return (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                              {selectedProcessoId
                                ? 'Nenhum candidato encontrado para esta vaga'
                                : 'Nenhum candidato encontrado'
                              }
                            </TableCell>
                          </TableRow>
                        );
                      }
                      
                      return filteredCandidatos.map((candidato) => {
                        const processo = processosSeletivos.find(p => p.id === candidato.processoSeletivoId);
                        return (
                      <TableRow key={candidato.id}>
                        <TableCell className="font-medium">{candidato.nome}</TableCell>
                        <TableCell>{candidato.email}</TableCell>
                            <TableCell>{candidato.telefone ? formatTelefone(candidato.telefone) : '-'}</TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-600">
                                {processo?.tituloVaga || 'Vaga não encontrada'}
                              </span>
                            </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(candidato.status)}>
                            {getStatusLabel(candidato.status)}
                          </Badge>
                        </TableCell>
                            <TableCell>
                              {candidato.dataInscricao 
                                ? new Date(candidato.dataInscricao).toLocaleDateString('pt-BR')
                                : '-'}
                            </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                                <Button variant="outline" size="sm" title="Editar candidato">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                        );
                      });
                    })()}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Candidatos por Processo */}
          {candidatosPorProcesso.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Candidatos por Vaga</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {candidatosPorProcesso.map(({ processo, candidatos: candidatosProcesso, count }) => (
                    <div key={processo.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-lg text-[#0D1B2A]">{processo.tituloVaga}</h4>
                          <p className="text-sm text-gray-600">{processo.departamento || 'Sem departamento'}</p>
                        </div>
                        <Badge className={getStatusColor(processo.status)}>
                          {getStatusLabel(processo.status)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3">
                        {Object.entries(candidatosByStatus).map(([status, _]) => {
                          const statusCount = candidatosProcesso.filter(c => c.status === status).length;
                          return (
                            <div key={status} className="text-center p-2 bg-gray-50 rounded">
                              <p className="text-lg font-bold text-[#0D1B2A]">{statusCount}</p>
                              <p className="text-xs text-gray-600">{status}</p>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Total:</span> {count} candidato(s)
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}