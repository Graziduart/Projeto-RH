/**
 * Exemplo de uso do componente ModernTable
 * 
 * Este componente fornece um template reutilizável para todas as tabelas do sistema,
 * com design moderno, animações e estados de loading/empty.
 */

import React from 'react';
import { ModernTable, TableColumn } from './ModernTable';
import { Edit, Trash2, Eye } from 'lucide-react';

// Exemplo 1: Tabela simples com dados básicos
interface SimpleItem {
  id: string;
  name: string;
  email: string;
  status: string;
}

export function SimpleTableExample() {
  const data: SimpleItem[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com', status: 'Ativo' },
    { id: '2', name: 'Maria Santos', email: 'maria@example.com', status: 'Inativo' },
  ];

  const columns: TableColumn<SimpleItem>[] = [
    { key: 'name', label: 'Nome' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <ModernTable
      columns={columns}
      data={data}
      title="Lista de Usuários"
      count={data.length}
    />
  );
}

// Exemplo 2: Tabela com renderização customizada e ações
interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  createdAt: string;
}

export function AdvancedTableExample() {
  const [isLoading, setIsLoading] = React.useState(false);
  const data: User[] = [
    { id: '1', name: 'João Silva', email: 'joao@example.com', role: 'ADMIN', createdAt: '2024-01-01' },
    { id: '2', name: 'Maria Santos', email: 'maria@example.com', role: 'USER', createdAt: '2024-01-02' },
  ];

  const columns: TableColumn<User>[] = [
    {
      key: 'name',
      label: 'Nome',
      className: 'font-weight-600', // Classe CSS customizada para a célula
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'role',
      label: 'Perfil',
      // Renderização customizada com badge
      render: (user) => (
        <span className={`badge badge-${user.role.toLowerCase()}`}>
          {user.role}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Data de Criação',
      // Formatação de data
      render: (user) => new Date(user.createdAt).toLocaleDateString('pt-BR'),
    },
  ];

  const handleEdit = (user: User) => {
    console.log('Editar:', user);
  };

  const handleDelete = (user: User) => {
    console.log('Excluir:', user);
  };

  return (
    <ModernTable<User>
      columns={columns}
      data={data}
      title="Lista de Usuários"
      count={data.length}
      isLoading={isLoading}
      emptyMessage="Nenhum usuário encontrado"
      renderActions={(user) => (
        <>
          <button
            onClick={() => handleEdit(user)}
            className="modern-table-action-button modern-table-action-edit"
            title="Editar"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDelete(user)}
            className="modern-table-action-button modern-table-action-delete"
            title="Excluir"
          >
            <Trash2 size={18} />
          </button>
        </>
      )}
      // Função customizada para obter a chave única da linha
      getRowKey={(user) => user.id}
    />
  );
}

// Exemplo 3: Tabela com múltiplas ações condicionais
interface Employee {
  id: string;
  name: string;
  department: string;
  active: boolean;
}

export function ConditionalActionsExample() {
  const data: Employee[] = [
    { id: '1', name: 'João Silva', department: 'TI', active: true },
    { id: '2', name: 'Maria Santos', department: 'RH', active: false },
  ];

  const columns: TableColumn<Employee>[] = [
    { key: 'name', label: 'Nome' },
    { key: 'department', label: 'Departamento' },
    {
      key: 'active',
      label: 'Status',
      render: (emp) => (
        <span className={emp.active ? 'badge-active' : 'badge-inactive'}>
          {emp.active ? 'Ativo' : 'Inativo'}
        </span>
      ),
    },
  ];

  return (
    <ModernTable<Employee>
      columns={columns}
      data={data}
      title="Colaboradores"
      renderActions={(employee) => (
        <>
          <button
            onClick={() => console.log('Ver:', employee)}
            className="modern-table-action-button modern-table-action-view"
            title="Visualizar"
          >
            <Eye size={18} />
          </button>
          {employee.active ? (
            <button
              onClick={() => console.log('Desativar:', employee)}
              className="modern-table-action-button modern-table-action-delete"
              title="Desativar"
            >
              <Trash2 size={18} />
            </button>
          ) : (
            <button
              onClick={() => console.log('Reativar:', employee)}
              className="modern-table-action-button modern-table-action-reactivate"
              title="Reativar"
            >
              <Edit size={18} />
            </button>
          )}
        </>
      )}
    />
  );
}



