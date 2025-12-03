import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ModernTable, TableColumn } from './ui/ModernTable';
import { Upload, FileText, CheckCircle, XCircle, Download, AlertTriangle, FileUp, FileCheck, FileX } from 'lucide-react';
import { importApi } from '../services/api';
import { processosSeletivosApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import './DataImportPage.css';

interface ImportRecord {
  id: number;
  fileName: string;
  fileSize: string;
  uploadDate: string;
  status: 'Sucesso' | 'Processando' | 'Erro' | 'Validação';
  recordsTotal: number;
  recordsValid: number;
  recordsInvalid: number;
  errors: string[];
}

const mockImportHistory: ImportRecord[] = [
  {
    id: 1,
    fileName: 'colaboradores_outubro_2024.xlsx',
    fileSize: '2.5 MB',
    uploadDate: '2024-10-25 14:30:00',
    status: 'Sucesso',
    recordsTotal: 150,
    recordsValid: 148,
    recordsInvalid: 2,
    errors: ['Linha 45: CPF inválido', 'Linha 89: Email duplicado']
  },
  {
    id: 2,
    fileName: 'novos_funcionarios_setembro.xlsx',
    fileSize: '1.8 MB',
    uploadDate: '2024-09-15 09:15:00',
    status: 'Sucesso',
    recordsTotal: 85,
    recordsValid: 85,
    recordsInvalid: 0,
    errors: []
  },
  {
    id: 3,
    fileName: 'update_salarios.xlsx',
    fileSize: '3.2 MB',
    uploadDate: '2024-10-20 16:45:00',
    status: 'Erro',
    recordsTotal: 200,
    recordsValid: 0,
    recordsInvalid: 200,
    errors: ['Formato de arquivo inválido', 'Colunas obrigatórias ausentes']
  }
];

const fileTemplates = [
  {
    name: 'Template Colaboradores',
    description: 'Modelo para importação de dados de colaboradores',
    fileName: 'template_colaboradores.xlsx',
    type: 'colaboradores',
    columns: [
      'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
      'Cargo', 'Departamento', 'Data Admissão', 'Salário',
      'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP'
    ],
    requiredColumns: ['Nome', 'CPF', 'Cargo', 'Data Admissão'],
    optionalColumns: ['Email', 'Telefone', 'Data Nascimento', 'Departamento', 'Salário', 'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP']
  },
  {
    name: 'Template Candidatos',
    description: 'Modelo para importação de candidatos',
    fileName: 'template_candidatos.xlsx',
    type: 'candidatos',
    columns: [
      'Nome', 'Email', 'Telefone', 'CPF', 'Data Nascimento',
      'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP',
      'Observações'
    ],
    requiredColumns: ['Nome', 'Email', 'Telefone'],
    optionalColumns: ['CPF', 'Data Nascimento', 'Rua', 'Número', 'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP', 'Observações']
  }
];

export function DataImportPage() {
  const { showToast } = useToast();
  const [importHistory, setImportHistory] = useState<ImportRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importType, setImportType] = useState<string>('colaboradores');
  const [processoSeletivoId, setProcessoSeletivoId] = useState<string>('');
  const [processosSeletivos, setProcessosSeletivos] = useState<Array<{ id: string; tituloVaga: string }>>([]);
  const [isLoadingProcessos, setIsLoadingProcessos] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message: string;
    details?: string[];
  } | null>(null);

  useEffect(() => {
    const fetchImportHistory = async () => {
      try {
        setIsLoadingHistory(true);
        const response = await importApi.getImportHistory();
        if (response.success && response.data) {
          // Verificar se response.data é um array
          let dataArray = response.data;
          
          // O backend retorna { imports: [], total: 0, page: 1, limit: 10 }
          if (response.data.imports && Array.isArray(response.data.imports)) {
            dataArray = response.data.imports;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            dataArray = response.data.data;
          } else if (response.data.items && Array.isArray(response.data.items)) {
            dataArray = response.data.items;
          } else if (!Array.isArray(response.data)) {
            // Se não for array, tentar converter ou usar array vazio
            console.warn('Histórico de importações não retornou um array:', response.data);
            setImportHistory([]);
            return;
          }
          
          // Converter dados do backend para o formato esperado
          const history = dataArray.map((item: any) => ({
            id: item.id,
            fileName: item.fileName || item.nomeArquivo,
            fileSize: item.fileSize || `${(item.tamanhoArquivo / 1024 / 1024).toFixed(2)} MB`,
            uploadDate: item.uploadDate || item.dataUpload || item.createdAt,
            status: item.status === 'SUCESSO' ? 'Sucesso' : item.status === 'ERRO' ? 'Erro' : 'Processando',
            recordsTotal: item.recordsTotal || item.totalRegistros || 0,
            recordsValid: item.recordsValid || item.registrosValidos || 0,
            recordsInvalid: item.recordsInvalid || item.registrosInvalidos || 0,
            errors: Array.isArray(item.errors) ? item.errors : Array.isArray(item.erros) ? item.erros : []
          }));
          setImportHistory(history);
        } else {
          setImportHistory([]);
        }
      } catch (error) {
        console.error('Erro ao carregar histórico de importações:', error);
        setImportHistory([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchImportHistory();
  }, []);

  useEffect(() => {
    const fetchProcessosSeletivos = async () => {
      if (importType === 'candidatos') {
        try {
          setIsLoadingProcessos(true);
          const response = await processosSeletivosApi.getProcessosSeletivos();
          if (response.success && response.data) {
            setProcessosSeletivos(response.data.map((p: any) => ({
              id: p.id,
              tituloVaga: p.tituloVaga
            })));
          }
        } catch (error) {
          console.error('Erro ao carregar processos seletivos:', error);
        } finally {
          setIsLoadingProcessos(false);
        }
      } else {
        setProcessosSeletivos([]);
        setProcessoSeletivoId('');
      }
    };

    fetchProcessosSeletivos();
  }, [importType]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    // Validar tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadResult({
        success: false,
        message: 'Arquivo muito grande',
        details: ['O arquivo deve ter no máximo 10MB']
      });
      return;
    }

    // Validar extensão
    const validExtensions = ['.xlsx', '.csv', '.xls'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!validExtensions.includes(fileExtension)) {
      setUploadResult({
        success: false,
        message: 'Formato de arquivo inválido',
        details: ['Apenas arquivos Excel (.xlsx, .xls) e CSV são permitidos']
      });
      return;
    }

      setSelectedFile(file);
      setUploadResult(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    // Validar processo seletivo para candidatos
    if (importType === 'candidatos' && !processoSeletivoId) {
      setUploadResult({
        success: false,
        message: 'Processo seletivo obrigatório',
        details: ['Selecione um processo seletivo para importar candidatos']
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadResult(null);

    try {
      // Validar arquivo primeiro (opcional - se falhar, continua com upload)
      try {
        const validationResponse = await importApi.validateData(importType, selectedFile);
        
        if (!validationResponse.success) {
          console.warn('Validação prévia falhou, mas continuando com upload:', validationResponse.error);
        }
      } catch (validationError) {
        // Se a validação falhar (ex: backend não está rodando), continua com upload
        // A validação também acontece durante o upload
        console.warn('Validação prévia não disponível, continuando com upload:', validationError);
      }

      // Simular progresso
      const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
        }
        return prev + 10;
      });
    }, 200);

      // Fazer upload
      // Para candidatos, precisamos enviar processoSeletivoId no body
      let response;
      if (importType === 'candidatos') {
        // Criar FormData com arquivo e processoSeletivoId
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('processoSeletivoId', processoSeletivoId);
        
        // Usar fetch diretamente para enviar FormData com campos adicionais
        const token = localStorage.getItem('token');
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
        const uploadResponse = await fetch(`${baseUrl}/api/import/candidatos`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        const data = await uploadResponse.json();
        response = {
          success: uploadResponse.ok && data.success,
          data: data.data,
          error: data.error || data.message
        };
      } else {
        response = await importApi.importData(importType, selectedFile);
      }
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success && response.data) {
        const result = response.data;
        
        // O backend retorna errors como número (quantidade) e results como array com detalhes
        let errorsArray: any[] = [];
        
        // Verificar se há results com erros detalhados
        if (result.results && Array.isArray(result.results)) {
          errorsArray = result.results
            .filter((r: any) => !r.success)
            .map((r: any) => ({
              row: r.row || 0,
              message: r.error || r.message || 'Erro desconhecido'
            }));
        } else if (result.errors) {
          // Se errors for um array, usar diretamente
          if (Array.isArray(result.errors)) {
            errorsArray = result.errors.map((e: any) => ({
              row: e.row || e.linha || e.line || 0,
              message: e.message || e.mensagem || e.error || 'Erro desconhecido'
            }));
          } else if (typeof result.errors === 'object' && result.errors !== null) {
            // Se for um objeto, tentar converter para array
            errorsArray = Object.entries(result.errors).map(([key, value]: [string, any]) => ({
              row: parseInt(key) || 0,
              message: typeof value === 'string' ? value : value?.message || value?.mensagem || value?.error || 'Erro desconhecido'
            }));
          }
        } else if (result.erros && Array.isArray(result.erros)) {
          errorsArray = result.erros.map((e: any) => ({
            row: e.row || e.linha || e.line || 0,
            message: e.message || e.mensagem || e.error || 'Erro desconhecido'
          }));
        }
        
        const details = [
          `Total de registros: ${result.total || result.totalRegistros || 0}`,
          `Registros importados: ${result.imported || result.registrosImportados || 0}`,
          `Registros com erro: ${typeof result.errors === 'number' ? result.errors : (result.failed || result.registrosComErro || 0)}`
        ];
        
        // Adicionar erros detalhados se houver
        if (errorsArray.length > 0) {
          const errorDetails = errorsArray.slice(0, 10).map((e: any) => {
            const row = e.row || 0;
            let message = e.message || e.error || 'Erro desconhecido';
            
            // Se a mensagem contém múltiplos erros separados por vírgula, formatar melhor
            if (message.includes(',')) {
              const errors = message.split(',').map((err: string) => err.trim());
              // Retornar cada erro em uma linha separada
              return errors.map((err: string, idx: number) => 
                idx === 0 ? `Linha ${row}: ${err}` : `  └─ ${err}`
              ).join('\n');
            }
            
            return `Linha ${row}: ${message}`;
          });
          
          // Se houver erros formatados com quebras de linha, adicionar separadamente
          errorDetails.forEach((detail: string) => {
            if (detail.includes('\n')) {
              // Dividir em múltiplas linhas
              const lines = detail.split('\n');
              details.push(...lines);
            } else {
              details.push(detail);
            }
          });
        }
        
        setUploadResult({
          success: true,
          message: 'Arquivo importado com sucesso!',
          details
        });
        
        // Limpar arquivo selecionado
        setSelectedFile(null);
        
        // Atualizar histórico
        const historyResponse = await importApi.getImportHistory();
        if (historyResponse.success && historyResponse.data) {
          // Verificar se response.data é um array
          let dataArray = historyResponse.data;
          
          // O backend retorna { imports: [], total: 0, page: 1, limit: 10 }
          if (historyResponse.data.imports && Array.isArray(historyResponse.data.imports)) {
            dataArray = historyResponse.data.imports;
          } else if (historyResponse.data.data && Array.isArray(historyResponse.data.data)) {
            dataArray = historyResponse.data.data;
          } else if (historyResponse.data.items && Array.isArray(historyResponse.data.items)) {
            dataArray = historyResponse.data.items;
          } else if (!Array.isArray(historyResponse.data)) {
            // Se não for array, não atualizar histórico
            return;
          }
          
          const history = dataArray.map((item: any) => ({
            id: item.id,
            fileName: item.fileName || item.nomeArquivo,
            fileSize: item.fileSize || `${(item.tamanhoArquivo / 1024 / 1024).toFixed(2)} MB`,
            uploadDate: item.uploadDate || item.dataUpload || item.createdAt,
            status: item.status === 'SUCESSO' ? 'Sucesso' : item.status === 'ERRO' ? 'Erro' : 'Processando',
            recordsTotal: item.recordsTotal || item.totalRegistros || 0,
            recordsValid: item.recordsValid || item.registrosValidos || 0,
            recordsInvalid: item.recordsInvalid || item.registrosInvalidos || 0,
            errors: Array.isArray(item.errors) ? item.errors : Array.isArray(item.erros) ? item.erros : []
          }));
          setImportHistory(history);
        }
      } else {
        setUploadResult({
          success: false,
          message: 'Erro na importação do arquivo',
          details: [response.error || 'Erro desconhecido']
        });
      }
    } catch (error) {
      console.error('Erro ao importar arquivo:', error);
      setUploadResult({
        success: false,
        message: 'Erro na importação do arquivo',
        details: [error instanceof Error ? error.message : 'Erro desconhecido']
      });
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleDownloadTemplate = async (templateType: string) => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      
      const response = await fetch(`${baseUrl}/api/import/template/${templateType}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        // Tentar ler como JSON se houver erro
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          showToast.error('Erro ao baixar template: ' + (errorData.error || errorData.message || 'Erro desconhecido'));
        } else {
          const errorText = await response.text();
          showToast.error('Erro ao baixar template: ' + errorText);
        }
        return;
      }

      // Verificar o Content-Type da resposta
      const contentType = response.headers.get('content-type');
      
      // Ler como array buffer para garantir que seja binário
      const arrayBuffer = await response.arrayBuffer();
      
      // Criar blob com o tipo correto
      const blob = new Blob([arrayBuffer], {
        type: contentType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      // Verificar se o blob tem tamanho válido (não é JSON de erro)
      if (blob.size < 100) {
        // Arquivo muito pequeno, provavelmente é um erro
        const text = await blob.text();
        try {
          const errorData = JSON.parse(text);
          showToast.error('Erro ao baixar template: ' + (errorData.error || errorData.message || 'Erro desconhecido'));
          return;
        } catch {
          // Não é JSON, continuar com download
        }
      }
      
      // Criar URL do blob e fazer download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `template_${templateType}.xlsx`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      
      // Limpar
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      console.error('Erro ao baixar template:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao baixar template. Tente novamente.');
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Sucesso': return 'import-status-badge-sucesso';
      case 'Processando': return 'import-status-badge-processando';
      case 'Erro': return 'import-status-badge-erro';
      case 'Validação': return 'import-status-badge-validacao';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Sucesso': return <CheckCircle size={16} className="import-status-icon" />;
      case 'Processando': return <div className="import-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />;
      case 'Erro': return <XCircle size={16} className="import-status-icon" />;
      case 'Validação': return <AlertTriangle size={16} className="import-status-icon" />;
      default: return null;
    }
  };

  return (
    <div className="import-wrapper">
      {/* Header */}
      <div className="import-header">
        <h1 className="import-title">Importação de Dados</h1>
        <p className="import-subtitle">Importe dados em lote através de planilhas</p>
      </div>

      {/* Upload Section */}
      <div className="import-upload-section">
        <div className="import-upload-card modern-card">
          <div className="import-upload-header">
            <div className="import-upload-header-icon">
              <Upload size={24} />
            </div>
            <h2 className="import-upload-header-title">Upload de Arquivo</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="modern-form-field">
              <label htmlFor="importType" className="modern-form-label">
                Tipo de Importação
              </label>
              <div style={{ position: 'relative' }}>
                <FileText size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', zIndex: 1 }} />
                <Select value={importType} onValueChange={(value) => {
                  setImportType(value);
                  setProcessoSeletivoId('');
                  setSelectedFile(null);
                  setUploadResult(null);
                }}>
                  <SelectTrigger id="importType" style={{ paddingLeft: '48px' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="colaboradores">Colaboradores</SelectItem>
                    <SelectItem value="candidatos">Candidatos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {importType === 'candidatos' && (
              <div className="modern-form-field">
                <label htmlFor="processoSeletivo" className="modern-form-label">
                  Processo Seletivo <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <FileText size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', zIndex: 1 }} />
                  <Select 
                    value={processoSeletivoId} 
                    onValueChange={setProcessoSeletivoId}
                    disabled={isLoadingProcessos}
                  >
                    <SelectTrigger id="processoSeletivo" style={{ paddingLeft: '48px' }}>
                      <SelectValue placeholder={isLoadingProcessos ? "Carregando..." : "Selecione um processo seletivo"} />
                    </SelectTrigger>
                    <SelectContent>
                      {processosSeletivos.map((processo) => (
                        <SelectItem key={processo.id} value={processo.id}>
                          {processo.tituloVaga}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {processosSeletivos.length === 0 && !isLoadingProcessos && (
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0 0' }}>Nenhum processo seletivo disponível</p>
                )}
              </div>
            )}

            <div 
              className={`import-upload-area ${isDragging ? 'import-upload-area-dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload className="import-upload-area-icon" />
              <p className="import-upload-area-text">
                Arraste e solte seu arquivo aqui ou clique para selecionar
              </p>
              <p className="import-upload-area-hint">
                Formatos suportados: .xlsx, .csv (máx. 10MB)
              </p>
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={handleFileSelect}
                className="import-file-input"
                id="file-upload"
              />
              <button
                type="button"
                className="import-upload-button"
                onClick={(e) => {
                  e.stopPropagation();
                  document.getElementById('file-upload')?.click();
                }}
              >
                <FileUp size={18} />
                <span>Selecionar Arquivo</span>
              </button>
            </div>

            {selectedFile && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="import-file-info">
                  <div className="import-file-info-icon">
                    <FileText size={20} />
                  </div>
                  <div className="import-file-info-content">
                    <p className="import-file-info-name">{selectedFile.name}</p>
                    <p className="import-file-info-size">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                {isUploading && (
                  <div className="import-progress">
                    <div className="import-progress-header">
                      <span className="import-progress-label">Processando...</span>
                      <span className="import-progress-value">{uploadProgress}%</span>
                    </div>
                    <div className="import-progress-bar">
                      <div 
                        className="import-progress-fill"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {!isUploading && (
                  <button
                    onClick={handleUpload}
                    className="modern-button"
                    style={{ width: '100%' }}
                  >
                    <FileUp size={20} />
                    <span>Importar Arquivo</span>
                  </button>
                )}
              </div>
            )}

            {uploadResult && (
              <div className={`import-upload-result ${uploadResult.success ? 'import-upload-result-success' : 'import-upload-result-error'}`}>
                <div className="import-upload-result-header">
                  {uploadResult.success ? (
                    <CheckCircle size={20} className="import-upload-result-icon" />
                  ) : (
                    <XCircle size={20} className="import-upload-result-icon" />
                  )}
                  <p className="import-upload-result-message">
                    {uploadResult.message}
                  </p>
                </div>
                {uploadResult.details && (
                  <div className="import-upload-result-details">
                    {uploadResult.details.map((detail, index) => {
                      const isSubError = detail.trim().startsWith('└─');
                      return (
                        <div 
                          key={index} 
                          className="import-upload-result-detail-item"
                          style={{ marginLeft: isSubError ? '16px' : '0' }}
                        >
                          {isSubError ? detail : `• ${detail}`}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Templates Section */}
        <div className="import-templates-card modern-card">
          <div className="import-upload-header">
            <div className="import-upload-header-icon">
              <Download size={24} />
            </div>
            <h2 className="import-upload-header-title">Templates de Importação</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {fileTemplates.map((template, index) => (
              <div key={index} className="import-template-item">
                <h4 className="import-template-name">{template.name}</h4>
                <p className="import-template-description">{template.description}</p>
                <div className="import-template-columns">
                  <div>
                    <p className="import-template-columns-label">Colunas obrigatórias:</p>
                    <div className="import-template-columns-list">
                      {template.requiredColumns.map((col, idx) => (
                        <span key={idx} className="import-template-column-badge import-template-column-badge-required">
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="import-template-columns-label">Colunas opcionais:</p>
                    <div className="import-template-columns-list">
                      {template.optionalColumns.map((col, idx) => (
                        <span key={idx} className="import-template-column-badge import-template-column-badge-optional">
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDownloadTemplate(template.type)}
                  className="import-template-download-button"
                >
                  <Download size={18} />
                  <span>Baixar Template</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Import History */}
      <div className="import-history-card modern-card">
        <div className="import-history-header">
          <h2 className="import-history-title">Histórico de Importações</h2>
        </div>
        {isLoadingHistory ? (
          <div className="import-loading">
            <div className="import-spinner"></div>
            <p className="import-loading-text">Carregando histórico...</p>
          </div>
        ) : importHistory.length === 0 ? (
          <div className="import-empty">
            Nenhum histórico de importação disponível
          </div>
        ) : (
          <ModernTable<ImportRecord>
            columns={[
              {
                key: 'fileName',
                label: 'Arquivo',
                className: 'import-history-table-cell-name',
              },
              {
                key: 'fileSize',
                label: 'Tamanho',
              },
              {
                key: 'uploadDate',
                label: 'Data/Hora',
                render: (record) => new Date(record.uploadDate).toLocaleString('pt-BR'),
              },
              {
                key: 'status',
                label: 'Status',
                render: (record) => (
                  <span className={`import-status-badge ${getStatusBadgeClass(record.status)}`}>
                    {getStatusIcon(record.status)}
                    <span>{record.status}</span>
                  </span>
                ),
              },
              {
                key: 'recordsTotal',
                label: 'Registros',
              },
              {
                key: 'recordsValid',
                label: 'Válidos',
                render: (record) => (
                  <span style={{ color: '#10b981', fontWeight: 600 }}>
                    {record.recordsValid}
                  </span>
                ),
              },
              {
                key: 'recordsInvalid',
                label: 'Erros',
                render: (record) => (
                  <span style={{ color: '#ef4444', fontWeight: 600 }}>
                    {record.recordsInvalid}
                  </span>
                ),
              },
            ]}
            data={importHistory}
            title="Histórico de Importações"
            isLoading={isLoadingHistory}
            emptyMessage="Nenhum histórico de importação disponível"
            renderActions={(record) => (
              record.errors.length > 0 ? (
                <button 
                  className="modern-button"
                  style={{ padding: '8px 16px', fontSize: '13px' }}
                  onClick={() => {
                    alert(`Erros encontrados:\n\n${record.errors.slice(0, 10).join('\n')}${record.errors.length > 10 ? `\n\n... e mais ${record.errors.length - 10} erros` : ''}`);
                  }}
                >
                  Ver Erros ({record.errors.length})
                </button>
              ) : null
            )}
          />
        )}
      </div>

      {/* Import Guidelines */}
      <div className="import-guidelines-card modern-card">
        <div className="import-guidelines-header">
          <h2 className="import-guidelines-title">Diretrizes de Importação</h2>
        </div>
        <div className="import-guidelines-grid">
          <div className="import-guidelines-section">
            <h4>Formatos Aceitos</h4>
            <ul className="import-guidelines-list">
              <li>Arquivos Excel (.xlsx)</li>
              <li>Arquivos CSV (.csv)</li>
              <li>Tamanho máximo: 10MB</li>
              <li>Codificação UTF-8 recomendada</li>
            </ul>
          </div>
          <div className="import-guidelines-section">
            <h4>Validações</h4>
            <ul className="import-guidelines-list">
              <li>CPF deve ter formato válido (11 dígitos, apenas números)</li>
              <li>Email deve ser único no sistema e ter formato válido</li>
              <li>Campos obrigatórios não podem estar vazios</li>
              <li>Datas no formato DD/MM/AAAA (ex: 15/03/1990)</li>
              <li>Telefone no formato (00) 00000-0000 ou (00) 0000-0000</li>
              <li>Salário pode ser número com ou sem decimais (ex: 5000 ou 5000.00)</li>
              <li>CEP no formato 00000-000 ou apenas números</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}