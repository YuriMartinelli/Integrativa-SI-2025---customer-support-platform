# Arquitetura da Plataforma de Suporte ao Cliente Unificado

## Visão Geral

A plataforma de suporte ao cliente unificado é uma solução completa que centraliza o histórico de interações de clientes em múltiplos canais (WhatsApp, Email, Chat, Website) com integração de inteligência artificial para gerar resumos contextuais automáticos.

## Stack Tecnológico

### Backend
- **Framework:** Express.js com tRPC
- **Banco de Dados:** MongoDB com Mongoose ODM
- **Autenticação:** Manus OAuth
- **IA/LLM:** Integração com LLM (OpenAI ou similar)
- **Linguagem:** TypeScript/Node.js

### Frontend
- **Framework:** React 19
- **Linguagem:** TypeScript
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **State Management:** tRPC + React Query
- **Roteamento:** Wouter

### Infraestrutura
- **Armazenamento:** AWS S3
- **Deployment:** Manus Platform

## Estrutura do Banco de Dados

### Collections MongoDB

#### 1. **Customers**
Armazena informações dos clientes.

```typescript
{
  _id: ObjectId
  userId: string (referência ao usuário/empresa)
  email: string
  name: string
  phone?: string
  channels: {
    whatsapp?: string
    email?: string
    website?: string
  }
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}
```

#### 2. **Interactions**
Registra todas as interações do cliente em múltiplos canais.

```typescript
{
  _id: ObjectId
  customerId: ObjectId (referência a Customer)
  userId: string (ID do agente)
  channel: "whatsapp" | "email" | "website" | "chat"
  message: string
  sender: "customer" | "agent"
  metadata?: {
    messageId?: string
    attachments?: string[]
    sentiment?: string
  }
  createdAt: Date
  updatedAt: Date
}
```

#### 3. **Tickets**
Gerencia tickets de suporte.

```typescript
{
  _id: ObjectId
  customerId: ObjectId (referência a Customer)
  userId: string (agente responsável)
  title: string
  description: string
  status: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  channel: "whatsapp" | "email" | "website" | "chat"
  tags?: string[]
  resolvedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

#### 4. **ContextualSummary**
Armazena resumos contextuais gerados por IA.

```typescript
{
  _id: ObjectId
  customerId: ObjectId (referência a Customer, único)
  summary: string
  keyIssues: string[]
  sentiment: "positive" | "neutral" | "negative"
  urgency: "low" | "medium" | "high"
  suggestedActions?: string[]
  lastUpdated: Date
  createdAt: Date
}
```

#### 5. **SupportMetrics**
Armazena métricas de desempenho do suporte.

```typescript
{
  _id: ObjectId
  userId: string (agente)
  date: Date
  ticketsResolved: number
  averageResolutionTime: number (em minutos)
  firstContactResolution: number (percentual)
  customerSatisfaction: number (NPS)
  ticketsActive: number
  createdAt: Date
}
```

## Arquitetura de APIs (tRPC Routers)

### 1. **Customers Router** (`/server/routers/customers.ts`)
Gerencia operações CRUD de clientes.

**Procedures:**
- `list` - Listar todos os clientes do usuário
- `getById` - Obter detalhes de um cliente
- `create` - Criar novo cliente
- `update` - Atualizar informações do cliente
- `delete` - Deletar cliente
- `search` - Buscar clientes por nome, email ou telefone

### 2. **Tickets Router** (`/server/routers/tickets.ts`)
Gerencia tickets de suporte.

**Procedures:**
- `list` - Listar tickets com filtros por status e prioridade
- `getById` - Obter detalhes de um ticket
- `create` - Criar novo ticket
- `update` - Atualizar status, prioridade ou descrição
- `delete` - Deletar ticket
- `getByCustomer` - Listar tickets de um cliente específico

### 3. **Interactions Router** (`/server/routers/interactions.ts`)
Gerencia interações e histórico de clientes.

**Procedures:**
- `list` - Listar interações de um cliente
- `create` - Registrar nova interação
- `getHistory` - Obter histórico com limite configurável
- `getWithSummary` - Obter histórico + resumo contextual
- `delete` - Deletar interação

### 4. **Metrics Router** (`/server/routers/metrics.ts`)
Fornece métricas e KPIs.

**Procedures:**
- `getDashboard` - Obter métricas do dashboard (tickets ativos, TMR, FCR, etc)
- `getMetricsHistory` - Histórico de métricas por período
- `recordDailyMetrics` - Registrar métricas do dia

### 5. **AI Router** (`/server/routers/ai.ts`)
Integração com IA para análise e geração de resumos.

**Procedures:**
- `generateContextualSummary` - Gerar resumo contextual usando LLM
- `getContextualSummary` - Obter resumo existente
- `analyzeSentiment` - Analisar sentimento de um texto
- `suggestResponse` - Sugerir resposta automática baseada em contexto

## Fluxo de Dados

### 1. Criação de Interação
```
Cliente envia mensagem (WhatsApp/Email/Chat)
    ↓
Sistema registra em Interactions
    ↓
IA processa (opcional) para atualizar ContextualSummary
    ↓
Agente visualiza no painel com contexto completo
```

### 2. Geração de Resumo Contextual
```
Agente clica em "Gerar Resumo com IA"
    ↓
Sistema busca todas as Interactions do cliente
    ↓
LLM processa histórico e gera resumo
    ↓
Resumo é salvo em ContextualSummary
    ↓
Agente visualiza resumo, problemas-chave e sugestões
```

### 3. Cálculo de Métricas
```
Sistema registra eventos (ticket criado, resolvido, etc)
    ↓
Procedure getDashboard agrega dados em tempo real
    ↓
Dashboard exibe KPIs atualizados
```

## Páginas Frontend

### 1. **Home** (`/`)
Landing page com informações sobre a plataforma. Redireciona usuários autenticados para o dashboard.

### 2. **Dashboard** (`/dashboard`)
Painel principal com:
- KPIs (tickets ativos, TMR, FCR, satisfação)
- Gráficos de distribuição por status e prioridade
- Links rápidos para gerenciar clientes e tickets

### 3. **Customers** (`/customers`)
Lista de clientes com:
- Busca por nome, email ou telefone
- Visualização de canais ativos
- Link para detalhes do cliente

### 4. **Customer Detail** (`/customers/:id`)
Detalhes do cliente com:
- Histórico unificado de interações
- Resumo contextual gerado por IA
- Análise de sentimento e urgência
- Caixa de mensagem para registrar novas interações
- Botão para atualizar resumo

### 5. **Tickets** (`/tickets`)
Lista de tickets com:
- Filtros por status (aberto, em progresso, resolvido, fechado)
- Visualização de prioridade
- Links para detalhes do ticket

## Fluxo de Autenticação

1. Usuário clica em "Entrar"
2. Redirecionado para Manus OAuth Portal
3. Após login, callback em `/api/oauth/callback`
4. Session cookie criado
5. Usuário redirecionado para dashboard
6. Todas as requisições tRPC incluem contexto do usuário autenticado

## Segurança

### Autorização
- Todas as procedures usam `protectedProcedure`
- Verificação de propriedade: operações só são permitidas se `userId` corresponde ao usuário autenticado
- Validação de entrada com Zod

### Dados Sensíveis
- Senhas e tokens não são armazenados no frontend
- Session cookie é HTTP-only
- LLM é chamado apenas do backend

## Escalabilidade

### Índices MongoDB
- `customers.userId` - Para listar clientes rapidamente
- `interactions.customerId` - Para buscar histórico
- `interactions.userId` - Para métricas por agente
- `tickets.userId` - Para listar tickets do agente
- `supportMetrics.userId + date` - Para histórico de métricas

### Caching
- React Query cache automático via tRPC
- Invalidação de cache após mutações

### Limites
- Histórico de interações limitado a 50 por padrão
- Busca retorna máximo 10 resultados

## Variáveis de Ambiente

```env
# MongoDB
MONGODB_URL=mongodb://localhost:27017/customer_support

# OAuth
VITE_OAUTH_PORTAL_URL=https://...
OAUTH_SERVER_URL=https://...

# LLM
BUILT_IN_FORGE_API_URL=https://...
BUILT_IN_FORGE_API_KEY=...

# App
VITE_APP_TITLE=Plataforma de Suporte ao Cliente
VITE_APP_LOGO=https://...
```

## Próximas Melhorias

1. **Integração com APIs de Canais**
   - WhatsApp Business API
   - Gmail/IMAP para Email
   - Webhooks para Chat

2. **Análise Avançada**
   - Clustering de problemas similares
   - Previsão de churn
   - Recomendação de respostas

3. **Automação**
   - Roteamento automático de tickets
   - Respostas automáticas baseadas em IA
   - Escalação inteligente

4. **Relatórios**
   - Exportação de dados
   - Relatórios customizáveis
   - Análise de tendências

5. **Integração com CRM**
   - Sincronização com Salesforce/HubSpot
   - Histórico de vendas no painel de suporte

