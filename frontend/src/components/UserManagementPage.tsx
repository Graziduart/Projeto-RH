import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Plus, Edit, Trash2, Shield, Search, RotateCw } from 'lucide-react';
import { userApi, User } from '../services/api';
import { colaboradoresApi, Colaborador } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface UserDisplay {
  id: string;
  name: string;
  email: string;
  role: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR';
  status: 'Ativo' | 'Inativo';
  department: string;
  createdDate: string;
  permissions: string[];
}

const availablePermissions = [
  'Criar usuários',
  'Editar usuários',
  'Excluir usuários',
  'Visualizar colaboradores',
  'Editar colaboradores',
  'Excluir colaboradores',
  'Relatórios',
  'Configurações',
  'Visualizar próprio perfil'
];

const rolePermissions = {
  'Administrador': ['Criar usuários', 'Editar usuários', 'Excluir usuários', 'Visualizar colaboradores', 'Editar colaboradores', 'Excluir colaboradores', 'Relatórios', 'Configurações'],
  'Gestor': ['Visualizar colaboradores', 'Editar colaboradores', 'Relatórios'],
  'Colaborador': ['Visualizar próprio perfil']
};

export function UserManagementPage() {
  const { user } = useAuth();
  const isAdmin = user?.perfil === 'ADMINISTRADOR';
  
  const [users, setUsers] = useState<UserDisplay[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingColaboradores, setIsLoadingColaboradores] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserForm, setShowUserForm] = useState(false);
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDisplay | null>(null);
  const [editingPermissions, setEditingPermissions] = useState<UserDisplay | null>(null);
  const [userFormData, setUserFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'COLABORADOR' as 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR',
    colaboradorId: ''
  });
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Converter User da API para UserDisplay
  const convertUserToDisplay = (user: User): UserDisplay => {
    const roleMap = {
      'ADMINISTRADOR': 'Administrador',
      'GESTOR': 'Gestor',
      'COLABORADOR': 'Colaborador'
    } as const;

    return {
      id: user.id,
      name: user.nome || user.colaborador?.nome || user.email.split('@')[0],
      email: user.email,
      role: user.perfil,
      status: user.ativo ? 'Ativo' : 'Inativo',
      department: user.colaborador?.departamento || 'N/A',
      createdDate: user.createdAt || new Date().toISOString(),
      permissions: rolePermissions[roleMap[user.perfil] || 'Colaborador'] || []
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

  // Carregar colaboradores quando o formulário for aberto
  useEffect(() => {
    const fetchColaboradores = async () => {
      if (showUserForm && !editingUser) {
        try {
          setIsLoadingColaboradores(true);
          
          // Buscar colaboradores ativos (o backend já retorna o campo 'usuario' se houver)
          const response = await colaboradoresApi.getColaboradores({ ativo: true });
          
          if (response.success && response.data) {
            const colaboradoresArray = Array.isArray(response.data) ? response.data : [];
            
            // Buscar todos os usuários para verificar quais colaboradores já têm usuário
            const usersResponse = await userApi.getUsers();
            const allUsers = usersResponse.success && usersResponse.data 
              ? (Array.isArray(usersResponse.data) ? usersResponse.data : [])
              : [];
            
            // Criar um Set com IDs de colaboradores que já têm usuário
            const colaboradoresComUsuario = new Set(
              allUsers
                .map(user => user.colaborador?.id)
                .filter((id): id is string => !!id)
            );
            
            // Filtrar apenas colaboradores ativos que NÃO têm usuário associado
            const colaboradoresSemUsuario = colaboradoresArray.filter(col => {
              // Verificar se o colaborador está ativo
              if (!col.ativo) return false;
              
              // Verificar se não tem usuário associado (verificar tanto no campo usuario quanto na lista de usuários)
              const hasUsuarioInField = col.usuario !== null && col.usuario !== undefined;
              const hasUsuarioInList = colaboradoresComUsuario.has(col.id);
              
              return !hasUsuarioInField && !hasUsuarioInList;
            });
            
            setColaboradores(colaboradoresSemUsuario);
          } else {
            setColaboradores([]);
          }
        } catch (error) {
          console.error('Erro ao carregar colaboradores:', error);
          setColaboradores([]);
        } finally {
          setIsLoadingColaboradores(false);
        }
      } else {
        // Limpar lista quando o formulário fechar
        setColaboradores([]);
      }
    };
    fetchColaboradores();
  }, [showUserForm, editingUser, users]);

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
          email: userFormData.email,
          perfil: userFormData.role,
          colaboradorId: userFormData.colaboradorId || undefined,
        });
        
        if (response.success && response.data) {
      setUsers(users.map(user => 
        user.id === editingUser.id 
              ? convertUserToDisplay(response.data!)
          : user
      ));
          resetUserForm();
        } else {
          alert('Erro ao atualizar usuário: ' + (response.error || 'Erro desconhecido'));
        }
    } else {
        // Validação: se não há colaboradorId, precisa informar que será necessário criar colaborador
        const hasColaboradorId = userFormData.colaboradorId && 
                                 userFormData.colaboradorId !== '';
        
        if (!hasColaboradorId) {
          const confirmar = confirm(
            'Nenhum colaborador foi selecionado. ' +
            'Para criar um usuário sem colaborador, será necessário preencher os dados do colaborador. ' +
            'Deseja continuar? (Nota: Esta funcionalidade ainda não está implementada no formulário)'
          );
          if (!confirmar) {
            return;
          }
          alert('Por favor, selecione um colaborador existente ou crie um colaborador primeiro na página de Colaboradores.');
          return;
        }

        const response = await userApi.createUser({
          nome: userFormData.nome || undefined,
          email: userFormData.email,
          senha: userFormData.senha,
          perfil: userFormData.role,
          colaboradorId: userFormData.colaboradorId || undefined,
        });
        
        if (response.success && response.data) {
          // Atualizar lista de usuários
          const refreshResponse = await userApi.getUsers();
          if (refreshResponse.success && refreshResponse.data) {
            const usersArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
            setUsers(usersArray.map(convertUserToDisplay));
          } else {
            setUsers([...users, convertUserToDisplay(response.data)]);
          }
          // Limpar a lista de colaboradores para forçar recarregamento na próxima abertura
          setColaboradores([]);
          resetUserForm();
        } else {
          alert('Erro ao criar usuário: ' + (response.error || 'Erro desconhecido'));
        }
      }
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
      alert('Erro ao salvar usuário. Verifique o console para mais detalhes.');
    }
  };

  const resetUserForm = () => {
    setUserFormData({
      nome: '',
      email: '',
      senha: '',
      role: 'COLABORADOR',
      colaboradorId: ''
    });
    setEditingUser(null);
    setShowUserForm(false);
  };

  const handleEditUser = async (user: UserDisplay) => {
    try {
      // Buscar dados completos do usuário da API para obter colaboradorId
      const response = await userApi.getUser(user.id);
      if (response.success && response.data) {
        const fullUser = response.data;
        setEditingUser(user);
        setUserFormData({
          nome: fullUser.nome || '',
          email: fullUser.email,
          senha: '',
          role: fullUser.perfil,
          colaboradorId: fullUser.colaborador?.id || ''
        });
        setShowUserForm(true);
      } else {
        // Fallback: usar dados do display se a API falhar
        setEditingUser(user);
        setUserFormData({
          nome: user.name || '',
          email: user.email,
          senha: '',
          role: user.role,
          colaboradorId: ''
        });
        setShowUserForm(true);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      // Fallback: usar dados do display
    setEditingUser(user);
    setUserFormData({
      nome: user.name || '',
      email: user.email,
      senha: '',
      role: user.role,
      colaboradorId: ''
    });
    setShowUserForm(true);
    }
  };

  const handleEditPermissions = (user: UserDisplay) => {
    setEditingPermissions(user);
    setSelectedPermissions([...user.permissions]);
    setShowPermissionsDialog(true);
  };

  const handleSavePermissions = async () => {
    if (!editingPermissions) return;

    try {
      // Determinar o perfil baseado nas permissões selecionadas
      // Se tiver permissões de administrador, definir como ADMINISTRADOR
      // Se tiver permissões de gestor, definir como GESTOR
      // Caso contrário, manter o perfil atual ou definir como COLABORADOR
      let newRole: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR' = editingPermissions.role;
      
      const hasAdminPermissions = selectedPermissions.some(p => 
        ['Criar usuários', 'Editar usuários', 'Excluir usuários', 'Configurações'].includes(p)
      );
      const hasGestorPermissions = selectedPermissions.some(p => 
        ['Editar colaboradores', 'Relatórios'].includes(p) && !hasAdminPermissions
      );

      if (hasAdminPermissions) {
        newRole = 'ADMINISTRADOR';
      } else if (hasGestorPermissions) {
        newRole = 'GESTOR';
      } else {
        newRole = 'COLABORADOR';
      }

      // Atualizar o perfil do usuário no backend
      const response = await userApi.updateUser(editingPermissions.id, {
        perfil: newRole
      });

      if (response.success && response.data) {
        // Atualizar a lista de usuários com os dados atualizados
        const updatedUser = convertUserToDisplay(response.data);
      setUsers(users.map(user => 
          user.id === editingPermissions.id ? updatedUser : user
        ));
        alert('Permissões atualizadas com sucesso! O perfil do usuário foi ajustado conforme as permissões selecionadas.');
      } else {
        alert('Erro ao atualizar permissões: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao salvar permissões:', error);
      alert('Erro ao salvar permissões. Verifique o console para mais detalhes.');
    }

    setShowPermissionsDialog(false);
    setEditingPermissions(null);
    setSelectedPermissions([]);
  };

  const handleReactivateUser = async (id: string) => {
    try {
      const response = await userApi.toggleActive(id);
      if (response.success && response.data) {
        // Atualizar a lista de usuários com os dados atualizados
        const updatedUser = convertUserToDisplay(response.data);
        setUsers(users.map(user => 
          user.id === id ? updatedUser : user
        ));
        alert('Usuário reativado com sucesso!');
      } else {
        alert('Erro ao reativar usuário: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao reativar usuário:', error);
      alert('Erro ao reativar usuário. Verifique o console para mais detalhes.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await userApi.deleteUser(id);
      if (response.success) {
        // Recarregar a lista de usuários para garantir dados atualizados
        const refreshResponse = await userApi.getUsers();
        if (refreshResponse.success && refreshResponse.data) {
          const usersArray = Array.isArray(refreshResponse.data) ? refreshResponse.data : [];
          setUsers(usersArray.map(convertUserToDisplay));
        } else {
          // Fallback: atualizar apenas o status localmente
          setUsers(users.map(user => 
            user.id === id ? { ...user, status: 'Inativo' } : user
          ));
        }
        const message = (response as any).message || 'Usuário excluído com sucesso';
        alert(message);
      } else {
        alert('Erro ao excluir usuário: ' + (response.error || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      alert('Erro ao excluir usuário. Verifique o console para mais detalhes.');
    }
  };

  const togglePermission = (permission: string) => {
    if (selectedPermissions.includes(permission)) {
      setSelectedPermissions(selectedPermissions.filter(p => p !== permission));
    } else {
      setSelectedPermissions([...selectedPermissions, permission]);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMINISTRADOR': return 'bg-red-100 text-red-800';
      case 'GESTOR': return 'bg-blue-100 text-blue-800';
      case 'COLABORADOR': return 'bg-green-100 text-green-800';
      default: return '';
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

  const getStatusColor = (status: string) => {
    return status === 'Ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Gestão de Usuários e Permissões</h1>
          <p className="text-gray-600">Gerencie usuários do sistema e suas permissões</p>
        </div>
        {isAdmin && (
          <Dialog open={showUserForm} onOpenChange={setShowUserForm}>
            <DialogTrigger asChild>
              <Button className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
              </DialogTitle>
              <DialogDescription>
                {editingUser ? 'Edite as informações do usuário' : 'Preencha os dados para criar um novo usuário'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUserSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  type="text"
                  value={userFormData.nome}
                  onChange={(e) => setUserFormData({ ...userFormData, nome: e.target.value })}
                  placeholder="Digite o nome do usuário"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={userFormData.email}
                  onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                  required
                />
              </div>
              {!editingUser && (
                <div className="space-y-2">
                  <Label htmlFor="senha">Senha</Label>
                  <Input
                    id="senha"
                    type="password"
                    value={userFormData.senha}
                    onChange={(e) => setUserFormData({ ...userFormData, senha: e.target.value })}
                    required={!editingUser}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="role">Perfil de Acesso</Label>
                <Select
                  value={userFormData.role || 'COLABORADOR'}
                  onValueChange={(value: 'ADMINISTRADOR' | 'GESTOR' | 'COLABORADOR') => 
                    setUserFormData({ ...userFormData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                    <SelectItem value="GESTOR">Gestor</SelectItem>
                    <SelectItem value="COLABORADOR">Colaborador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {!editingUser && (
              <div className="space-y-2">
                  <Label htmlFor="colaboradorId">Colaborador (Opcional)</Label>
                  <div className="flex gap-2">
                <Select
                      value={userFormData.colaboradorId || ''}
                      onValueChange={(value: string) => {
                        setUserFormData({ ...userFormData, colaboradorId: value || '' });
                      }}
                      disabled={isLoadingColaboradores}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder={isLoadingColaboradores ? "Carregando..." : "Selecione um colaborador (opcional)"} />
                  </SelectTrigger>
                  <SelectContent>
                        {colaboradores.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-gray-500">
                            Nenhum colaborador disponível
                          </div>
                        ) : (
                          colaboradores.map((col) => (
                            <SelectItem key={col.id} value={col.id}>
                              {col.nome} - {col.cargo}
                            </SelectItem>
                          ))
                        )}
                  </SelectContent>
                </Select>
                    {userFormData.colaboradorId && userFormData.colaboradorId !== '' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setUserFormData({ ...userFormData, colaboradorId: '' })}
                        className="px-3"
                        title="Limpar seleção"
                      >
                        Limpar
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    Se não selecionar um colaborador, será necessário preencher os dados do colaborador no próximo passo.
                  </p>
                </div>
              )}
              {editingUser && (
                <div className="space-y-2">
                  <Label htmlFor="colaboradorId">Colaborador Associado</Label>
                  <Input
                    id="colaboradorId"
                    value={userFormData.colaboradorId || 'Nenhum colaborador associado'}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500">
                    O colaborador associado não pode ser alterado. Para alterar, exclua e recrie o usuário.
                  </p>
              </div>
              )}
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetUserForm}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                  {editingUser ? 'Atualizar' : 'Cadastrar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuários ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D1B2A]"></div>
            </div>
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(user.role)}>
                      {getRoleLabel(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.department}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(user.status)}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(user.createdDate).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditUser(user)}
                        title="Editar usuário"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditPermissions(user)}
                        title="Editar permissões"
                      >
                        <Shield className="w-4 h-4" />
                      </Button>
                      {user.status === 'Inativo' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReactivateUser(user.id)}
                          className="bg-green-50 hover:bg-green-100 border-green-300"
                          title="Reativar usuário"
                        >
                          <RotateCw className="w-4 h-4 text-green-600" />
                        </Button>
                      ) : (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              title="Excluir usuário"
                            >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                                Tem certeza que deseja excluir o usuário {user.name}? Esta ação desativará o usuário.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteUser(user.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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

      {/* Permissions Dialog */}
      <Dialog open={showPermissionsDialog} onOpenChange={setShowPermissionsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Permissões - {editingPermissions?.name}</DialogTitle>
            <DialogDescription>
              Selecione as permissões que o usuário deve ter no sistema. O perfil será ajustado automaticamente conforme as permissões selecionadas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>Nota:</strong> As permissões são baseadas no perfil do usuário. Ao salvar, o perfil será atualizado automaticamente:
              </p>
              <ul className="text-xs text-blue-700 mt-2 ml-4 list-disc">
                <li>Permissões de administrador → Perfil: ADMINISTRADOR</li>
                <li>Permissões de gestor → Perfil: GESTOR</li>
                <li>Outras permissões → Perfil: COLABORADOR</li>
              </ul>
            </div>
            <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
              {availablePermissions.map((permission) => (
                <div key={permission} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={permission}
                    checked={selectedPermissions.includes(permission)}
                    onChange={() => togglePermission(permission)}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor={permission} className="text-sm cursor-pointer">
                    {permission}
                  </Label>
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowPermissionsDialog(false);
                  setEditingPermissions(null);
                  setSelectedPermissions([]);
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSavePermissions}
                className="bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
              >
                Salvar Permissões
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}