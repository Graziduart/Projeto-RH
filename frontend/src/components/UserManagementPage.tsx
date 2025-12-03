import React, { useState, useEffect } from 'react';
import { userApi, User } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/useToast';
import { ConfirmationModal } from './ui/ConfirmationModal';
import { ModernTable, TableColumn } from './ui/ModernTable';
import { Plus, Edit, Trash2, Search, RotateCw, User as UserIcon, Mail, Lock, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import './UserManagementPage.css';

interface UserDisplay {
  id: string;
  name: string;
  email: string;
  role: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  status: 'Ativo' | 'Inativo';
  createdDate: string;
}

export function UserManagementPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.perfil === 'ADMINISTRADOR';
  
  const [users, setUsers] = useState<UserDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDisplay | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [showReactivateConfirm, setShowReactivateConfirm] = useState(false);
  const [userToReactivate, setUserToReactivate] = useState<string | null>(null);
  const [userFormData, setUserFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'GESTOR' as 'ADMINISTRADOR' | 'GESTOR',
  });

  const convertUserToDisplay = (user: User): UserDisplay => {
    return {
      id: user.id,
      name: user.nome || user.email.split('@')[0],
      email: user.email,
      role: user.perfil,
      status: user.ativo ? 'Ativo' : 'Inativo',
      createdDate: user.createdAt || new Date().toISOString(),
    };
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const response = await userApi.getUsers();
        if (response.success && response.data) {
          const usersArray = Array.isArray(response.data) ? response.data : [];
          setUsers(usersArray.map(convertUserToDisplay));
        } else {
          console.warn('Resposta da API não contém dados válidos:', response);
          setUsers([]);
        }
      } catch (error) {
        console.error('Erro ao carregar usuários:', error);
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        const response = await userApi.updateUser(editingUser.id, {
          nome: userFormData.nome,
          email: userFormData.email,
          perfil: userFormData.role,
        });
        
        if (response.success && response.data) {
          setUsers(users.map(user => 
            user.id === editingUser.id 
              ? convertUserToDisplay(response.data!)
              : user
          ));
          resetUserForm();
          showToast.success('Usuário atualizado com sucesso!');
        } else {
          showToast.error('Erro ao atualizar usuário: ' + (response.error || 'Erro desconhecido'));
        }
      } else {
        const response = await userApi.createUser({
          nome: userFormData.nome,
          email: userFormData.email,
          senha: userFormData.senha,
          perfil: userFormData.role,
        });
        
        if (response.success && response.data) {
          const refreshResponse = await userApi.getUsers();
          if (refreshResponse.success && refreshResponse.data) {
            const usersArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setUsers(usersArray.map(convertUserToDisplay));
          } else {
            setUsers([...users, convertUserToDisplay(response.data)]);
          }
          resetUserForm();
          showToast.success('Usuário criado com sucesso!');
        } else {
          showToast.error('Erro ao criar usuário: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao salvar usuário. Tente novamente.');
    }
  };

  const resetUserForm = () => {
    setUserFormData({
      nome: '',
      email: '',
      senha: '',
      role: 'GESTOR',
    });
    setEditingUser(null);
    setShowUserForm(false);
  };

  const handleEditUser = async (user: UserDisplay) => {
    try {
      const response = await userApi.getUser(user.id);
      if (response.success && response.data) {
        const fullUser = response.data;
        setEditingUser(user);
        setUserFormData({
          nome: fullUser.nome || '',
          email: fullUser.email,
          senha: '',
          role: (fullUser.perfil === 'ADMINISTRADOR' || fullUser.perfil === 'GESTOR') ? fullUser.perfil : 'GESTOR',
        });
        setShowUserForm(true);
      } else {
        setEditingUser(user);
        setUserFormData({
          nome: user.name || '',
          email: user.email,
          senha: '',
          role: (user.role === 'ADMINISTRADOR' || user.role === 'GESTOR') ? user.role : 'GESTOR',
        });
        setShowUserForm(true);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      setEditingUser(user);
      setUserFormData({
        nome: user.name || '',
        email: user.email,
        senha: '',
        role: (user.role === 'ADMINISTRADOR' || user.role === 'GESTOR') ? user.role : 'GESTOR',
      });
      setShowUserForm(true);
    }
  };

  const handleReactivateUserClick = (id: string) => {
    setUserToReactivate(id);
    setShowReactivateConfirm(true);
  };

  const handleReactivateUser = async () => {
    if (!userToReactivate) return;
    
    try {
      const response = await userApi.toggleActive(userToReactivate);
      if (response.success && response.data) {
        const updatedUser = convertUserToDisplay(response.data);
        setUsers(users.map(user => 
          user.id === userToReactivate ? updatedUser : user
        ));
        showToast.success('Usuário reativado com sucesso!');
        setShowReactivateConfirm(false);
        setUserToReactivate(null);
      } else {
        showToast.error('Erro ao reativar usuário: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao reativar usuário:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao reativar usuário. Tente novamente.');
    }
  };

  const handleDeleteUserClick = (id: string) => {
    setUserToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      const response = await userApi.deleteUser(userToDelete);
      if (response.success) {
        const refreshResponse = await userApi.getUsers();
        if (refreshResponse.success && refreshResponse.data) {
          const usersArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
          setUsers(usersArray.map(convertUserToDisplay));
        } else {
          setUsers(users.map(user => 
            user.id === userToDelete ? { ...user, status: 'Inativo' } : user
          ));
        }
        const message = (response as any).message || 'Usuário excluído com sucesso';
        showToast.success(message);
        setShowDeleteConfirm(false);
        setUserToDelete(null);
      } else {
        showToast.error('Erro ao excluir usuário: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      showToast.error(errorMessage || 'Erro ao excluir usuário. Tente novamente.');
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMINISTRADOR': return 'user-role-badge-admin';
      case 'GESTOR': return 'user-role-badge-gestor';
      case 'COLABORADOR': return 'user-role-badge-colaborador';
      default: return 'user-role-badge-default';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMINISTRADOR': return 'Administrador';
      case 'GESTOR': return 'Gestor';
      case 'COLABORADOR': return 'Colaborador';
      default: return role;
    }
  };

  return (
    <div className="user-management-wrapper">
      {/* Actions Bar */}
      <div className="user-management-actions">
        {isAdmin && (
          <Dialog open={showUserForm} onOpenChange={setShowUserForm}>
            <DialogTrigger asChild>
              <button className="user-management-add-button modern-button">
                <Plus size={20} />
                <span>Novo Usuário</span>
              </button>
            </DialogTrigger>
            <DialogContent className="user-management-dialog">
              <DialogHeader>
                <DialogTitle className="user-management-dialog-title">
                  {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
                </DialogTitle>
                <DialogDescription className="user-management-dialog-description">
                  {editingUser ? 'Edite as informações do usuário' : 'Preencha os dados para criar um novo usuário'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUserSubmit} className="user-management-form">
                <div className="user-management-form-field">
                  <label htmlFor="user-nome" className="user-management-form-label">
                    Nome
                  </label>
                  <div className="user-management-input-wrapper">
                    <UserIcon className="user-management-input-icon" />
                    <input
                      id="user-nome"
                      type="text"
                      value={userFormData.nome}
                      onChange={(e) => setUserFormData({ ...userFormData, nome: e.target.value })}
                      placeholder="Digite o nome do usuário"
                      required
                      className="user-management-input modern-input"
                    />
                  </div>
                </div>
                <div className="user-management-form-field">
                  <label htmlFor="user-email" className="user-management-form-label">
                    Email
                  </label>
                  <div className="user-management-input-wrapper">
                    <Mail className="user-management-input-icon" />
                    <input
                      id="user-email"
                      type="email"
                      value={userFormData.email}
                      onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                      placeholder="usuario@exemplo.com"
                      required
                      className="user-management-input modern-input"
                    />
                  </div>
                </div>
                {!editingUser && (
                  <div className="user-management-form-field">
                    <label htmlFor="user-senha" className="user-management-form-label">
                      Senha
                    </label>
                    <div className="user-management-input-wrapper">
                      <Lock className="user-management-input-icon" />
                      <input
                        id="user-senha"
                        type="password"
                        value={userFormData.senha}
                        onChange={(e) => setUserFormData({ ...userFormData, senha: e.target.value })}
                        placeholder="Digite a senha"
                        required={!editingUser}
                        minLength={6}
                        className="user-management-input modern-input"
                      />
                    </div>
                  </div>
                )}
                <div className="user-management-form-field">
                  <label htmlFor="user-role" className="user-management-form-label">
                    Perfil de Acesso
                  </label>
                  <div className="user-management-select-wrapper">
                    <Shield className="user-management-select-icon" />
                    <select
                      id="user-role"
                      value={userFormData.role || 'GESTOR'}
                      onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value as 'ADMINISTRADOR' | 'GESTOR' })}
                      className="user-management-select modern-input"
                    >
                      <option value="ADMINISTRADOR">Administrador</option>
                      <option value="GESTOR">Gestor</option>
                    </select>
                  </div>
                  <p className="user-management-form-hint">
                    Colaboradores devem ser cadastrados no módulo de Colaboradores
                  </p>
                </div>
                <div className="user-management-form-actions">
                  <button type="button" onClick={resetUserForm} className="user-management-button-cancel">
                    Cancelar
                  </button>
                  <button type="submit" className="user-management-button-submit modern-button">
                    {editingUser ? 'Atualizar' : 'Cadastrar'}
                  </button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search */}
      <div className="user-management-search-card modern-card">
        <div className="user-management-search-wrapper">
          <Search className="user-management-search-icon" />
          <input
            type="text"
            placeholder="Buscar usuários por nome, email ou perfil..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="user-management-search-input"
          />
        </div>
      </div>

      {/* Users Table */}
      <ModernTable<UserDisplay>
        columns={[
          {
            key: 'name',
            label: 'Nome',
            className: 'user-management-table-cell-name',
          },
          {
            key: 'email',
            label: 'Email',
            className: 'user-management-table-cell-email',
          },
          {
            key: 'role',
            label: 'Perfil',
            render: (user) => (
              <span className={`user-role-badge ${getRoleBadgeClass(user.role)}`}>
                {getRoleLabel(user.role)}
              </span>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (user) => (
              <span className={`user-status-badge ${user.status === 'Ativo' ? 'user-status-badge-active' : 'user-status-badge-inactive'}`}>
                {user.status}
              </span>
            ),
          },
          {
            key: 'createdDate',
            label: 'Data de Criação',
            render: (user) => new Date(user.createdDate).toLocaleDateString('pt-BR'),
          },
        ]}
        data={filteredUsers}
        title="Lista de Usuários"
        count={filteredUsers.length}
        isLoading={isLoading}
        emptyMessage="Nenhum usuário encontrado"
        renderActions={(user) => (
          <>
            <button
              onClick={() => handleEditUser(user)}
              className="user-management-action-button user-management-action-edit"
              title="Editar usuário"
            >
                          <Edit size={20} />
            </button>
            {user.status === 'Inativo' ? (
              <button
                onClick={() => handleReactivateUserClick(user.id)}
                className="user-management-action-button user-management-action-reactivate"
                title="Reativar usuário"
              >
                            <RotateCw size={20} />
              </button>
            ) : (
              <button
                onClick={() => handleDeleteUserClick(user.id)}
                className="user-management-action-button user-management-action-delete"
                title="Excluir usuário"
              >
                            <Trash2 size={20} />
              </button>
            )}
          </>
        )}
      />

      {/* Modais de Confirmação */}
      <ConfirmationModal
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Confirmar Exclusão"
        description="Tem certeza que deseja excluir o usuário? Esta ação desativará o usuário."
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        onConfirm={handleDeleteUser}
      />

      <ConfirmationModal
        open={showReactivateConfirm}
        onOpenChange={setShowReactivateConfirm}
        title="Confirmar Reativação"
        description="Tem certeza que deseja reativar este usuário?"
        confirmText="Reativar"
        cancelText="Cancelar"
        variant="default"
        onConfirm={handleReactivateUser}
      />
    </div>
  );
}
