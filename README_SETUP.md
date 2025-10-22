# Plataforma de Suporte ao Cliente Unificado - Guia de Setup

## Visão Geral

Esta é uma plataforma completa para centralizar o histórico de interações de clientes em múltiplos canais (WhatsApp, Email, Chat, Website) com integração de inteligência artificial para gerar resumos contextuais automáticos.

## Funcionalidades Principais

✅ **Histórico Unificado** - Acesse todas as interações do cliente em um único painel
✅ **IA Contextual** - Resumos automáticos com análise de sentimento e problemas-chave
✅ **Dashboard de Métricas** - KPIs em tempo real (TMR, FCR, NPS, tickets ativos)
✅ **Gerenciamento de Clientes** - CRUD completo com busca
✅ **Gerenciamento de Tickets** - Priorização e rastreamento de tickets
✅ **Multi-Canal** - Suporte para WhatsApp, Email, Chat e Website
✅ **Autenticação Segura** - OAuth integrado com Manus

## Pré-requisitos

- Node.js 18+
- pnpm (gerenciador de pacotes)
- MongoDB (local ou Atlas)
- Chave de API do LLM (OpenAI ou similar)

## Instalação

### 1. Clonar o Repositório

```bash
git clone <repository-url>
cd customer_support_platform
```

### 2. Instalar Dependências

```bash
pnpm install
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# MongoDB
MONGODB_URL=mongodb://localhost:27017/customer_support
# ou use MongoDB Atlas:
# MONGODB_URL=mongodb+srv://user:password@cluster.mongodb.net/customer_support

# OAuth (fornecido pela Manus)
VITE_OAUTH_PORTAL_URL=https://...
OAUTH_SERVER_URL=https://...
VITE_APP_ID=...
JWT_SECRET=...

# LLM (fornecido pela Manus)
BUILT_IN_FORGE_API_URL=https://...
BUILT_IN_FORGE_API_KEY=...

# App Config
VITE_APP_TITLE=Plataforma de Suporte ao Cliente
VITE_APP_LOGO=https://...
NODE_ENV=development
```

### 4. Iniciar MongoDB (se local)

```bash
# Com Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Ou instale localmente
# macOS: brew install mongodb-community
# Linux: sudo apt-get install mongodb
# Windows: https://docs.mongodb.com/manual/tutorial/install-mongodb-on-windows/
```

### 5. Iniciar o Servidor de Desenvolvimento

```bash
pnpm dev
```

A aplicação estará disponível em `http://localhost:3000`

## Estrutura do Projeto

```
customer_support_platform/
├── client/                    # Frontend React
│   └── src/
│       ├── pages/            # Páginas da aplicação
│       │   ├── Home.tsx       # Landing page
│       │   ├── Dashboard.tsx  # Dashboard com KPIs
│       │   ├── Customers.tsx  # Lista de clientes
│       │   ├── CustomerDetail.tsx # Detalhes do cliente
│       │   └── Tickets.tsx    # Lista de tickets
│       ├── components/        # Componentes reutilizáveis
│       ├── lib/              # Utilitários
│       └── App.tsx           # Roteamento principal
├── server/                    # Backend Express + tRPC
│   ├── routers/              # Routers tRPC
│   │   ├── customers.ts      # CRUD de clientes
│   │   ├── tickets.ts        # CRUD de tickets
│   │   ├── interactions.ts   # Histórico de interações
│   │   ├── metrics.ts        # Cálculo de métricas
│   │   └── ai.ts             # Integração com IA
│   ├── models/               # Modelos Mongoose
│   ├── db-mongo.ts           # Configuração MongoDB
│   └── _core/                # Core do framework
├── drizzle/                  # Migrations (não usado, mantido para compatibilidade)
└── ARCHITECTURE.md           # Documentação da arquitetura
```

## Fluxo de Uso

### 1. Acessar a Plataforma

1. Navegue para `http://localhost:3000`
2. Clique em "Entrar"
3. Faça login com suas credenciais

### 2. Gerenciar Clientes

1. Vá para "Clientes"
2. Clique em "Novo Cliente" para adicionar um cliente
3. Clique em "Ver Detalhes" para acessar o histórico completo

### 3. Visualizar Histórico Unificado

1. Na página de detalhes do cliente, veja todas as interações em múltiplos canais
2. Use a caixa de mensagem para registrar novas interações
3. Clique em "Gerar Resumo com IA" para criar um resumo contextual

### 4. Acompanhar Métricas

1. Vá para "Dashboard"
2. Visualize KPIs em tempo real
3. Acompanhe tendências com os gráficos

### 5. Gerenciar Tickets

1. Vá para "Tickets"
2. Filtre por status (Aberto, Em Progresso, Resolvido, Fechado)
3. Clique em "Ver" para acessar detalhes do ticket

## APIs Disponíveis

### Customers
- `trpc.customers.list()` - Listar clientes
- `trpc.customers.getById(id)` - Obter cliente
- `trpc.customers.create(data)` - Criar cliente
- `trpc.customers.update(id, data)` - Atualizar cliente
- `trpc.customers.delete(id)` - Deletar cliente
- `trpc.customers.search(query)` - Buscar clientes

### Tickets
- `trpc.tickets.list(filters)` - Listar tickets
- `trpc.tickets.getById(id)` - Obter ticket
- `trpc.tickets.create(data)` - Criar ticket
- `trpc.tickets.update(id, data)` - Atualizar ticket
- `trpc.tickets.delete(id)` - Deletar ticket
- `trpc.tickets.getByCustomer(customerId)` - Tickets de um cliente

### Interactions
- `trpc.interactions.list(customerId)` - Listar interações
- `trpc.interactions.create(data)` - Registrar interação
- `trpc.interactions.getHistory(customerId, limit)` - Histórico
- `trpc.interactions.getWithSummary(customerId)` - Histórico + resumo

### Metrics
- `trpc.metrics.getDashboard()` - Métricas do dashboard
- `trpc.metrics.getMetricsHistory(days)` - Histórico de métricas
- `trpc.metrics.recordDailyMetrics()` - Registrar métricas do dia

### AI
- `trpc.ai.generateContextualSummary(customerId)` - Gerar resumo
- `trpc.ai.getContextualSummary(customerId)` - Obter resumo
- `trpc.ai.analyzeSentiment(text)` - Analisar sentimento
- `trpc.ai.suggestResponse(customerId, message)` - Sugerir resposta

## Desenvolvimento

### Adicionar Nova Página

1. Crie um arquivo em `client/src/pages/NomePagina.tsx`
2. Implemente o componente React
3. Adicione a rota em `client/src/App.tsx`

### Adicionar Nova API

1. Crie um router em `server/routers/feature.ts`
2. Importe e adicione em `server/routers.ts`
3. Use no frontend com `trpc.feature.procedure()`

### Adicionar Novo Modelo

1. Crie o schema em `server/models/index.ts`
2. Use em seus routers com Mongoose

## Troubleshooting

### MongoDB não conecta

```
[MongoDB] Connection failed: MongooseServerSelectionError
```

**Solução:**
- Verifique se MongoDB está rodando: `mongosh` ou `mongo`
- Verifique a URL em `MONGODB_URL`
- Se usar MongoDB Atlas, copie a connection string correta

### Erro de autenticação

```
[OAuth] Failed to authenticate
```

**Solução:**
- Verifique se `VITE_OAUTH_PORTAL_URL` e `OAUTH_SERVER_URL` estão corretos
- Verifique se `VITE_APP_ID` está registrado

### LLM não funciona

```
[AI] Error generating contextual summary
```

**Solução:**
- Verifique se `BUILT_IN_FORGE_API_KEY` está configurado
- Verifique se `BUILT_IN_FORGE_API_URL` está acessível
- Verifique logs do servidor para mais detalhes

## Build para Produção

```bash
pnpm build
pnpm start
```

## Testes

```bash
pnpm test
```

## Documentação Adicional

- [Arquitetura Detalhada](./ARCHITECTURE.md)
- [Modelos de Dados](./ARCHITECTURE.md#estrutura-do-banco-de-dados)
- [APIs tRPC](./ARCHITECTURE.md#arquitetura-de-apis-trpc-routers)

## Suporte

Para dúvidas ou problemas, consulte a documentação ou abra uma issue no repositório.

## Licença

MIT

