# Setup do Projeto Insight-RH

## Pré-requisitos

- Node.js (versão 18 ou superior)
- Docker e Docker Compose
- Git

## Instalação

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd "Navegável Insight-RH Prototype"
```

### 2. Instale as dependências do frontend
```bash
npm install
```

### 3. Instale as dependências do backend
```bash
cd backend
npm install
cd ..
```

### 4. Configure o banco de dados

#### Opção A: Usando Docker Compose (Recomendado)
```bash
cd backend
docker-compose up -d
```

#### Opção B: Usando PostgreSQL local
1. Instale o PostgreSQL
2. Crie um banco de dados chamado `insight_rh`
3. Atualize a `DATABASE_URL` no arquivo `backend/.env`

### 5. Configure as variáveis de ambiente

Crie o arquivo `backend/.env` baseado no `backend/env.example`:

```bash
cd backend
cp env.example .env
```

Edite o arquivo `.env` com suas configurações.

### 6. Execute as migrações e seed do banco
```bash
cd backend
npm run db:generate
npm run db:push
npm run db:seed
```

### 7. Inicie o servidor backend
```bash
cd backend
npm run dev
```

### 8. Inicie o servidor frontend (em outro terminal)
```bash
npm run dev
```

## Acesso ao Sistema

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **PgAdmin**: http://localhost:5050 (admin@insightrh.com / admin123)

## Credenciais de Teste

- **Administrador**: marina@techcorp.com / 123456
- **Gestor**: ana.silva@techcorp.com / 123456
- **Colaborador**: carlos.oliveira@techcorp.com / 123456

## Estrutura do Projeto

```
├── src/                    # Frontend React
│   ├── components/         # Componentes React
│   ├── contexts/          # Contextos (Auth, etc.)
│   ├── services/          # Serviços de API
│   └── styles/            # Estilos CSS
├── backend/               # Backend Node.js
│   ├── src/               # Código fonte do backend
│   ├── prisma/            # Schema e migrações do banco
│   └── docker-compose.yml # Configuração do Docker
└── README.md
```

## Funcionalidades Implementadas

### Frontend
- ✅ Sistema de autenticação
- ✅ Dashboard com KPIs
- ✅ Gestão de colaboradores (CRUD)
- ✅ Interface responsiva com shadcn/ui
- ✅ Roteamento protegido

### Backend
- ✅ API REST completa
- ✅ Autenticação JWT
- ✅ Banco de dados PostgreSQL com Prisma
- ✅ Validação de dados
- ✅ Logs de auditoria
- ✅ Rate limiting
- ✅ CORS configurado

## Próximos Passos

1. Implementar gestão de processos seletivos
2. Implementar gestão de candidatos
3. Implementar avaliações de desempenho
4. Implementar relatórios e analytics
5. Implementar importação de dados
6. Adicionar testes automatizados
7. Implementar notificações
8. Adicionar gráficos e visualizações

## Troubleshooting

### Erro de conexão com o banco
- Verifique se o Docker está rodando
- Verifique se o PostgreSQL está acessível na porta 5432
- Verifique as credenciais no arquivo `.env`

### Erro de CORS
- Verifique se a `CORS_ORIGIN` no `.env` está correta
- Verifique se o frontend está rodando na porta 3000

### Erro de autenticação
- Verifique se as chaves JWT estão configuradas
- Limpe o localStorage do navegador
- Verifique se o token não expirou

