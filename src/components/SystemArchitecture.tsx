import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { 
  LogIn, 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Briefcase, 
  Target, 
  FileText, 
  Upload,
  ArrowRight,
  ArrowDown
} from 'lucide-react';

interface ModuleNode {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  connections?: string[];
  position: { x: number; y: number };
}

export function SystemArchitecture() {
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [highlightedConnections, setHighlightedConnections] = useState<string[]>([]);

  const modules: ModuleNode[] = [
    {
      id: 'login',
      name: 'Autenticação',
      icon: <LogIn className="w-6 h-6" />,
      description: 'Login, recuperação de senha, cadastro de usuário',
      connections: ['dashboard'],
      position: { x: 50, y: 50 }
    },
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: <LayoutDashboard className="w-6 h-6" />,
      description: 'People Analytics, KPIs, turnover, tempo de contratação',
      connections: ['users', 'employees', 'recruitment', 'performance', 'reports', 'import'],
      position: { x: 50, y: 200 }
    },
    {
      id: 'users',
      name: 'Gestão de Usuários',
      icon: <Users className="w-6 h-6" />,
      description: 'Usuários, permissões, controle de acesso',
      position: { x: 300, y: 100 }
    },
    {
      id: 'employees',
      name: 'Gestão de Colaboradores',
      icon: <UserPlus className="w-6 h-6" />,
      description: 'Listagem, cadastro, edição, exclusão lógica',
      position: { x: 300, y: 200 }
    },
    {
      id: 'recruitment',
      name: 'Recrutamento',
      icon: <Briefcase className="w-6 h-6" />,
      description: 'Gestão de vagas, funil de candidatos',
      position: { x: 300, y: 300 }
    },
    {
      id: 'performance',
      name: 'Avaliação de Desempenho',
      icon: <Target className="w-6 h-6" />,
      description: 'Ciclos de avaliação, resultados, feedback',
      position: { x: 300, y: 400 }
    },
    {
      id: 'reports',
      name: 'Relatórios',
      icon: <FileText className="w-6 h-6" />,
      description: 'Relatórios personalizados, filtros, export PDF/Excel',
      position: { x: 300, y: 500 }
    },
    {
      id: 'import',
      name: 'Importação de Dados',
      icon: <Upload className="w-6 h-6" />,
      description: 'Import de dados externos, validação, processamento',
      position: { x: 300, y: 600 }
    }
  ];

  const handleModuleHover = (moduleId: string) => {
    setSelectedModule(moduleId);
    const module = modules.find(m => m.id === moduleId);
    setHighlightedConnections(module?.connections || []);
  };

  const handleModuleLeave = () => {
    setSelectedModule(null);
    setHighlightedConnections([]);
  };

  const renderConnection = (from: ModuleNode, to: ModuleNode) => {
    const isHighlighted = highlightedConnections.includes(to.id) && selectedModule === from.id;
    
    return (
      <line
        key={`${from.id}-${to.id}`}
        x1={from.position.x + 140}
        y1={from.position.y + 60}
        x2={to.position.x}
        y2={to.position.y + 60}
        stroke={isHighlighted ? "#0D1B2A" : "#B0B0B0"}
        strokeWidth={isHighlighted ? "3" : "2"}
        strokeDasharray={isHighlighted ? "0" : "5,5"}
        className="transition-all duration-300"
      />
    );
  };

  const renderArrow = (from: ModuleNode, to: ModuleNode) => {
    const isHighlighted = highlightedConnections.includes(to.id) && selectedModule === from.id;
    const arrowSize = 8;
    
    return (
      <polygon
        key={`arrow-${from.id}-${to.id}`}
        points={`${to.position.x - arrowSize},${to.position.y + 60 - arrowSize/2} ${to.position.x},${to.position.y + 60} ${to.position.x - arrowSize},${to.position.y + 60 + arrowSize/2}`}
        fill={isHighlighted ? "#0D1B2A" : "#B0B0B0"}
        className="transition-all duration-300"
      />
    );
  };

  return (
    <div className="w-full h-screen bg-background p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2 text-primary">Arquitetura do Sistema Insight-RH</h1>
        <p className="text-muted-foreground">
          Fluxo de navegação e estrutura dos módulos do sistema de gestão de recursos humanos
        </p>
      </div>

      <div className="relative w-full h-[800px] bg-card border rounded-lg overflow-hidden">
        {/* SVG para conexões */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          {modules.map(module => 
            module.connections?.map(connectionId => {
              const targetModule = modules.find(m => m.id === connectionId);
              if (!targetModule) return null;
              return [
                renderConnection(module, targetModule),
                renderArrow(module, targetModule)
              ];
            })
          )}
        </svg>

        {/* Módulos */}
        {modules.map(module => (
          <Card
            key={module.id}
            className={`absolute w-[280px] p-4 cursor-pointer transition-all duration-300 border-2 ${
              selectedModule === module.id 
                ? 'border-primary shadow-lg scale-105 bg-primary/5' 
                : highlightedConnections.includes(module.id)
                ? 'border-primary/50 shadow-md bg-primary/3'
                : 'border-border hover:border-muted hover:shadow-md'
            }`}
            style={{ 
              left: `${module.position.x}px`, 
              top: `${module.position.y}px`,
              zIndex: selectedModule === module.id ? 10 : highlightedConnections.includes(module.id) ? 5 : 2
            }}
            onMouseEnter={() => handleModuleHover(module.id)}
            onMouseLeave={handleModuleLeave}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                selectedModule === module.id || highlightedConnections.includes(module.id)
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground'
              } transition-all duration-300`}>
                {module.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground mb-1 leading-tight">
                  {module.name}
                </h3>
                <p className="text-sm text-muted-foreground leading-snug">
                  {module.description}
                </p>
              </div>
            </div>
          </Card>
        ))}

        {/* Legenda do fluxo */}
        <div className="absolute bottom-4 left-4 bg-card border rounded-lg p-4" style={{ zIndex: 10 }}>
          <h4 className="font-medium mb-3 text-foreground">Fluxo de Navegação</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-primary"></div>
              <span className="text-muted-foreground">Conexão ativa (hover)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-muted border-dashed"></div>
              <span className="text-muted-foreground">Navegação disponível</span>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <strong>Fluxo Principal:</strong> Login → Dashboard → Módulos
            </div>
          </div>
        </div>

        {/* Informações do módulo selecionado */}
        {selectedModule && (
          <div className="absolute top-4 right-4 bg-primary text-primary-foreground rounded-lg p-4 max-w-xs" style={{ zIndex: 10 }}>
            <h4 className="font-medium mb-2">
              {modules.find(m => m.id === selectedModule)?.name}
            </h4>
            <p className="text-sm opacity-90">
              {modules.find(m => m.id === selectedModule)?.description}
            </p>
            {highlightedConnections.length > 0 && (
              <div className="mt-3 pt-3 border-t border-primary-foreground/20">
                <p className="text-xs opacity-75 mb-1">Navega para:</p>
                <div className="flex flex-wrap gap-1">
                  {highlightedConnections.map(connId => (
                    <span key={connId} className="text-xs bg-primary-foreground/20 px-2 py-1 rounded">
                      {modules.find(m => m.id === connId)?.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Informações técnicas */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <h4 className="font-medium mb-2 text-foreground">Tecnologias</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• React + TypeScript</li>
            <li>• Tailwind CSS v4</li>
            <li>• Shadcn/ui Components</li>
            <li>• Lucide React Icons</li>
          </ul>
        </Card>
        
        <Card className="p-4">
          <h4 className="font-medium mb-2 text-foreground">Design System</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Cor Principal: #0D1B2A</li>
            <li>• Cor Secundária: #E0E0E0</li>
            <li>• Cor Accent: #B0B0B0</li>
            <li>• Design Minimalista</li>
          </ul>
        </Card>
        
        <Card className="p-4">
          <h4 className="font-medium mb-2 text-foreground">Funcionalidades</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• 8 Módulos Principais</li>
            <li>• Navegação por Sidebar</li>
            <li>• People Analytics</li>
            <li>• Relatórios Exportáveis</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}