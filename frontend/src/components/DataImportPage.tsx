import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Upload, FileText, CheckCircle, XCircle, Download, AlertTriangle } from 'lucide-react';
import { importApi } from '../services/api';
import { processosSeletivosApi } from '../services/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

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
  },
  {
    name: 'Template Avaliações',
    description: 'Modelo para importação de avaliações de desempenho',
    fileName: 'template_avaliacoes.xlsx',
    type: 'avaliacoes',
    columns: [
      'Colaborador ID', 'Avaliador ID', 'Período',
      'Data Início', 'Data Fim', 'Objetivos', 'Competências', 'Resultados', 'Observações'
    ],
    requiredColumns: ['Colaborador ID', 'Avaliador ID', 'Período', 'Data Início', 'Data Fim'],
    optionalColumns: ['Objetivos', 'Competências', 'Resultados', 'Observações']
  }
];

export function DataImportPage() {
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
          alert('Erro ao baixar template: ' + (errorData.error || errorData.message || 'Erro desconhecido'));
        } else {
          const errorText = await response.text();
          alert('Erro ao baixar template: ' + errorText);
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
          alert('Erro ao baixar template: ' + (errorData.error || errorData.message || 'Erro desconhecido'));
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
      alert('Erro ao baixar template. Verifique o console para mais detalhes.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Sucesso': return 'bg-green-100 text-green-800';
      case 'Processando': return 'bg-blue-100 text-blue-800';
      case 'Erro': return 'bg-red-100 text-red-800';
      case 'Validação': return 'bg-yellow-100 text-yellow-800';
      default: return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Sucesso': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Processando': return <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />;
      case 'Erro': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'Validação': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default: return null;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Importação de Dados</h1>
          <p className="text-gray-600">Importe dados em lote através de planilhas</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Upload de Arquivo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="importType">Tipo de Importação</Label>
              <Select value={importType} onValueChange={(value) => {
                setImportType(value);
                setProcessoSeletivoId('');
                setSelectedFile(null);
                setUploadResult(null);
              }}>
                <SelectTrigger id="importType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="colaboradores">Colaboradores</SelectItem>
                  <SelectItem value="candidatos">Candidatos</SelectItem>
                  <SelectItem value="avaliacoes">Avaliações</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {importType === 'candidatos' && (
              <div className="space-y-2">
                <Label htmlFor="processoSeletivo">Processo Seletivo *</Label>
                <Select 
                  value={processoSeletivoId} 
                  onValueChange={setProcessoSeletivoId}
                  disabled={isLoadingProcessos}
                >
                  <SelectTrigger id="processoSeletivo">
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
                {processosSeletivos.length === 0 && !isLoadingProcessos && (
                  <p className="text-sm text-gray-500">Nenhum processo seletivo disponível</p>
                )}
              </div>
            )}

            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isDragging 
                  ? 'border-[#0D1B2A] bg-[#0D1B2A]/5' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Arraste e solte seu arquivo aqui ou clique para selecionar
                </p>
                <p className="text-xs text-gray-500">
                  Formatos suportados: .xlsx, .csv (máx. 10MB)
                </p>
                <input
                  type="file"
                  accept=".xlsx,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button variant="outline" className="cursor-pointer" asChild>
                    <span>Selecionar Arquivo</span>
                  </Button>
                </label>
              </div>
            </div>

            {selectedFile && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <FileText className="w-4 h-4" />
                  <span>{selectedFile.name}</span>
                  <span className="text-gray-500">
                    ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>

                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Processando...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}

                {!isUploading && (
                  <Button
                    onClick={handleUpload}
                    className="w-full bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
                  >
                    Importar Arquivo
                  </Button>
                )}
              </div>
            )}

            {uploadResult && (
              <Alert className={uploadResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <div className="flex items-center space-x-2">
                  {uploadResult.success ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <AlertDescription className="font-medium">
                    {uploadResult.message}
                  </AlertDescription>
                </div>
                {uploadResult.details && (
                  <div className="mt-2 text-sm space-y-1">
                    {uploadResult.details.map((detail, index) => {
                      // Se a linha começa com "└─", é um sub-erro
                      const isSubError = detail.trim().startsWith('└─');
                      return (
                        <div 
                          key={index} 
                          className={isSubError ? "text-gray-500 ml-4" : "text-gray-600"}
                        >
                          {isSubError ? detail : `• ${detail}`}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Templates Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Templates de Importação</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {fileTemplates.map((template, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div>
                  <h4 className="font-medium text-slate-800">{template.name}</h4>
                  <p className="text-sm text-gray-600">{template.description}</p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs">
                    <strong className="text-gray-700">Colunas obrigatórias:</strong>
                    <div className="mt-1 text-gray-600">
                      {template.requiredColumns.map((col, idx) => (
                        <span key={idx} className="inline-block mr-2 mb-1 px-2 py-0.5 bg-red-50 text-red-700 rounded">
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-xs">
                    <strong className="text-gray-700">Colunas opcionais:</strong>
                    <div className="mt-1 text-gray-600">
                      {template.optionalColumns.map((col, idx) => (
                        <span key={idx} className="inline-block mr-2 mb-1 px-2 py-0.5 bg-gray-50 text-gray-600 rounded">
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownloadTemplate(template.type)}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Template
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Import History */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Importações</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingHistory ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D1B2A]"></div>
            </div>
          ) : importHistory.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Nenhum histórico de importação disponível</p>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Arquivo</TableHead>
                <TableHead>Tamanho</TableHead>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registros</TableHead>
                <TableHead>Válidos</TableHead>
                <TableHead>Erros</TableHead>
                <TableHead>Detalhes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {importHistory.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.fileName}</TableCell>
                  <TableCell>{record.fileSize}</TableCell>
                  <TableCell>{new Date(record.uploadDate).toLocaleString('pt-BR')}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(record.status)}
                      <Badge className={getStatusColor(record.status)}>
                        {record.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>{record.recordsTotal}</TableCell>
                  <TableCell className="text-green-600 font-medium">
                    {record.recordsValid}
                  </TableCell>
                  <TableCell className="text-red-600 font-medium">
                    {record.recordsInvalid}
                  </TableCell>
                  <TableCell>
                    {record.errors.length > 0 && (
                      <Button variant="outline" size="sm">
                        Ver Erros ({record.errors.length})
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>

      {/* Import Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Diretrizes de Importação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-slate-800 mb-2">Formatos Aceitos</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Arquivos Excel (.xlsx)</li>
                <li>• Arquivos CSV (.csv)</li>
                <li>• Tamanho máximo: 10MB</li>
                <li>• Codificação UTF-8 recomendada</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-slate-800 mb-2">Validações</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• CPF deve ter formato válido (11 dígitos, apenas números)</li>
                <li>• Email deve ser único no sistema e ter formato válido</li>
                <li>• Campos obrigatórios não podem estar vazios</li>
                <li>• Datas no formato DD/MM/AAAA (ex: 15/03/1990)</li>
                <li>• Telefone no formato (00) 00000-0000 ou (00) 0000-0000</li>
                <li>• Salário pode ser número com ou sem decimais (ex: 5000 ou 5000.00)</li>
                <li>• CEP no formato 00000-000 ou apenas números</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}