import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ModernTable, TableColumn } from './ui/ModernTable';
import { Plus, Eye, Edit, Trash2, Search, ArrowUpDown, RefreshCw, Briefcase, UserPlus, FileText, CheckCircle, XCircle, Calendar, Mail, Phone, CreditCard, Building, DollarSign, User } from 'lucide-react';
import apiService from '../services/api';
import type { ProcessoSeletivo } from '../services/processosSeletivosApi';
import { useToast } from '../hooks/useToast';
import { ConfirmationModal } from './ui/ConfirmationModal';
import './RecruitmentPage.css';
import './ui/DetailModal.css';

interface Candidato {
  id: string;
  nome: string;
  email: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  ativo: boolean;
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
  const { showToast } = useToast();
  const [processosSeletivos, setProcessosSeletivos] = useState<ProcessoSeletivo[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [viewingJob, setViewingJob] = useState<ProcessoSeletivo | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [changingStatusJobId, setChangingStatusJobId] = useState<string | null>(null);
  const [newJobStatus, setNewJobStatus] = useState<'ABERTO' | 'FECHADO' | 'CANCELADO'>('ABERTO');
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingCandidate, setViewingCandidate] = useState<Candidato | null>(null);
  const [editingCandidateId, setEditingCandidateId] = useState<string | null>(null);
  const [changingStatusCandidateId, setChangingStatusCandidateId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO'>('TRIAGEM');
  const emptyCandidateForm = {
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    dataNascimento: '',
    status: 'TRIAGEM' as 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO',
    observacoes: '',
    processoSeletivoId: ''
  };
  const [candidateFormData, setCandidateFormData] = useState(emptyCandidateForm);
  const [showCreateCandidateDialog, setShowCreateCandidateDialog] = useState(false);
  const [jobFormData, setJobFormData] = useState({
    tituloVaga: '',
    departamento: '',
    descricao: '',
    requisitos: '',
    salario: ''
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

  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, '').slice(0, 11);
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    }
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const unformatCPF = (value: string): string => value.replace(/\D/g, '');

  const formatDateForInput = (value?: string) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  };

  // Handler para mudança no campo telefone
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTelefone(e.target.value);
    setCandidateFormData({ ...candidateFormData, telefone: formatted });
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setCandidateFormData({ ...candidateFormData, cpf: formatted });
  };

  const renderCandidateFormFields = () => {
    const today = new Date().toISOString().split('T')[0];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="modern-form-field">
          <label htmlFor="candidateNome" className="modern-form-label">
            Nome
          </label>
          <div className="modern-form-input-wrapper">
            <User size={20} className="modern-form-input-icon" />
            <input
              id="candidateNome"
              type="text"
              value={candidateFormData.nome}
              onChange={(e) => setCandidateFormData({ ...candidateFormData, nome: e.target.value })}
              placeholder="Digite o nome completo"
              required
              className="modern-input"
            />
          </div>
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateEmail" className="modern-form-label">
            Email
          </label>
          <div className="modern-form-input-wrapper">
            <Mail size={20} className="modern-form-input-icon" />
            <input
              id="candidateEmail"
              type="email"
              value={candidateFormData.email}
              onChange={(e) => setCandidateFormData({ ...candidateFormData, email: e.target.value })}
              placeholder="candidato@email.com"
              required
              className="modern-input"
            />
          </div>
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateTelefone" className="modern-form-label">
            Telefone
          </label>
          <div className="modern-form-input-wrapper">
            <Phone size={20} className="modern-form-input-icon" />
            <input
              id="candidateTelefone"
              type="text"
              value={candidateFormData.telefone}
              onChange={handleTelefoneChange}
              placeholder="(00) 00000-0000"
              maxLength={15}
              className="modern-input"
            />
          </div>
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateCPF" className="modern-form-label">
            CPF <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <div className="modern-form-input-wrapper">
            <CreditCard size={20} className="modern-form-input-icon" />
            <input
              id="candidateCPF"
              type="text"
              value={candidateFormData.cpf}
              onChange={handleCPFChange}
              placeholder="000.000.000-00"
              maxLength={14}
              required
              className="modern-input"
            />
          </div>
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateDataNascimento" className="modern-form-label">
            Data de Nascimento <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <div className="modern-form-input-wrapper">
            <Calendar size={20} className="modern-form-input-icon" />
            <input
              id="candidateDataNascimento"
              type="date"
              value={candidateFormData.dataNascimento}
              onChange={(e) => setCandidateFormData({ ...candidateFormData, dataNascimento: e.target.value })}
              required
              max={today}
              className="modern-input"
            />
          </div>
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateVaga" className="modern-form-label">
            Vaga <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <Briefcase size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', zIndex: 1 }} />
            <Select
              value={candidateFormData.processoSeletivoId}
              onValueChange={(value: string) =>
                setCandidateFormData({ ...candidateFormData, processoSeletivoId: value })
              }
              required
            >
              <SelectTrigger style={{ paddingLeft: '48px' }}>
                <SelectValue placeholder="Selecione uma vaga" />
              </SelectTrigger>
              <SelectContent>
                {processosSeletivos
                  .filter((processo) => {
                    const isDisponivel = processo.status === 'ABERTO' && processo.ativo;
                    const isAtual = processo.id === candidateFormData.processoSeletivoId;
                    return isDisponivel || isAtual;
                  })
                  .map((processo) => (
                    <SelectItem key={processo.id} value={processo.id}>
                      {processo.tituloVaga}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          {!candidateFormData.processoSeletivoId && (
            <p style={{ fontSize: '12px', color: '#ef4444', margin: '4px 0 0 0' }}>É obrigatório selecionar uma vaga</p>
          )}
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateStatus" className="modern-form-label">
            Status
          </label>
          <div style={{ position: 'relative' }}>
            <CheckCircle size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', zIndex: 1 }} />
            <Select
              value={candidateFormData.status}
              onValueChange={(value: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO') =>
                setCandidateFormData({ ...candidateFormData, status: value })
              }
            >
              <SelectTrigger style={{ paddingLeft: '48px' }}>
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
        </div>
        <div className="modern-form-field">
          <label htmlFor="candidateObservacoes" className="modern-form-label">
            Observações
          </label>
          <div className="modern-form-input-wrapper">
            <FileText size={20} className="modern-form-input-icon" />
            <textarea
              id="candidateObservacoes"
              value={candidateFormData.observacoes}
              onChange={(e) => setCandidateFormData({ ...candidateFormData, observacoes: e.target.value })}
              rows={3}
              placeholder="Observações sobre o candidato..."
              className="modern-input"
              style={{ paddingTop: '14px', paddingBottom: '14px', resize: 'vertical', minHeight: '80px' }}
            />
          </div>
        </div>
      </div>
    );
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
          // Garantir que todos os candidatos tenham o processoSeletivo preenchido
          const candidatosComProcesso = candidatosResponse.data.map(candidato => {
            // Se não tiver processoSeletivo incluído, buscar na lista de processos
            if (!candidato.processoSeletivo && candidato.processoSeletivoId) {
              const processo = processosResponse.data?.find(p => p.id === candidato.processoSeletivoId);
              if (processo) {
                return {
                  ...candidato,
                  processoSeletivo: {
                    id: processo.id,
                    tituloVaga: processo.tituloVaga
                  }
                };
              }
            }
            return candidato;
          });
          setCandidatos(candidatosComProcesso);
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
      const salarioValue = jobFormData.salario ? parseFloat(jobFormData.salario) : undefined;
      const processoData = {
        tituloVaga: jobFormData.tituloVaga,
        departamento: jobFormData.departamento || undefined,
        descricao: jobFormData.descricao,
        requisitos: jobFormData.requisitos || undefined,
        salario: salarioValue,
        status: 'ABERTO' as const,
        ativo: true
      };

      if (editingJobId) {
        // Atualizar processo existente
        const response = await apiService.updateProcessoSeletivo(editingJobId, processoData);
        if (response.success && response.data) {
          setProcessosSeletivos((prev) =>
            prev.map((p) => (p.id === editingJobId ? response.data! : p))
          );
          setJobFormData({ 
            tituloVaga: '', 
            departamento: '', 
            descricao: '', 
            requisitos: '',
            salario: ''
          });
          setEditingJobId(null);
          setShowJobForm(false);
        } else {
          showToast.error('Erro ao atualizar processo seletivo: ' + (response.error || 'Erro desconhecido'));
        }
      } else {
        // Criar novo processo
        const response = await apiService.createProcessoSeletivo(processoData);
        if (response.success && response.data) {
          setProcessosSeletivos([...processosSeletivos, response.data]);
          setJobFormData({ 
            tituloVaga: '', 
            departamento: '', 
            descricao: '', 
            requisitos: '',
            salario: ''
          });
          setShowJobForm(false);
          showToast.success('Processo seletivo criado com sucesso!');
        } else {
          showToast.error('Erro ao criar processo seletivo: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar processo seletivo:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao salvar processo seletivo. Tente novamente.');
    }
  };

  const handleEditJob = (processo: ProcessoSeletivo) => {
    setEditingJobId(processo.id);
    const salario = processo.salario ? processo.salario.toString() : '';
    setJobFormData({
      tituloVaga: processo.tituloVaga,
      departamento: processo.departamento || '',
      descricao: processo.descricao,
      requisitos: processo.requisitos || '',
      salario: salario
    });
    setShowJobForm(true);
  };

  const handleChangeJobStatus = async (processoId: string) => {
    try {
      const response = await apiService.updateProcessoSeletivo(processoId, { status: newJobStatus });
      if (response.success && response.data) {
        setProcessosSeletivos((prev) =>
          prev.map((p) => (p.id === processoId ? response.data! : p))
        );
        setChangingStatusJobId(null);
        showToast.success('Status atualizado com sucesso!');
      } else {
        showToast.error('Erro ao atualizar status: ' + (response.error || 'Erro desconhecido'));
        }
      } catch (error) {
        console.error('Erro ao atualizar status:', error);
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        showToast.error(errorMessage || 'Erro ao atualizar status. Tente novamente.');
      }
    };

  const handleOpenChangeJobStatus = (processo: ProcessoSeletivo) => {
    setChangingStatusJobId(processo.id);
    setNewJobStatus(processo.status);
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

  const handleViewCandidate = async (candidato: Candidato) => {
    // Buscar dados completos do candidato para garantir que temos o processo seletivo
    try {
      const response = await apiService.getCandidato(candidato.id);
      if (response.success && response.data) {
        // Garantir que temos o processo seletivo
        const candidatoCompleto = response.data;
        if (!candidatoCompleto.processoSeletivo && candidatoCompleto.processoSeletivoId) {
          // Buscar o processo seletivo se não estiver incluído
          const processo = processosSeletivos.find(p => p.id === candidatoCompleto.processoSeletivoId);
          if (processo) {
            candidatoCompleto.processoSeletivo = {
              id: processo.id,
              tituloVaga: processo.tituloVaga
            };
          }
        }
        setViewingCandidate(candidatoCompleto);
      } else {
        // Se não conseguir buscar, tentar usar os dados locais
        const candidatoCompleto = candidato;
        if (!candidatoCompleto.processoSeletivo && candidatoCompleto.processoSeletivoId) {
          const processo = processosSeletivos.find(p => p.id === candidatoCompleto.processoSeletivoId);
          if (processo) {
            candidatoCompleto.processoSeletivo = {
              id: processo.id,
              tituloVaga: processo.tituloVaga
            };
          }
        }
        setViewingCandidate(candidatoCompleto);
      }
    } catch (error) {
      console.error('Erro ao buscar detalhes do candidato:', error);
      // Em caso de erro, usar dados locais
      const candidatoCompleto = candidato;
      if (!candidatoCompleto.processoSeletivo && candidatoCompleto.processoSeletivoId) {
        const processo = processosSeletivos.find(p => p.id === candidatoCompleto.processoSeletivoId);
        if (processo) {
          candidatoCompleto.processoSeletivo = {
            id: processo.id,
            tituloVaga: processo.tituloVaga
          };
        }
      }
      setViewingCandidate(candidatoCompleto);
    }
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
      cpf: candidato.cpf ? formatCPF(candidato.cpf) : '',
      dataNascimento: candidato.dataNascimento ? formatDateForInput(candidato.dataNascimento) : '',
      status: candidato.status,
      observacoes: candidato.observacoes || '',
      processoSeletivoId: candidato.processoSeletivoId
    });
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!candidateFormData.processoSeletivoId) {
      showToast.warning('Por favor, selecione uma vaga para o candidato.');
      return;
    }
    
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

      const cpfLimpo = candidateFormData.cpf ? unformatCPF(candidateFormData.cpf) : '';
      if (cpfLimpo.length !== 11) {
        showToast.warning('CPF inválido. Informe 11 dígitos.');
        return;
      }

      if (!candidateFormData.dataNascimento) {
        showToast.warning('Data de nascimento é obrigatória.');
        return;
      }
      const dataNascimentoDate = new Date(candidateFormData.dataNascimento);
      if (Number.isNaN(dataNascimentoDate.getTime())) {
        showToast.warning('Data de nascimento inválida.');
        return;
      }

      const candidatoData = {
        nome: candidateFormData.nome,
        email: candidateFormData.email,
        cpf: cpfLimpo,
        dataNascimento: dataNascimentoDate.toISOString(),
        telefone: telefoneFormatado,
        status: candidateFormData.status,
        observacoes: candidateFormData.observacoes || undefined,
        processoSeletivoId: candidateFormData.processoSeletivoId,
      };

      if (editingCandidateId) {
        const response = await apiService.updateCandidato(editingCandidateId, candidatoData);
        if (response.success && response.data) {
          setCandidatos((prev) => {
            if (response.data!.status === 'CONTRATADO' || response.data!.ativo === false) {
              return prev.filter(c => c.id !== editingCandidateId);
            }
            return prev.map(c => {
              if (c.id === editingCandidateId) {
                const updatedCandidato = response.data!;
                // Garantir que o processoSeletivo está presente
                if (!updatedCandidato.processoSeletivo && updatedCandidato.processoSeletivoId) {
                  const processo = processosSeletivos.find(p => p.id === updatedCandidato.processoSeletivoId);
                  if (processo) {
                    updatedCandidato.processoSeletivo = {
                      id: processo.id,
                      tituloVaga: processo.tituloVaga
                    };
                  }
                }
                return updatedCandidato;
              }
              return c;
            });
          });
          setEditingCandidateId(null);
          setCandidateFormData(emptyCandidateForm);
          showToast.success('Candidato atualizado com sucesso!');
        } else {
          showToast.error('Erro ao atualizar candidato: ' + (response.error || 'Erro desconhecido'));
        }
      } else {
        const response = await apiService.createCandidato(candidatoData);
        if (response.success && response.data) {
          const novoCandidato = response.data;
          // Garantir que o processoSeletivo está presente
          if (!novoCandidato.processoSeletivo && novoCandidato.processoSeletivoId) {
            const processo = processosSeletivos.find(p => p.id === novoCandidato.processoSeletivoId);
            if (processo) {
              novoCandidato.processoSeletivo = {
                id: processo.id,
                tituloVaga: processo.tituloVaga
              };
            }
          }
          setCandidatos((prev) => [...prev, novoCandidato]);
          setShowCreateCandidateDialog(false);
          setCandidateFormData(emptyCandidateForm);
          showToast.success('Candidato criado com sucesso!');
        } else {
          showToast.error('Erro ao criar candidato: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar candidato:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao salvar candidato. Tente novamente.');
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    try {
      const response = await apiService.deleteCandidato(id);
      if (response.success) {
        setCandidatos(candidatos.filter(c => c.id !== id));
        showToast.success('Candidato excluído com sucesso!');
      } else {
        showToast.error('Erro ao excluir candidato: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir candidato:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao excluir candidato. Tente novamente.');
    }
  };

  const handleChangeStatus = async (candidatoId: string) => {
    try {
      const response = await apiService.updateCandidato(candidatoId, { status: newStatus });
      if (response.success && response.data) {
        setCandidatos((prev) => {
          const updated = prev.map(c => 
            c.id === candidatoId ? { ...c, status: response.data!.status } : c
          );
          return updated;
        });
        setChangingStatusCandidateId(null);
        showToast.success('Status atualizado com sucesso!');
      } else {
        showToast.error('Erro ao atualizar status: ' + (response.error || 'Erro desconhecido'));
        }
      } catch (error) {
        console.error('Erro ao atualizar status:', error);
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        showToast.error(errorMessage || 'Erro ao atualizar status. Tente novamente.');
      }
    };

  const handleOpenChangeStatus = (candidato: Candidato) => {
    setChangingStatusCandidateId(candidato.id);
    setNewStatus(candidato.status);
  };

  const [activeTab, setActiveTab] = useState<'jobs' | 'funnel'>('jobs');

  return (
    <div className="recruitment-wrapper">
      {/* Tabs */}
      <div className="recruitment-tabs">
        <div className="recruitment-tabs-list">
          <button
            className={`recruitment-tabs-trigger ${activeTab === 'jobs' ? 'recruitment-tabs-trigger-active' : ''}`}
            onClick={() => setActiveTab('jobs')}
          >
            <Briefcase size={18} style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }} />
            Vagas
          </button>
          <button
            className={`recruitment-tabs-trigger ${activeTab === 'funnel' ? 'recruitment-tabs-trigger-active' : ''}`}
            onClick={() => setActiveTab('funnel')}
          >
            <UserPlus size={18} style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }} />
            Funil de Candidatos
          </button>
        </div>

        {activeTab === 'jobs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Job Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Dialog 
              open={showJobForm} 
              onOpenChange={(open) => {
                setShowJobForm(open);
                if (!open) {
                  setEditingJobId(null);
                  setJobFormData({ 
                    tituloVaga: '', 
                    departamento: '', 
                    descricao: '', 
                    requisitos: '',
                    salario: ''
                  });
                }
              }}
            >
              <DialogTrigger asChild>
                <button 
                  className="modern-button"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
                  onClick={() => {
                    setEditingJobId(null);
                    setJobFormData({ 
                      tituloVaga: '', 
                      departamento: '', 
                      descricao: '', 
                      requisitos: '',
                      salario: ''
                    });
                  }}
                >
                  <Plus size={20} />
                  <span>Nova Vaga</span>
                </button>
              </DialogTrigger>
              <DialogContent className="recruitment-dialog">
                <DialogHeader>
                  <DialogTitle className="recruitment-dialog-title">{editingJobId ? 'Editar Vaga' : 'Nova Vaga'}</DialogTitle>
                  <DialogDescription className="recruitment-dialog-description">
                    {editingJobId ? 'Atualize os dados da vaga' : 'Preencha os dados para criar uma nova vaga de emprego'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleJobSubmit} className="modern-form">
                  <div className="modern-form-field">
                    <label htmlFor="tituloVaga" className="modern-form-label">
                      Título da Vaga
                    </label>
                    <div className="modern-form-input-wrapper">
                      <Briefcase size={20} className="modern-form-input-icon" />
                      <input
                        id="tituloVaga"
                        type="text"
                        value={jobFormData.tituloVaga}
                        onChange={(e) => setJobFormData({ ...jobFormData, tituloVaga: e.target.value })}
                        placeholder="Ex: Desenvolvedor Full Stack"
                        required
                        className="modern-input"
                      />
                    </div>
                  </div>
                  <div className="modern-form-field">
                    <label htmlFor="departamento" className="modern-form-label">
                      Departamento
                    </label>
                    <div className="modern-form-input-wrapper">
                      <Building size={20} className="modern-form-input-icon" />
                      <input
                        id="departamento"
                        type="text"
                        value={jobFormData.departamento}
                        onChange={(e) => setJobFormData({ ...jobFormData, departamento: e.target.value })}
                        placeholder="Ex: Tecnologia"
                        required
                        className="modern-input"
                      />
                    </div>
                  </div>
                  <div className="modern-form-field">
                    <label htmlFor="salario" className="modern-form-label">
                      Salário
                    </label>
                    <div className="modern-form-input-wrapper">
                      <DollarSign size={20} className="modern-form-input-icon" />
                      <input
                        id="salario"
                        type="number"
                        step="0.01"
                        value={jobFormData.salario}
                        onChange={(e) => setJobFormData({ ...jobFormData, salario: e.target.value })}
                        placeholder="Ex: 5000.00"
                        className="modern-input"
                      />
                    </div>
                  </div>
                  <div className="modern-form-field">
                    <label htmlFor="descricao" className="modern-form-label">
                      Descrição
                    </label>
                    <div className="modern-form-input-wrapper">
                      <FileText size={20} className="modern-form-input-icon" />
                      <textarea
                        id="descricao"
                        value={jobFormData.descricao}
                        onChange={(e) => setJobFormData({ ...jobFormData, descricao: e.target.value })}
                        rows={3}
                        placeholder="Descreva a vaga..."
                        required
                        className="modern-input"
                        style={{ paddingTop: '14px', paddingBottom: '14px', resize: 'vertical', minHeight: '80px' }}
                      />
                    </div>
                  </div>
                  <div className="modern-form-field">
                    <label htmlFor="requisitos" className="modern-form-label">
                      Requisitos
                    </label>
                    <div className="modern-form-input-wrapper">
                      <FileText size={20} className="modern-form-input-icon" />
                      <textarea
                        id="requisitos"
                        value={jobFormData.requisitos}
                        onChange={(e) => setJobFormData({ ...jobFormData, requisitos: e.target.value })}
                        rows={3}
                        placeholder="Liste os requisitos..."
                        required
                        className="modern-input"
                        style={{ paddingTop: '14px', paddingBottom: '14px', resize: 'vertical', minHeight: '80px' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
                    <button type="button" onClick={() => setShowJobForm(false)} className="modern-button" style={{ background: 'rgba(255, 255, 255, 0.8)', border: '2px solid #e5e7eb', color: '#6b7280' }}>
                      Cancelar
                    </button>
                    <button type="submit" className="modern-button">
                      {editingJobId ? 'Salvar Alterações' : 'Criar Vaga'}
                    </button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="recruitment-search-card modern-card">
            <div className="recruitment-search-wrapper">
              <Search className="recruitment-search-icon" />
              <input
                type="text"
                placeholder="Buscar vagas por título ou departamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="recruitment-search-input"
              />
            </div>
          </div>

          {/* Jobs Table */}
          <div className="recruitment-table-card modern-card">
            <div className="recruitment-table-header">
              <h2 className="recruitment-table-title">Processos Seletivos</h2>
              <span style={{ fontSize: '16px', color: '#6b7280', fontWeight: 500 }}>({filteredProcessos.length})</span>
            </div>
            {isLoading ? (
              <div className="recruitment-loading">
                <div className="recruitment-spinner"></div>
                <p className="recruitment-loading-text">Carregando processos seletivos...</p>
              </div>
            ) : filteredProcessos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '64px 32px', color: '#9ca3af', fontSize: '16px' }}>
                Nenhum processo seletivo encontrado
              </div>
            ) : (
              <ModernTable<ProcessoSeletivo>
                columns={[
                  {
                    key: 'tituloVaga',
                    label: 'Título',
                    className: 'recruitment-table-cell-name',
                  },
                  {
                    key: 'departamento',
                    label: 'Departamento',
                    render: (processo) => processo.departamento || '-',
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (processo) => (
                      <span className={`recruitment-status-badge recruitment-status-badge-${processo.status.toLowerCase()}`}>
                        {getStatusLabel(processo.status)}
                      </span>
                    ),
                  },
                  {
                    key: 'candidatos',
                    label: 'Candidatos',
                    render: (processo) => processo.candidatos?.length || 0,
                  },
                  {
                    key: 'dataAbertura',
                    label: 'Data de Abertura',
                    render: (processo) => new Date(processo.dataAbertura).toLocaleDateString('pt-BR'),
                  },
                ]}
                data={filteredProcessos}
                title="Processos Seletivos"
                count={filteredProcessos.length}
                isLoading={isLoading}
                emptyMessage="Nenhum processo seletivo encontrado"
                renderActions={(processo) => (
                  <>
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          className="recruitment-action-button recruitment-action-view"
                          onClick={() => setViewingJob(processo)}
                          title="Ver detalhes"
                        >
                                  <Eye size={20} />
                        </button>
                      </DialogTrigger>
                              <DialogContent className="detail-modal-content">
                                {viewingJob && (
                                  <>
                                    <DialogHeader className="detail-modal-header">
                                      <DialogTitle className="detail-modal-title">{viewingJob.tituloVaga}</DialogTitle>
                                      <DialogDescription className="detail-modal-description">
                                        Detalhes completos da vaga
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="detail-modal-body">
                                      {viewingJob.departamento && (
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <Building className="detail-field-label-icon" />
                                          Departamento
                                        </div>
                                        <p className="detail-field-value">{viewingJob.departamento}</p>
                                      </div>
                                      )}
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <FileText className="detail-field-label-icon" />
                                          Descrição
                                        </div>
                                        <p className="detail-field-value">{viewingJob.descricao}</p>
                                      </div>
                                      {viewingJob.requisitos && (
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <CheckCircle className="detail-field-label-icon" />
                                          Requisitos
                                        </div>
                                        <p className="detail-field-value">{viewingJob.requisitos}</p>
                                      </div>
                                      )}
                                      {viewingJob.salario && (
                                        <div className="detail-field">
                                          <div className="detail-field-label">
                                            <DollarSign className="detail-field-label-icon" />
                                            Salário
                                          </div>
                                          <p className="detail-field-value">
                                            R$ {parseFloat(viewingJob.salario.toString()).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                          </p>
                                        </div>
                                      )}
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <Briefcase className="detail-field-label-icon" />
                                          Informações
                                        </div>
                                        <div className="detail-info-row">
                                          <span className={`detail-badge ${
                                            viewingJob.status === 'ABERTO' ? 'detail-badge-success' :
                                            viewingJob.status === 'FECHADO' ? 'detail-badge-info' :
                                            'detail-badge-danger'
                                          }`}>
                                            {getStatusLabel(viewingJob.status)}
                                          </span>
                                          <div className="detail-info-item">
                                            <User className="detail-info-item-icon" />
                                            {viewingJob.candidatos?.length || 0} candidato(s)
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </DialogContent>
                            </Dialog>
                    <button
                      className="recruitment-action-button recruitment-action-edit"
                      onClick={() => handleEditJob(processo)}
                      title="Editar processo seletivo"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="recruitment-action-button recruitment-action-status"
                      onClick={() => handleOpenChangeJobStatus(processo)}
                      title="Alterar status do processo"
                    >
                              <RefreshCw size={20} />
                    </button>
                    <Dialog 
                      open={changingStatusJobId === processo.id} 
                      onOpenChange={(open) => {
                        if (!open) {
                          setChangingStatusJobId(null);
                        }
                      }}
                    >
                              <DialogContent className="recruitment-dialog">
                                <DialogHeader>
                                  <DialogTitle className="recruitment-dialog-title">Alterar Status do Processo Seletivo</DialogTitle>
                                  <DialogDescription className="recruitment-dialog-description">
                                    Selecione o novo status para {processo.tituloVaga}
                                  </DialogDescription>
                                </DialogHeader>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div className="modern-form-field">
                                    <label className="modern-form-label">Status Atual</label>
                                    <span className={`recruitment-status-badge recruitment-status-badge-${processo.status.toLowerCase()}`}>
                                      {getStatusLabel(processo.status)}
                                    </span>
                                  </div>
                                  <div className="modern-form-field">
                                    <label className="modern-form-label">Novo Status</label>
                                    <Select
                                      value={newJobStatus}
                                      onValueChange={(value: 'ABERTO' | 'FECHADO' | 'CANCELADO') =>
                                        setNewJobStatus(value)
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="ABERTO">Aberto</SelectItem>
                                        <SelectItem value="FECHADO">Fechado</SelectItem>
                                        <SelectItem value="CANCELADO">Cancelado</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
                                    <button
                                      type="button"
                                      onClick={() => setChangingStatusJobId(null)}
                                      className="modern-button"
                                      style={{ background: 'rgba(255, 255, 255, 0.8)', border: '2px solid #e5e7eb', color: '#6b7280' }}
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      type="button"
                                      className="modern-button"
                                      onClick={() => handleChangeJobStatus(processo.id)}
                                      disabled={newJobStatus === processo.status}
                                    >
                                      Atualizar Status
                                    </button>
                                  </div>
                                </div>
                              </DialogContent>
                    </Dialog>
                  </>
                )}
              />
            )}
          </div>
          </div>
        )}

        {activeTab === 'funnel' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Funnel Stats */}
          <div className="recruitment-funnel-stats">
            {Object.entries(candidatosByStatus).map(([status, count], index) => (
              <div 
                key={status} 
                className="recruitment-funnel-stat-card modern-animate-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <p className="recruitment-funnel-stat-value">{count}</p>
                <p className="recruitment-funnel-stat-label">{status}</p>
              </div>
            ))}
          </div>

          {/* Candidates Table */}
          <div className="recruitment-table-card modern-card">
            <div className="recruitment-table-header">
              <h2 className="recruitment-table-title">Candidatos</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '16px', color: '#6b7280', fontWeight: 500 }}>({candidatos.length})</span>
                <Dialog
                  open={showCreateCandidateDialog}
                  onOpenChange={(open) => {
                    setShowCreateCandidateDialog(open);
                    if (!open) {
                      setCandidateFormData(emptyCandidateForm);
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <button
                      className="modern-button"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
                      onClick={() => {
                        setEditingCandidateId(null);
                        setCandidateFormData(emptyCandidateForm);
                      }}
                    >
                      <Plus size={20} />
                      <span>Novo Candidato</span>
                    </button>
                  </DialogTrigger>
                <DialogContent className="recruitment-dialog">
                  <DialogHeader>
                    <DialogTitle className="recruitment-dialog-title">Novo Candidato</DialogTitle>
                    <DialogDescription className="recruitment-dialog-description">
                      Cadastre um novo candidato para a vaga selecionada
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCandidateSubmit} className="space-y-4">
                    {renderCandidateFormFields()}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCreateCandidateDialog(false);
                          setCandidateFormData(emptyCandidateForm);
                        }}
                        className="modern-button"
                        style={{ background: 'rgba(255, 255, 255, 0.8)', border: '2px solid #e5e7eb', color: '#6b7280' }}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="modern-button">
                        Cadastrar
                      </button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              </div>
            </div>
            {isLoading ? (
              <div className="recruitment-loading">
                <div className="recruitment-spinner"></div>
                <p className="recruitment-loading-text">Carregando candidatos...</p>
              </div>
            ) : candidatos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '64px 32px', color: '#9ca3af', fontSize: '16px' }}>
                Nenhum candidato encontrado
              </div>
            ) : (
              <ModernTable<Candidato>
                columns={[
                  {
                    key: 'nome',
                    label: 'Nome',
                    className: 'recruitment-table-cell-name',
                  },
                  {
                    key: 'email',
                    label: 'Email',
                  },
                  {
                    key: 'telefone',
                    label: 'Telefone',
                    render: (candidato) => candidato.telefone || '-',
                  },
                  {
                    key: 'processoSeletivoId',
                    label: 'Vaga',
                    render: (candidato) => {
                      if (candidato.processoSeletivo?.tituloVaga) {
                        return candidato.processoSeletivo.tituloVaga;
                      }
                      if (candidato.processoSeletivoId) {
                        const processo = processosSeletivos.find(p => p.id === candidato.processoSeletivoId);
                        if (processo) {
                          return processo.tituloVaga;
                        }
                      }
                      return 'Vaga não informada';
                    },
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (candidato) => (
                      <span className={`recruitment-status-badge recruitment-status-badge-${candidato.status.toLowerCase()}`}>
                        {getStatusLabel(candidato.status)}
                      </span>
                    ),
                  },
                  {
                    key: 'dataInscricao',
                    label: 'Data de Inscrição',
                    render: (candidato) => new Date(candidato.dataInscricao).toLocaleDateString('pt-BR'),
                  },
                ]}
                data={candidatos}
                title="Candidatos"
                count={candidatos.length}
                isLoading={isLoading}
                emptyMessage="Nenhum candidato encontrado"
                renderActions={(candidato) => (
                  <>
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          className="recruitment-action-button recruitment-action-view"
                          onClick={() => handleViewCandidate(candidato)}
                          title="Ver detalhes"
                        >
                                  <Eye size={20} />
                        </button>
                      </DialogTrigger>
                              <DialogContent className="detail-modal-content">
                                {viewingCandidate && (
                                  <>
                                    <DialogHeader className="detail-modal-header">
                                      <DialogTitle className="detail-modal-title">{viewingCandidate.nome}</DialogTitle>
                                      <DialogDescription className="detail-modal-description">
                                        Detalhes completos do candidato
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="detail-modal-body">
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <Mail className="detail-field-label-icon" />
                                          Email
                                        </div>
                                        <p className="detail-field-value">{viewingCandidate.email}</p>
                                      </div>
                                      {viewingCandidate.telefone && (
                                        <div className="detail-field">
                                          <div className="detail-field-label">
                                            <Phone className="detail-field-label-icon" />
                                            Telefone
                                          </div>
                                          <p className="detail-field-value">
                                            {viewingCandidate.telefone.includes('(') || viewingCandidate.telefone.includes(')')
                                              ? viewingCandidate.telefone
                                              : formatTelefone(viewingCandidate.telefone)}
                                          </p>
                                        </div>
                                      )}
                                      {viewingCandidate.cpf && (
                                        <div className="detail-field">
                                          <div className="detail-field-label">
                                            <CreditCard className="detail-field-label-icon" />
                                            CPF
                                          </div>
                                          <p className="detail-field-value">{formatCPF(viewingCandidate.cpf)}</p>
                                        </div>
                                      )}
                                      {viewingCandidate.dataNascimento && (
                                        <div className="detail-field">
                                          <div className="detail-field-label">
                                            <Calendar className="detail-field-label-icon" />
                                            Data de Nascimento
                                          </div>
                                          <p className="detail-field-value">
                                            {new Date(viewingCandidate.dataNascimento).toLocaleDateString('pt-BR')}
                                          </p>
                                        </div>
                                      )}
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <Briefcase className="detail-field-label-icon" />
                                          Vaga
                                        </div>
                                        {viewingCandidate.processoSeletivo ? (
                                          <div>
                                            <p className="detail-field-value">{viewingCandidate.processoSeletivo.tituloVaga}</p>
                                            {viewingCandidate.status === 'APROVADO' && (
                                              <span className="detail-badge detail-badge-success" style={{ marginTop: '8px', display: 'inline-block' }}>
                                                ✓ Aprovado para esta vaga
                                              </span>
                                            )}
                                            {viewingCandidate.status === 'CONTRATADO' && (
                                              <span className="detail-badge detail-badge-purple" style={{ marginTop: '8px', display: 'inline-block' }}>
                                                ✓ Contratado para esta vaga
                                              </span>
                                            )}
                                          </div>
                                        ) : viewingCandidate.processoSeletivoId ? (
                                          <div>
                                            {(() => {
                                              const processo = processosSeletivos.find(p => p.id === viewingCandidate.processoSeletivoId);
                                              return processo ? (
                                                <>
                                                  <p className="detail-field-value">{processo.tituloVaga}</p>
                                                  {viewingCandidate.status === 'APROVADO' && (
                                                    <span className="detail-badge detail-badge-success" style={{ marginTop: '8px', display: 'inline-block' }}>
                                                      ✓ Aprovado para esta vaga
                                                    </span>
                                                  )}
                                                  {viewingCandidate.status === 'CONTRATADO' && (
                                                    <span className="detail-badge detail-badge-purple" style={{ marginTop: '8px', display: 'inline-block' }}>
                                                      ✓ Contratado para esta vaga
                                                    </span>
                                                  )}
                                                </>
                                              ) : (
                                                <p className="detail-field-value-secondary">Carregando informações da vaga...</p>
                                              );
                                            })()}
                                          </div>
                                        ) : (
                                          <p className="detail-field-value-secondary">Vaga não informada</p>
                                        )}
                                      </div>
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <CheckCircle className="detail-field-label-icon" />
                                          Status
                                        </div>
                                        <span className={`detail-badge ${
                                          viewingCandidate.status === 'APROVADO' || viewingCandidate.status === 'CONTRATADO' ? 'detail-badge-success' :
                                          viewingCandidate.status === 'REJEITADO' ? 'detail-badge-danger' :
                                          'detail-badge-warning'
                                        }`}>
                                          {getStatusLabel(viewingCandidate.status)}
                                        </span>
                                      </div>
                                      {viewingCandidate.observacoes && (
                                        <div className="detail-field">
                                          <div className="detail-field-label">
                                            <FileText className="detail-field-label-icon" />
                                            Observações
                                          </div>
                                          <p className="detail-field-value">{viewingCandidate.observacoes}</p>
                                        </div>
                                      )}
                                      <div className="detail-field">
                                        <div className="detail-field-label">
                                          <Calendar className="detail-field-label-icon" />
                                          Data de Inscrição
                                        </div>
                                        <p className="detail-field-value">
                                          {new Date(viewingCandidate.dataInscricao).toLocaleDateString('pt-BR')}
                                        </p>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </DialogContent>
                            </Dialog>
                            <Dialog 
                              open={changingStatusCandidateId === candidato.id} 
                              onOpenChange={(open) => {
                                if (!open) {
                                  setChangingStatusCandidateId(null);
                                }
                              }}
                            >
                              <DialogTrigger asChild>
                                <button
                                  className="recruitment-action-button recruitment-action-status"
                                  onClick={() => handleOpenChangeStatus(candidato)}
                                  title="Alterar status"
                                >
                                  <ArrowUpDown size={20} />
                                </button>
                              </DialogTrigger>
                              <DialogContent className="recruitment-dialog">
                                <DialogHeader>
                                  <DialogTitle className="recruitment-dialog-title">Alterar Status do Candidato</DialogTitle>
                                  <DialogDescription className="recruitment-dialog-description">
                                    Selecione o novo status para {candidato.nome}
                                  </DialogDescription>
                                </DialogHeader>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div className="modern-form-field">
                                    <label className="modern-form-label">Status Atual</label>
                                    <span className={`recruitment-status-badge recruitment-status-badge-${candidato.status.toLowerCase()}`}>
                                      {getStatusLabel(candidato.status)}
                                    </span>
                                  </div>
                                  <div className="modern-form-field">
                                    <label className="modern-form-label">Novo Status</label>
                                    <div style={{ position: 'relative' }}>
                                      <CheckCircle size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', zIndex: 1 }} />
                                      <Select
                                        value={newStatus}
                                        onValueChange={(value: 'TRIAGEM' | 'ENTREVISTA' | 'APROVADO' | 'REJEITADO' | 'CONTRATADO') =>
                                          setNewStatus(value)
                                        }
                                      >
                                        <SelectTrigger style={{ paddingLeft: '48px' }}>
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
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
                                    <button
                                      type="button"
                                      onClick={() => setChangingStatusCandidateId(null)}
                                      className="modern-button"
                                      style={{ background: 'rgba(255, 255, 255, 0.8)', border: '2px solid #e5e7eb', color: '#6b7280' }}
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      type="button"
                                      className="modern-button"
                                      onClick={() => handleChangeStatus(candidato.id)}
                                      disabled={newStatus === candidato.status}
                                    >
                                      Atualizar Status
                                    </button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            <Dialog open={editingCandidateId === candidato.id} onOpenChange={(open) => {
                              if (!open) {
                                setEditingCandidateId(null);
                              }
                            }}>
                              <DialogTrigger asChild>
                                <button
                                  className="recruitment-action-button recruitment-action-edit"
                                  onClick={() => handleEditCandidate(candidato)}
                                  title="Editar candidato"
                                >
                                  <Edit size={20} />
                                </button>
                              </DialogTrigger>
                              <DialogContent className="recruitment-dialog">
                                <DialogHeader>
                                  <DialogTitle className="recruitment-dialog-title">Editar Candidato</DialogTitle>
                                  <DialogDescription className="recruitment-dialog-description">
                                    Atualize as informações do candidato
                                  </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCandidateSubmit} className="space-y-4">
                                  {renderCandidateFormFields()}
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', paddingTop: '24px', borderTop: '1px solid rgba(0, 0, 0, 0.05)' }}>
                                    <button type="button" onClick={() => setEditingCandidateId(null)} className="modern-button" style={{ background: 'rgba(255, 255, 255, 0.8)', border: '2px solid #e5e7eb', color: '#6b7280' }}>
                                      Cancelar
                                    </button>
                                    <button type="submit" className="modern-button">
                                      Salvar
                                    </button>
                                  </div>
                                </form>
                              </DialogContent>
                            </Dialog>
                    <button
                      className="recruitment-action-button recruitment-action-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Tem certeza que deseja excluir o candidato ${candidato.nome}?`)) {
                          handleDeleteCandidate(candidato.id);
                        }
                      }}
                      title="Excluir candidato"
                    >
                              <Trash2 size={20} />
                    </button>
                  </>
                )}
              />
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  );
}