import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Plus, Edit, Trash2, Shield, Search } from 'lucide-react';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'Administrador' | 'Gestor' | 'Colaborador';
  status: 'Ativo' | 'Inativo';
  department: string;
  createdDate: string;
  permissions: string[];
}

const mockUsers: User[] = [
  {
    id: 1,
    name: 'Admin Sistema',
    email: 'admin@empresa.com',
    role: 'Administrador',
    status: 'Ativo',
    department: 'TI',
    createdDate: '2024-01-01',
    permissions: ['Criar usuários', 'Editar usuários', 'Excluir usuários', 'Relatórios', 'Configurações']
  },
  {
    id: 2,
    name: 'João Gestor',
    email: 'joao.gestor@empresa.com',
    role: 'Gestor',
    status: 'Ativo',
    department: 'RH',
    createdDate: '2024-02-15',
    permissions: ['Visualizar colaboradores', 'Editar colaboradores', 'Relatórios']
  },
  {
    id: 3,
    name: 'Maria Silva',
    email: 'maria.silva@empresa.com',
    role: 'Colaborador',
    status: 'Ativo',
    department: 'Marketing',
    createdDate: '2024-03-10',
    permissions: ['Visualizar próprio perfil']
  },
  {
    id: 4,
    name: 'Pedro Santos',
    email: 'pedro.santos@empresa.com',
    role: 'Gestor',
    status: 'Inativo',
    department: 'Vendas',
    createdDate: '2024-01-20',
    permissions: ['Visualizar colaboradores', 'Relatórios']
  }
];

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
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserForm, setShowUserForm] = useState(false);
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingPermissions, setEditingPermissions] = useState<User | null>(null);
  const [userFormData, setUserFormData] = useState({
    name: '',
    email: '',
    role: 'Colaborador' as 'Administrador' | 'Gestor' | 'Colaborador',
    department: '',
    status: 'Ativo' as 'Ativo' | 'Inativo'
  });
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingUser) {
      setUsers(users.map(user => 
        user.id === editingUser.id 
          ? { 
              ...user, 
              ...userFormData,
              permissions: rolePermissions[userFormData.role]
            }
          : user
      ));
    } else {
      const newUser: User = {
        id: Date.now(),
        ...userFormData,
        createdDate: new Date().toISOString().split('T')[0],
        permissions: rolePermissions[userFormData.role]
      };
      setUsers([...users, newUser]);
    }
    
    resetUserForm();
  };

  const resetUserForm = () => {
    setUserFormData({
      name: '',
      email: '',
      role: 'Colaborador',
      department: '',
      status: 'Ativo'
    });
    setEditingUser(null);
    setShowUserForm(false);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setUserFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      status: user.status
    });
    setShowUserForm(true);
  };

  const handleEditPermissions = (user: User) => {
    setEditingPermissions(user);
    setSelectedPermissions([...user.permissions]);
    setShowPermissionsDialog(true);
  };

  const handleSavePermissions = () => {
    if (editingPermissions) {
      setUsers(users.map(user => 
        user.id === editingPermissions.id 
          ? { ...user, permissions: [...selectedPermissions] }
          : user
      ));
    }
    setShowPermissionsDialog(false);
    setEditingPermissions(null);
    setSelectedPermissions([]);
  };

  const handleDeleteUser = (id: number) => {
    setUsers(users.filter(user => user.id !== id));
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
      case 'Administrador': return 'bg-red-100 text-red-800';
      case 'Gestor': return 'bg-blue-100 text-blue-800';
      case 'Colaborador': return 'bg-green-100 text-green-800';
      default: return '';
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
                <Label htmlFor="name">Nome Completo</Label>
                <Input
                  id="name"
                  value={userFormData.name}
                  onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                  required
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
              <div className="space-y-2">
                <Label htmlFor="role">Perfil de Acesso</Label>
                <Select
                  value={userFormData.role}
                  onValueChange={(value: 'Administrador' | 'Gestor' | 'Colaborador') => 
                    setUserFormData({ ...userFormData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Administrador">Administrador</SelectItem>
                    <SelectItem value="Gestor">Gestor</SelectItem>
                    <SelectItem value="Colaborador">Colaborador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Departamento</Label>
                <Input
                  id="department"
                  value={userFormData.department}
                  onChange={(e) => setUserFormData({ ...userFormData, department: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={userFormData.status}
                  onValueChange={(value: 'Ativo' | 'Inativo') => 
                    setUserFormData({ ...userFormData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inativo">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                      {user.role}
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
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditPermissions(user)}
                      >
                        <Shield className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir o usuário {user.name}? Esta ação não pode ser desfeita.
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
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Permissions Dialog */}
      <Dialog open={showPermissionsDialog} onOpenChange={setShowPermissionsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Permissões - {editingPermissions?.name}</DialogTitle>
            <DialogDescription>
              Selecione as permissões que o usuário deve ter no sistema
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {availablePermissions.map((permission) => (
                <div key={permission} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={permission}
                    checked={selectedPermissions.includes(permission)}
                    onChange={() => togglePermission(permission)}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor={permission} className="text-sm">
                    {permission}
                  </Label>
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPermissionsDialog(false)}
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