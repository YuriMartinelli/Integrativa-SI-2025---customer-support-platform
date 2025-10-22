import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Plus, AlertCircle, Clock, CheckCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const priorityColors = {
  urgent: "bg-red-100 text-red-800",
  high: "bg-orange-100 text-orange-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

const statusIcons = {
  open: <AlertCircle className="h-4 w-4" />,
  in_progress: <Clock className="h-4 w-4" />,
  resolved: <CheckCircle className="h-4 w-4" />,
  closed: <CheckCircle className="h-4 w-4" />,
};

export default function Tickets() {
  const [selectedStatus, setSelectedStatus] = useState<"open" | "in_progress" | "resolved" | "closed" | undefined>(undefined);

  const { data: tickets, isLoading } = trpc.tickets.list.useQuery({
    status: selectedStatus,
  });

  const updateTicket = trpc.tickets.update.useMutation({
    onSuccess: () => {
      trpc.useUtils().tickets.list.invalidate();
    },
  });

  const handleStatusChange = async (ticketId: string, newStatus: "open" | "in_progress" | "resolved" | "closed") => {
    await updateTicket.mutateAsync({
      id: ticketId,
      status: newStatus,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Tickets</h1>
            <p className="text-muted-foreground mt-2">Gerenciar e acompanhar todos os tickets</p>
          </div>
          <Link href="/tickets/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Novo Ticket
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="mb-8">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all" onClick={() => setSelectedStatus(undefined)}>
              Todos
            </TabsTrigger>
            <TabsTrigger value="open" onClick={() => setSelectedStatus("open")}>
              Abertos
            </TabsTrigger>
            <TabsTrigger value="in_progress" onClick={() => setSelectedStatus("in_progress")}>
              Em Progresso
            </TabsTrigger>
            <TabsTrigger value="resolved" onClick={() => setSelectedStatus("resolved")}>
              Resolvidos
            </TabsTrigger>
            <TabsTrigger value="closed" onClick={() => setSelectedStatus("closed")}>
              Fechados
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedStatus || "all"}>
            <Card>
              <CardHeader>
                <CardTitle>Lista de Tickets</CardTitle>
                <CardDescription>{tickets?.length || 0} tickets encontrados</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : tickets && tickets.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Título</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Prioridade</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Canal</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tickets.map((ticket: any) => (
                          <TableRow key={ticket._id}>
                            <TableCell className="font-mono text-xs">{ticket._id.slice(-6)}</TableCell>
                            <TableCell className="font-medium">{ticket.title}</TableCell>
                            <TableCell>{ticket.customerId?.name || "N/A"}</TableCell>
                            <TableCell>
                              <Badge className={priorityColors[ticket.priority as keyof typeof priorityColors]}>
                                {ticket.priority}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {statusIcons[ticket.status as keyof typeof statusIcons]}
                                <span className="capitalize">{ticket.status.replace("_", " ")}</span>
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">{ticket.channel}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(ticket.createdAt).toLocaleDateString("pt-BR")}
                            </TableCell>
                            <TableCell>
                              <Link href={`/tickets/${ticket._id}`}>
                                <Button variant="outline" size="sm">
                                  Ver
                                </Button>
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Nenhum ticket encontrado</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

