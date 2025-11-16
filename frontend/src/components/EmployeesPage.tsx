import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Plus, Edit, Trash2, Search, RotateCw } from 'lucide-react';
import { colaboradoresApi } from '../services/api';

interface Employee {
  id: string;
  nome: string;
  cargo: string;
  departamento: string;
  ativo: boolean;
  dataAdmissao: string;
  dataNascimento: string;
  cpf: string;
  salario?: number;
  dataDemissao?: string;
  empresa: {
    id: string;
    nomeFantasia: string;
  };
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    nome: '',
    cargo: '',
    departamento: '',
    cpf: '',
    dataNascimento: '',
    salario: '',
    dataAdmissao: '',
    ativo: true
  });

  // Função para formatar CPF (000.000.000-00)
  const formatCPF = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');
    
    // Limita a 11 dígitos
    const limitedNumbers = numbers.slice(0, 11);
    
    // Aplica a máscara
    if (limitedNumbers.length <= 3) {
      return limitedNumbers;
    } else if (limitedNumbers.length <= 6) {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3)}`;
    } else if (limitedNumbers.length <= 9) {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6)}`;
    } else {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6, 9)}-${limitedNumbers.slice(9, 11)}`;
    }
  };

  // Função para remover formatação do CPF (apenas números)
  const unformatCPF = (value: string): string => {
    return value.replace(/\D/g, '');
  };

  // Handler para mudança no campo CPF
  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setFormData({ ...formData, cpf: formatted });
  };

  const filteredEmployees = employees.filter(employee =>
    employee.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.departamento.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setIsLoading(true);
        const response = await colaboradoresApi.getColaboradores();
        if (response.success && response.data) {
          // Garantir que os dados sejam um array
          const colaboradores = Array.isArray(response.data) ? response.data : [];
          setEmployees(colaboradores);
        } else {
          console.warn('Resposta da API não contém dados válidos:', response);
          setEmployees([]);
        }
      } catch (error) {
        console.error('Erro ao carregar colaboradores:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validar CPF antes de enviar
      const cpfNumbers = unformatCPF(formData.cpf);
      if (cpfNumbers.length !== 11) {
        alert('CPF deve conter exatamente 11 dígitos');
        return;
      }

      const employeeData: any = {
        nome: formData.nome,
        cargo: formData.cargo,
        departamento: formData.departamento || undefined,
        cpf: cpfNumbers, // Enviar apenas números para o backend
        salario: formData.salario ? parseFloat(formData.salario) : undefined,
        dataNascimento: formData.dataNascimento ? new Date(formData.dataNascimento).toISOString() : undefined,
        dataAdmissao: formData.dataAdmissao ? new Date(formData.dataAdmissao).toISOString() : undefined,
        ativo: formData.ativo
      };
      
      // Remover campos undefined
      Object.keys(employeeData).forEach(key => {
        if (employeeData[key] === undefined || employeeData[key] === '') {
          delete employeeData[key];
        }
      });

      if (editingEmployee) {
        const response = await colaboradoresApi.updateColaborador(editingEmployee.id, employeeData);
        if (response.success) {
          setEmployees(employees.map(emp => 
            emp.id === editingEmployee.id 
              ? { ...emp, ...response.data }
              : emp
          ));
        }
      } else {
        const response = await colaboradoresApi.createColaborador(employeeData);
        if (response.success && response.data) {
          setEmployees([...employees, response.data]);
        }
      }
      
      resetForm();
    } catch (error) {
      console.error('Erro ao salvar colaborador:', error);
      alert('Erro ao salvar colaborador. Tente novamente.');
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      cargo: '',
      departamento: '',
      cpf: '',
      dataNascimento: '',
      salario: '',
      dataAdmissao: '',
      ativo: true
    });
    setEditingEmployee(null);
    setShowForm(false);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    // Formatar CPF ao editar (caso venha sem formatação do backend)
    const cpfFormatted = employee.cpf && (employee.cpf.includes('.') || employee.cpf.includes('-'))
      ? employee.cpf 
      : formatCPF(employee.cpf || '');
    setFormData({
      nome: employee.nome || '',
      cargo: employee.cargo || '',
      departamento: employee.departamento || '',
      cpf: cpfFormatted || '',
      dataNascimento: employee.dataNascimento ? employee.dataNascimento.split('T')[0] : '',
      salario: employee.salario?.toString() || '',
      dataAdmissao: employee.dataAdmissao ? employee.dataAdmissao.split('T')[0] : '',
      ativo: employee.ativo !== undefined ? employee.ativo : true
    });
    setShowForm(true);
  };

  const handleReactivateColaborador = async (id: string) => {
    try {
      const response = await colaboradoresApi.toggleActive(id);
      if (response.success && response.data) {
        // Atualizar a lista de colaboradores com os dados atualizados
        setEmployees(employees.map(emp => 
          emp.id === id ? { ...emp, ativo: response.data!.ativo } : emp
        ));
        alert('Colaborador reativado com sucesso!');
      } else {
        alert('Erro ao reativar colaborador: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao reativar colaborador:', error);
      alert('Erro ao reativar colaborador. Verifique o console para mais detalhes.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await colaboradoresApi.deleteColaborador(id);
      if (response.success) {
        // Se a mensagem indica desativação, atualizar o estado ao invés de remover
        // A mensagem pode vir em response.message (do backend) ou response.data.message
        const message = (response as any).message || response.data?.message || '';
        if (message && message.includes('desativado')) {
          setEmployees(employees.map(emp => 
            emp.id === id ? { ...emp, ativo: false } : emp
          ));
          alert(message || 'Colaborador desativado com sucesso');
        } else {
          setEmployees(employees.filter(emp => emp.id !== id));
          alert(message || 'Colaborador excluído com sucesso');
        }
      } else {
        alert('Erro ao excluir colaborador: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir colaborador:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      if (errorMessage.includes('foreign key') || errorMessage.includes('dependências')) {
        // Se houver dependências, tentar desativar
        try {
          const response = await colaboradoresApi.updateColaborador(id, { ativo: false });
          if (response.success) {
            setEmployees(employees.map(emp => 
              emp.id === id ? { ...emp, ativo: false } : emp
            ));
            alert('Colaborador desativado (possui dependências)');
          }
        } catch (deactivateError) {
          alert('Não é possível excluir este colaborador pois possui dependências. Tente desativá-lo.');
        }
      } else {
        alert('Erro ao excluir colaborador: ' + errorMessage);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Gestão de Colaboradores</h1>
          <p className="text-gray-600">Gerencie informações dos colaboradores</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
              <Plus className="w-4 h-4 mr-2" />
              Novo Colaborador
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingEmployee ? 'Editar Colaborador' : 'Novo Colaborador'}
              </DialogTitle>
              <DialogDescription>
                {editingEmployee ? 'Edite as informações do colaborador' : 'Preencha os dados para cadastrar um novo colaborador'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome Completo</Label>
                <Input
                  id="nome"
                  value={formData.nome || ''}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cargo">Cargo</Label>
                <Input
                  id="cargo"
                  value={formData.cargo || ''}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="departamento">Departamento</Label>
                <Input
                  id="departamento"
                  value={formData.departamento || ''}
                  onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  type="text"
                  value={formData.cpf || ''}
                  onChange={handleCPFChange}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  required
                  pattern="\d{3}\.\d{3}\.\d{3}-\d{2}"
                  title="Digite um CPF válido no formato 000.000.000-00"
                />
                {formData.cpf && unformatCPF(formData.cpf).length !== 11 && (
                  <p className="text-xs text-red-500">
                    CPF deve conter 11 dígitos
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="dataNascimento">Data de Nascimento</Label>
                <Input
                  id="dataNascimento"
                  type="date"
                  value={formData.dataNascimento || ''}
                  onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salario">Salário</Label>
                <Input
                  id="salario"
                  type="number"
                  step="0.01"
                  value={formData.salario || ''}
                  onChange={(e) => setFormData({ ...formData, salario: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dataAdmissao">Data de Admissão</Label>
                <Input
                  id="dataAdmissao"
                  type="date"
                  value={formData.dataAdmissao || ''}
                  onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  {editingEmployee ? 'Atualizar' : 'Cadastrar'}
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
              placeholder="Buscar colaboradores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Colaboradores ({filteredEmployees.length})</CardTitle>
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
                  <TableHead>Cargo</TableHead>
                  <TableHead>Departamento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data de Admissão</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">{employee.nome}</TableCell>
                    <TableCell>{employee.cargo}</TableCell>
                    <TableCell>{employee.departamento}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={employee.ativo ? 'default' : 'secondary'}
                        className={employee.ativo ? 'bg-green-100 text-green-800' : ''}
                      >
                        {employee.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(employee.dataAdmissao).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(employee)}
                          title="Editar colaborador"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        {employee.ativo ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                title="Excluir colaborador"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir o colaborador {employee.nome}? Esta ação desativará o colaborador.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(employee.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReactivateColaborador(employee.id)}
                            className="bg-green-50 hover:bg-green-100 border-green-300"
                            title="Reativar colaborador"
                          >
                            <RotateCw className="w-4 h-4 text-green-600" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}