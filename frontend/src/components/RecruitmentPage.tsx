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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Plus, Eye, Edit, Trash2, Search } from 'lucide-react';
import apiService from '../services/api';
import type { ProcessoSeletivo } from '../services/processosSeletivosApi';

interface Candidato {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  status: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO';
  observacoes?: string;
  dataInscricao: string;
  processoSeletivoId: string;
  processoSeletivo?: {
    id: string;
    tituloVaga: string;
  };
}


export function RecruitmentPage() {
  const [processosSeletivos, setProcessosSeletivos] = useState<ProcessoSeletivo[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [viewingJob, setViewingJob] = useState<ProcessoSeletivo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingCandidate, setViewingCandidate] = useState<Candidato | null>(null);
  const [editingCandidateId, setEditingCandidateId] = useState<string | null>(null);
  const [candidateFormData, setCandidateFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    status: 'TRIAGEM' as 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO',
    observacoes: '',
    processoSeletivoId: ''
  });
  const [jobFormData, setJobFormData] = useState({
    tituloVaga: '',
    departamento: '',
    descricao: '',
    requisitos: '',
    salarioMin: '',
    salarioMax: ''
  });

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

  // Função para remover formatação do telefone
  const unformatTelefone = (value: string): string => {
    return value.replace(/\D/g, '');
  };

  // Handler para mudança no campo telefone
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTelefone(e.target.value);
    setCandidateFormData({ ...candidateFormData, telefone: formatted });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [processosResponse, candidatosResponse] = await Promise.all([
          apiService.getProcessosSeletivos(),
          apiService.getCandidatos()
        ]);

        if (processosResponse.success && processosResponse.data) {
          setProcessosSeletivos(processosResponse.data);
        }

        if (candidatosResponse.success && candidatosResponse.data) {
          setCandidatos(candidatosResponse.data);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const processoData = {
        ...jobFormData,
        salarioMin: jobFormData.salarioMin ? parseFloat(jobFormData.salarioMin) : undefined,
        salarioMax: jobFormData.salarioMax ? parseFloat(jobFormData.salarioMax) : undefined,
        status: 'ABERTO' as const,
        ativo: true
      };

      const response = await apiService.createProcessoSeletivo(processoData);
      if (response.success && response.data) {
        setProcessosSeletivos([...processosSeletivos, response.data]);
        setJobFormData({ 
          tituloVaga: '', 
          departamento: '', 
          descricao: '', 
          requisitos: '',
          salarioMin: '',
          salarioMax: ''
        });
        setShowJobForm(false);
      }
    } catch (error) {
      console.error('Erro ao criar processo seletivo:', error);
      alert('Erro ao criar processo seletivo. Tente novamente.');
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
  };

  const filteredProcessos = processosSeletivos.filter(processo =>
    processo.tituloVaga.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (processo.departamento?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
  );

  const handleViewCandidate = (candidato: Candidato) => {
    setViewingCandidate(candidato);
  };

  const handleEditCandidate = (candidato: Candidato) => {
    setEditingCandidateId(candidato.id);
    const telefoneFormatted = candidato.telefone 
      ? (candidato.telefone.includes('(') || candidato.telefone.includes(')') 
          ? candidato.telefone 
          : formatTelefone(candidato.telefone))
      : '';
    setCandidateFormData({
      nome: candidato.nome,
      email: candidato.email,
      telefone: telefoneFormatted,
      status: candidato.status,
      observacoes: candidato.observacoes || '',
      processoSeletivoId: candidato.processoSeletivoId
    });
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // O backend espera o telefone formatado: (XX) XXXX-XXXX ou (XX) XXXXX-XXXX
      // Garantir que o telefone está formatado corretamente antes de enviar
      let telefoneFormatado: string | undefined = candidateFormData.telefone;
      if (telefoneFormatado && telefoneFormatado.trim()) {
        // Remover formatação existente e reaplicar para garantir formato correto
        const numbersOnly = unformatTelefone(telefoneFormatado);
        if (numbersOnly.length >= 10) {
          telefoneFormatado = formatTelefone(numbersOnly);
        } else {
          // Se não tiver pelo menos 10 dígitos, não enviar
          telefoneFormatado = undefined;
        }
      } else {
        telefoneFormatado = undefined;
      }

      const candidatoData = {
        ...candidateFormData,
        telefone: telefoneFormatado
      };

      if (editingCandidateId) {
        const response = await apiService.updateCandidato(editingCandidateId, candidatoData);
        if (response.success && response.data) {
          setCandidatos(candidatos.map(c => 
            c.id === editingCandidateId ? response.data! : c
          ));
          setEditingCandidateId(null);
          setCandidateFormData({
            nome: '',
            email: '',
            telefone: '',
            status: 'TRIAGEM',
            observacoes: '',
            processoSeletivoId: ''
          });
        } else {
          alert('Erro ao atualizar candidato: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar candidato:', error);
      alert('Erro ao salvar candidato. Tente novamente.');
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    try {
      const response = await apiService.deleteCandidato(id);
      if (response.success) {
        setCandidatos(candidatos.filter(c => c.id !== id));
      } else {
        alert('Erro ao excluir candidato: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir candidato:', error);
      alert('Erro ao excluir candidato. Tente novamente.');
    }
  };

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
          <TabsTrigger value="funnel">Funil de Candidatos</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-6">
          {/* Job Actions */}
          <div className="flex justify-end">
            <Dialog open={showJobForm} onOpenChange={setShowJobForm}>
              <DialogTrigger asChild>
                <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Vaga
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Nova Vaga</DialogTitle>
                  <DialogDescription>
                    Preencha os dados para criar uma nova vaga de emprego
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
                    {filteredProcessos.map((processo) => (
                      <TableRow key={processo.id}>
                        <TableCell className="font-medium">{processo.tituloVaga}</TableCell>
                        <TableCell>{processo.departamento || '-'}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(processo.status)}>
                            {getStatusLabel(processo.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>{processo.candidatos?.length || 0}</TableCell>
                        <TableCell>{new Date(processo.dataAbertura).toLocaleDateString('pt-BR')}</TableCell>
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
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      {viewingJob.departamento && (
                                      <div>
                                        <Label>Departamento</Label>
                                        <p className="text-sm text-gray-600">{viewingJob.departamento}</p>
                                      </div>
                                      )}
                                      <div>
                                        <Label>Descrição</Label>
                                        <p className="text-sm text-gray-600">{viewingJob.descricao}</p>
                                      </div>
                                      {viewingJob.requisitos && (
                                      <div>
                                        <Label>Requisitos</Label>
                                        <p className="text-sm text-gray-600">{viewingJob.requisitos}</p>
                                      </div>
                                      )}
                                      {(viewingJob.salarioMin || viewingJob.salarioMax) && (
                                        <div>
                                          <Label>Faixa Salarial</Label>
                                          <p className="text-sm text-gray-600">
                                            {viewingJob.salarioMin && viewingJob.salarioMax
                                              ? `R$ ${viewingJob.salarioMin.toLocaleString('pt-BR')} - R$ ${viewingJob.salarioMax.toLocaleString('pt-BR')}`
                                              : viewingJob.salarioMin
                                              ? `A partir de R$ ${viewingJob.salarioMin.toLocaleString('pt-BR')}`
                                              : `Até R$ ${viewingJob.salarioMax?.toLocaleString('pt-BR')}`
                                            }
                                          </p>
                                        </div>
                                      )}
                                      <div className="flex items-center space-x-4">
                                        <Badge className={getStatusColor(viewingJob.status)}>
                                          {getStatusLabel(viewingJob.status)}
                                        </Badge>
                                        <span className="text-sm text-gray-500">
                                          {viewingJob.candidatos?.length || 0} candidato(s)
                                        </span>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          {/* Funnel Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Object.entries(candidatosByStatus).map(([status, count]) => (
              <Card key={status}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-[#0D1B2A]">{count}</p>
                    <p className="text-sm text-gray-600">{status}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                      <TableHead>Status</TableHead>
                      <TableHead>Data de Inscrição</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {candidatos.map((candidato) => (
                      <TableRow key={candidato.id}>
                        <TableCell className="font-medium">{candidato.nome}</TableCell>
                        <TableCell>{candidato.email}</TableCell>
                        <TableCell>{candidato.telefone || '-'}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(candidato.status)}>
                            {getStatusLabel(candidato.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(candidato.dataInscricao).toLocaleDateString('pt-BR')}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewCandidate(candidato)}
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
                                          <p className="text-sm text-gray-600">
                                            {viewingCandidate.telefone.includes('(') || viewingCandidate.telefone.includes(')')
                                              ? viewingCandidate.telefone
                                              : formatTelefone(viewingCandidate.telefone)}
                                          </p>
                                        </div>
                                      )}
                                      {viewingCandidate.processoSeletivo && (
                                        <div>
                                          <Label>Vaga</Label>
                                          <p className="text-sm text-gray-600">{viewingCandidate.processoSeletivo.tituloVaga}</p>
                                        </div>
                                      )}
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
                                          <p className="text-sm text-gray-600">{viewingCandidate.observacoes}</p>
                                        </div>
                                      )}
                                      <div>
                                        <Label>Data de Inscrição</Label>
                                        <p className="text-sm text-gray-600">
                                          {new Date(viewingCandidate.dataInscricao).toLocaleDateString('pt-BR')}
                                        </p>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Dialog open={editingCandidateId === candidato.id} onOpenChange={(open) => {
                              if (!open) {
                                setEditingCandidateId(null);
                              }
                            }}>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditCandidate(candidato)}
                              >
                              <Edit className="w-4 h-4" />
                            </Button>
                              <DialogContent className="max-w-lg">
                                <DialogHeader>
                                  <DialogTitle>Editar Candidato</DialogTitle>
                                  <DialogDescription>
                                    Atualize as informações do candidato
                                  </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCandidateSubmit} className="space-y-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="candidateNome">Nome</Label>
                                    <Input
                                      id="candidateNome"
                                      value={candidateFormData.nome}
                                      onChange={(e) => setCandidateFormData({ ...candidateFormData, nome: e.target.value })}
                                      required
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="candidateEmail">Email</Label>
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
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="candidateStatus">Status</Label>
                                    <Select
                                      value={candidateFormData.status}
                                      onValueChange={(value: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO') =>
                                        setCandidateFormData({ ...candidateFormData, status: value })
                                      }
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
                                    />
                                  </div>
                                  <div className="flex justify-end space-x-2">
                                    <Button type="button" variant="outline" onClick={() => setEditingCandidateId(null)}>
                                      Cancelar
                                    </Button>
                                    <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                                      Salvar
                                    </Button>
                                  </div>
                                </form>
                              </DialogContent>
                            </Dialog>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja excluir o candidato {candidato.nome}? Esta ação não pode ser desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteCandidate(candidato.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}