import React, { useState, useEffect } from 'react';
import { useToast } from '../hooks/useToast';
import { ConfirmationModal } from './ui/ConfirmationModal';
import { ModernTable, TableColumn } from './ui/ModernTable';
import { Plus, Edit, Trash2, Search, RotateCw, User, Briefcase, Building, CreditCard, Calendar, DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { colaboradoresApi } from '../services/api';
import './EmployeesPage.css';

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
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<string | null>(null);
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

  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    const limitedNumbers = numbers.slice(0, 11);
    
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

  const unformatCPF = (value: string): string => {
    return value.replace(/\D/g, '');
  };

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
      const cpfNumbers = unformatCPF(formData.cpf);
      if (cpfNumbers.length !== 11) {
        showToast.warning('CPF deve conter exatamente 11 dígitos');
        return;
      }

      const employeeData: any = {
        nome: formData.nome,
        cargo: formData.cargo,
        departamento: formData.departamento || undefined,
        cpf: cpfNumbers,
        salario: formData.salario ? parseFloat(formData.salario) : undefined,
        dataNascimento: formData.dataNascimento ? new Date(formData.dataNascimento).toISOString() : undefined,
        dataAdmissao: formData.dataAdmissao ? new Date(formData.dataAdmissao).toISOString() : undefined,
        ativo: formData.ativo
      };
      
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
          resetForm();
          showToast.success('Colaborador atualizado com sucesso!');
        } else {
          showToast.error(response.error || 'Erro ao atualizar colaborador');
        }
      } else {
        const response = await colaboradoresApi.createColaborador(employeeData);
        if (response.success && response.data) {
          setEmployees([...employees, response.data]);
          resetForm();
          showToast.success('Colaborador criado com sucesso!');
        } else {
          showToast.error(response.error || 'Erro ao criar colaborador');
        }
      }
    } catch (error) {
      console.error('Erro ao salvar colaborador:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao salvar colaborador. Tente novamente.');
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
        setEmployees(employees.map(emp => 
          emp.id === id ? { 
            ...emp, 
            ativo: response.data!.ativo,
            dataDemissao: undefined,
            dataAdmissao: response.data.dataAdmissao || new Date().toISOString().split('T')[0]
          } : emp
        ));
        showToast.success('Colaborador reativado com sucesso!');
      } else {
        showToast.error('Erro ao reativar colaborador: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao reativar colaborador:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao reativar colaborador. Tente novamente.');
    }
  };

  const handleDemitirClick = (id: string) => {
    setEmployeeToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDemitir = async () => {
    if (!employeeToDelete) return;
    
    try {
      const response = await colaboradoresApi.demitirColaborador(employeeToDelete);
      if (response.success && response.data) {
        setEmployees(employees.map(emp => 
          emp.id === employeeToDelete ? { ...emp, ativo: false, dataDemissao: response.data.dataDemissao } : emp
        ));
        showToast.success(response.message || 'Colaborador demitido com sucesso');
        setShowDeleteConfirm(false);
        setEmployeeToDelete(null);
      } else {
        showToast.error('Erro ao demitir colaborador: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao demitir colaborador:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error('Erro ao demitir colaborador: ' + errorMessage);
    }
  };

  return (
    <div className="employees-wrapper">
      {/* Actions Bar */}
      <div className="employees-actions">
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <button className="employees-add-button modern-button">
              <Plus size={20} />
              <span>Novo Colaborador</span>
            </button>
          </DialogTrigger>
          <DialogContent className="employees-dialog">
            <DialogHeader>
              <DialogTitle className="employees-dialog-title">
                {editingEmployee ? 'Editar Colaborador' : 'Novo Colaborador'}
              </DialogTitle>
              <DialogDescription className="employees-dialog-description">
                {editingEmployee ? 'Edite as informações do colaborador' : 'Preencha os dados para cadastrar um novo colaborador'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="employees-form">
              <div className="employees-form-field">
                <label htmlFor="emp-nome" className="employees-form-label">
                  Nome Completo
                </label>
                <div className="employees-input-wrapper">
                  <User className="employees-input-icon" />
                  <input
                    id="emp-nome"
                    type="text"
                    value={formData.nome || ''}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Digite o nome completo"
                    required
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-cargo" className="employees-form-label">
                  Cargo
                </label>
                <div className="employees-input-wrapper">
                  <Briefcase className="employees-input-icon" />
                  <input
                    id="emp-cargo"
                    type="text"
                    value={formData.cargo || ''}
                    onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                    placeholder="Digite o cargo"
                    required
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-departamento" className="employees-form-label">
                  Departamento
                </label>
                <div className="employees-input-wrapper">
                  <Building className="employees-input-icon" />
                  <input
                    id="emp-departamento"
                    type="text"
                    value={formData.departamento || ''}
                    onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                    placeholder="Digite o departamento"
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-cpf" className="employees-form-label">
                  CPF
                </label>
                <div className="employees-input-wrapper">
                  <CreditCard className="employees-input-icon" />
                  <input
                    id="emp-cpf"
                    type="text"
                    value={formData.cpf || ''}
                    onChange={handleCPFChange}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    required
                    className="employees-input modern-input"
                  />
                </div>
                {formData.cpf && unformatCPF(formData.cpf).length !== 11 && (
                  <p className="employees-form-error">
                    CPF deve conter 11 dígitos
                  </p>
                )}
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-dataNascimento" className="employees-form-label">
                  Data de Nascimento
                </label>
                <div className="employees-input-wrapper">
                  <Calendar className="employees-input-icon" />
                  <input
                    id="emp-dataNascimento"
                    type="date"
                    value={formData.dataNascimento || ''}
                    onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
                    required
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-salario" className="employees-form-label">
                  Salário
                </label>
                <div className="employees-input-wrapper">
                  <DollarSign className="employees-input-icon" />
                  <input
                    id="emp-salario"
                    type="number"
                    step="0.01"
                    value={formData.salario || ''}
                    onChange={(e) => setFormData({ ...formData, salario: e.target.value })}
                    placeholder="0.00"
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-field">
                <label htmlFor="emp-dataAdmissao" className="employees-form-label">
                  Data de Admissão
                </label>
                <div className="employees-input-wrapper">
                  <Calendar className="employees-input-icon" />
                  <input
                    id="emp-dataAdmissao"
                    type="date"
                    value={formData.dataAdmissao || ''}
                    onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
                    required
                    className="employees-input modern-input"
                  />
                </div>
              </div>
              <div className="employees-form-actions">
                <button type="button" onClick={resetForm} className="employees-button-cancel">
                  Cancelar
                </button>
                <button type="submit" className="employees-button-submit modern-button">
                  {editingEmployee ? 'Atualizar' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="employees-search-card modern-card">
        <div className="employees-search-wrapper">
          <Search className="employees-search-icon" />
          <input
            type="text"
            placeholder="Buscar colaboradores por nome, cargo ou departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="employees-search-input"
          />
        </div>
      </div>

      {/* Employees Table */}
      <ModernTable<Employee>
        columns={[
          {
            key: 'nome',
            label: 'Nome',
            className: 'employees-table-cell-name',
          },
          {
            key: 'cargo',
            label: 'Cargo',
          },
          {
            key: 'departamento',
            label: 'Departamento',
            render: (employee) => employee.departamento || '-',
          },
          {
            key: 'ativo',
            label: 'Status',
            render: (employee) => (
              <span className={`employee-status-badge ${employee.ativo ? 'employee-status-badge-active' : 'employee-status-badge-inactive'}`}>
                {employee.ativo ? 'Ativo' : 'Inativo'}
              </span>
            ),
          },
          {
            key: 'dataAdmissao',
            label: 'Data de Admissão',
            render: (employee) => new Date(employee.dataAdmissao).toLocaleDateString('pt-BR'),
          },
        ]}
        data={filteredEmployees}
        title="Lista de Colaboradores"
        count={filteredEmployees.length}
        isLoading={isLoading}
        emptyMessage="Nenhum colaborador encontrado"
        renderActions={(employee) => (
          <>
            <button
              onClick={() => handleEdit(employee)}
              className="employees-action-button employees-action-edit"
              title="Editar colaborador"
            >
                          <Edit size={20} />
            </button>
            {employee.ativo ? (
              <button
                onClick={() => handleDemitirClick(employee.id)}
                className="employees-action-button employees-action-delete"
                title="Demitir colaborador"
              >
                            <Trash2 size={20} />
              </button>
            ) : (
              <button
                onClick={() => handleReactivateColaborador(employee.id)}
                className="employees-action-button employees-action-reactivate"
                title="Reativar colaborador"
              >
                            <RotateCw size={20} />
              </button>
            )}
          </>
        )}
      />

      {/* Modal de Confirmação */}
      <ConfirmationModal
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Confirmar Demissão"
        description={employeeToDelete ? `Tem certeza que deseja demitir o colaborador? Esta ação marcará o colaborador como inativo e registrará a data de demissão para cálculo de turnover.` : ''}
        confirmText="Demitir"
        cancelText="Cancelar"
        variant="destructive"
        onConfirm={handleDemitir}
      />
    </div>
  );
}
