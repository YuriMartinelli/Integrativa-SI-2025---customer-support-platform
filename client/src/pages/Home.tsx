import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";
import { BarChart3, Users, MessageSquare, Zap, ArrowRight } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8 px-4">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-2">
              {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8" />}
              <h1 className="text-2xl font-bold">{APP_TITLE}</h1>
            </div>
            <Link href="/dashboard">
              <Button>Ir para Dashboard</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="p-6 rounded-lg border bg-card">
              <Users className="h-8 w-8 mb-4 text-primary" />
              <h3 className="text-lg font-semibold mb-2">Gerenciar Clientes</h3>
              <p className="text-muted-foreground mb-4">Visualize e gerencie todos os seus clientes em um único lugar</p>
              <Link href="/customers">
                <Button variant="outline" size="sm">
                  Acessar <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="p-6 rounded-lg border bg-card">
              <MessageSquare className="h-8 w-8 mb-4 text-primary" />
              <h3 className="text-lg font-semibold mb-2">Histórico Unificado</h3>
              <p className="text-muted-foreground mb-4">Acesse o histórico completo de interações em múltiplos canais</p>
              <Link href="/customers">
                <Button variant="outline" size="sm">
                  Explorar <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="p-6 rounded-lg border bg-card">
              <BarChart3 className="h-8 w-8 mb-4 text-primary" />
              <h3 className="text-lg font-semibold mb-2">Dashboard de Métricas</h3>
              <p className="text-muted-foreground mb-4">Acompanhe KPIs e métricas de desempenho em tempo real</p>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Ver Métricas <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="p-8 rounded-lg border bg-card">
            <h2 className="text-2xl font-bold mb-4">Bem-vindo ao {APP_TITLE}!</h2>
            <p className="text-muted-foreground mb-6">
              A plataforma de suporte ao cliente unificada que centraliza todas as interações em múltiplos canais,
              com inteligência artificial para gerar resumos contextuais e otimizar o atendimento.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex gap-3">
                <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <h4 className="font-semibold mb-1">Integração Multi-Canal</h4>
                  <p className="text-sm text-muted-foreground">WhatsApp, Email, Chat e Website em um único painel</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <h4 className="font-semibold mb-1">IA Contextual</h4>
                  <p className="text-sm text-muted-foreground">Resumos automáticos com análise de sentimento</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <h4 className="font-semibold mb-1">Métricas em Tempo Real</h4>
                  <p className="text-sm text-muted-foreground">Acompanhe NPS, tempo de resolução e satisfação</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <h4 className="font-semibold mb-1">Gestão de Tickets</h4>
                  <p className="text-sm text-muted-foreground">Organize e priorize tickets por urgência</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto py-12 px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-2">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8" />}
            <h1 className="text-2xl font-bold">{APP_TITLE}</h1>
          </div>
          <a href={getLoginUrl()}>
            <Button>Entrar</Button>
          </a>
        </div>

        {/* Hero Section */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Suporte ao Cliente Unificado</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Centralize o histórico de seus clientes em múltiplos canais com inteligência artificial para resumos contextuais automáticos.
            Reduza tempo de resolução em 50% e aumente NPS em 30 pontos.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg">
              Começar Agora <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </a>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="p-6 rounded-lg border bg-card">
            <Users className="h-8 w-8 mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Visão 360º do Cliente</h3>
            <p className="text-muted-foreground">
              Acesse o histórico completo de interações em WhatsApp, Email, Chat e Website em um único painel.
            </p>
          </div>

          <div className="p-6 rounded-lg border bg-card">
            <MessageSquare className="h-8 w-8 mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">IA Contextual</h3>
            <p className="text-muted-foreground">
              Resumos automáticos com análise de sentimento, identificação de problemas recorrentes e sugestões de ações.
            </p>
          </div>

          <div className="p-6 rounded-lg border bg-card">
            <BarChart3 className="h-8 w-8 mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">Métricas Inteligentes</h3>
            <p className="text-muted-foreground">
              Acompanhe NPS, tempo médio de resolução, taxa de resolução no primeiro contato e satisfação do cliente.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center mb-16">
          <div>
            <p className="text-3xl font-bold text-primary">50%</p>
            <p className="text-muted-foreground">Redução no tempo de resolução</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary">30+</p>
            <p className="text-muted-foreground">Aumento no NPS de suporte</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary">100%</p>
            <p className="text-muted-foreground">Histórico unificado</p>
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-2xl mx-auto text-center p-8 rounded-lg border bg-card">
          <h3 className="text-2xl font-bold mb-4">Pronto para transformar seu suporte ao cliente?</h3>
          <p className="text-muted-foreground mb-6">
            Comece agora e veja como a centralização de informações pode revolucionar sua operação de suporte.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg">Entrar na Plataforma</Button>
          </a>
        </div>
      </div>
    </div>
  );
}

