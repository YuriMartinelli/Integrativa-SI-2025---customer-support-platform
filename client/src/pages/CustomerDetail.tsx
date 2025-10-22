import { useParams, Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Send, Loader2 } from "lucide-react";

export default function CustomerDetail() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const [selectedChannel, setSelectedChannel] = useState<"whatsapp" | "email" | "website" | "chat">("chat");

  const { data: customerData, isLoading: isLoadingCustomer } = trpc.interactions.getWithSummary.useQuery(
    { customerId: id || "" },
    { enabled: !!id }
  );

  const { data: summary } = trpc.ai.getContextualSummary.useQuery(
    { customerId: id || "" },
    { enabled: !!id }
  );

  const createInteraction = trpc.interactions.create.useMutation({
    onSuccess: () => {
      setMessage("");
      // Invalidate queries to refresh
      trpc.useUtils().interactions.getWithSummary.invalidate();
    },
  });

  const generateSummary = trpc.ai.generateContextualSummary.useMutation();

  const handleSendMessage = async () => {
    if (!message.trim() || !id) return;

    await createInteraction.mutateAsync({
      customerId: id,
      channel: selectedChannel,
      message: message.trim(),
      sender: "agent",
    });
  };

  const handleGenerateSummary = async () => {
    if (!id) return;
    await generateSummary.mutateAsync({ customerId: id });
  };

  if (isLoadingCustomer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando cliente...</p>
        </div>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Cliente não encontrado</p>
      </div>
    );
  }

  const { customer, interactions } = customerData;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/customers">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{customer.name}</h1>
            <p className="text-muted-foreground">{customer.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="history" className="mb-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="history">Histórico</TabsTrigger>
                <TabsTrigger value="tickets">Tickets</TabsTrigger>
              </TabsList>

              <TabsContent value="history">
                <Card>
                  <CardHeader>
                    <CardTitle>Histórico Unificado</CardTitle>
                    <CardDescription>Todas as interações do cliente em múltiplos canais</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                      {interactions && interactions.length > 0 ? (
                        interactions.map((interaction: any) => (
                          <div
                            key={interaction._id}
                            className={`p-4 rounded-lg ${
                              interaction.sender === "customer"
                                ? "bg-blue-50 border-l-4 border-blue-500"
                                : "bg-green-50 border-l-4 border-green-500"
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-semibold text-sm">
                                  {interaction.sender === "customer" ? "Cliente" : "Agente"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {interaction.channel.toUpperCase()}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {new Date(interaction.createdAt).toLocaleString("pt-BR")}
                              </p>
                            </div>
                            <p className="text-sm">{interaction.message}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-8">Nenhuma interação registrada</p>
                      )}
                    </div>

                    {/* Message Input */}
                    <div className="border-t pt-4">
                      <div className="mb-4">
                        <label className="text-sm font-medium mb-2 block">Canal</label>
                        <select
                          value={selectedChannel}
                          onChange={(e) => setSelectedChannel(e.target.value as any)}
                          className="w-full px-3 py-2 border rounded-md text-sm"
                        >
                          <option value="chat">Chat</option>
                          <option value="email">Email</option>
                          <option value="whatsapp">WhatsApp</option>
                          <option value="website">Website</option>
                        </select>
                      </div>

                      <div className="flex gap-2">
                        <Input
                          placeholder="Digite sua mensagem..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage();
                            }
                          }}
                        />
                        <Button
                          onClick={handleSendMessage}
                          disabled={!message.trim() || createInteraction.isPending}
                        >
                          {createInteraction.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tickets">
                <Card>
                  <CardHeader>
                    <CardTitle>Tickets do Cliente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Tickets serão listados aqui</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Customer Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informações do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{customer.email}</p>
                </div>
                {customer.phone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <p className="font-medium">{customer.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">Canais</p>
                  <div className="flex gap-2 mt-2">
                    {customer.channels?.whatsapp && (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">WhatsApp</span>
                    )}
                    {customer.channels?.email && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Email</span>
                    )}
                    {customer.channels?.website && (
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">Website</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contextual Summary */}
            {summary && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Resumo Contextual</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Resumo</p>
                    <p className="text-sm">{summary.summary}</p>
                  </div>
                  {summary.keyIssues && summary.keyIssues.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Problemas Principais</p>
                      <ul className="text-sm space-y-1">
                        {summary.keyIssues.map((issue: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-primary">•</span>
                            <span>{issue}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Sentimento</p>
                      <p className="text-sm font-medium capitalize">{summary.sentiment}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Urgência</p>
                      <p className="text-sm font-medium capitalize">{summary.urgency}</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleGenerateSummary}
                    disabled={generateSummary.isPending}
                    className="w-full"
                    variant="outline"
                  >
                    {generateSummary.isPending ? "Atualizando..." : "Atualizar Resumo"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {!summary && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Resumo Contextual</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Gere um resumo contextual usando IA para entender melhor o cliente
                  </p>
                  <Button
                    onClick={handleGenerateSummary}
                    disabled={generateSummary.isPending}
                    className="w-full"
                  >
                    {generateSummary.isPending ? "Gerando..." : "Gerar Resumo com IA"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

