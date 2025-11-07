import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Upload, FileText, CheckCircle, XCircle, Download, AlertTriangle } from 'lucide-react';
import { importApi } from '../services/api';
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
    columns: ['Nome', 'CPF', 'Email', 'Cargo', 'Departamento', 'Data Admissão', 'Salário']
  },
  {
    name: 'Template Usuários',
    description: 'Modelo para importação de usuários do sistema',
    fileName: 'template_usuarios.xlsx',
    columns: ['Nome', 'Email', 'Perfil', 'Departamento', 'Status']
  },
  {
    name: 'Template Avaliações',
    description: 'Modelo para importação de resultados de avaliações',
    fileName: 'template_avaliacoes.xlsx',
    columns: ['CPF Colaborador', 'Período', 'Nota', 'Competências', 'Observações']
  }
];

export function DataImportPage() {
  const [importHistory, setImportHistory] = useState<ImportRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importType, setImportType] = useState<string>('colaboradores');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message: string;
    details?: string[];
  } | null>(null);

  useEffect(() => {
    const fetchImportHistory = async () => {
      try {
        setIsLoadingHistory(true);
        // O backend não tem endpoint de histórico ainda, então vamos deixar vazio
        // Quando implementar, usar: const response = await importApi.getImportHistory();
        setImportHistory([]);
      } catch (error) {
        console.error('Erro ao carregar histórico de importações:', error);
        setImportHistory([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchImportHistory();
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadResult(null);

    try {
      // Validar arquivo primeiro
      const validationResponse = await importApi.validateData(importType, selectedFile);
      
      if (!validationResponse.success) {
        setUploadResult({
          success: false,
          message: 'Erro na validação do arquivo',
          details: validationResponse.error ? [validationResponse.error] : ['Erro desconhecido na validação']
        });
        setIsUploading(false);
        return;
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
      const response = await importApi.importData(importType, selectedFile);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success && response.data) {
        const result = response.data;
        setUploadResult({
          success: true,
          message: 'Arquivo importado com sucesso!',
          details: [
            `Total de registros: ${result.total}`,
            `Registros importados: ${result.imported}`,
            `Registros com erro: ${result.failed}`,
            ...(result.errors?.slice(0, 5).map(e => `Linha ${e.row}: ${e.message}`) || [])
          ]
        });
        
        // Atualizar histórico
        // Quando o backend tiver histórico, buscar novamente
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
      const response = await importApi.getTemplate(templateType);
      
      if (response.success && response.data) {
        // Criar link de download
        const link = document.createElement('a');
        link.href = response.data.url;
        link.setAttribute('download', `template_${templateType}.xlsx`);
        link.setAttribute('target', '_blank');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert('Erro ao baixar template: ' + (response.error || 'Erro desconhecido'));
      }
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
              <Select value={importType} onValueChange={setImportType}>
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
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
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
                    {uploadResult.details.map((detail, index) => (
                      <div key={index} className="text-gray-600">• {detail}</div>
                    ))}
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
                <div className="text-xs text-gray-500">
                  <strong>Colunas:</strong> {template.columns.join(', ')}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const typeMap: Record<string, string> = {
                      'Template Colaboradores': 'colaboradores',
                      'Template Usuários': 'usuarios',
                      'Template Avaliações': 'avaliacoes'
                    };
                    handleDownloadTemplate(typeMap[template.name] || 'colaboradores');
                  }}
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
                <li>• CPF deve ter formato válido</li>
                <li>• Email deve ser único no sistema</li>
                <li>• Campos obrigatórios não podem estar vazios</li>
                <li>• Datas no formato DD/MM/AAAA</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}