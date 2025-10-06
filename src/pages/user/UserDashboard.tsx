import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, CheckCircle, TrendingUp, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Mock data - TODO: Replace with API call
const MOCK_SCHEDULES = [
  {
    id: "1",
    data: "2025-10-08",
    horario: "08:00",
    centroDistribuicao: "CD Guarulhos",
    armazem: "Armazém 1",
    cliente: "Yazaki",
    status: "PENDENTE" as const
  },
  {
    id: "2",
    data: "2025-10-09",
    horario: "10:30",
    centroDistribuicao: "CD São Paulo",
    armazem: "Armazém 2",
    cliente: "Volks Resende",
    status: "PENDENTE" as const
  },
  {
    id: "3",
    data: "2025-10-10",
    horario: "14:00",
    centroDistribuicao: "CD Guarulhos",
    armazem: "Armazém 1",
    cliente: "Antex",
    status: "FINALIZADO" as const
  }
];

const getStatusVariant = (status: string): "default" | "destructive" | "secondary" | "outline" => {
  const variants: Record<string, "default" | "destructive" | "secondary" | "outline"> = {
    PENDENTE: "default",
    FINALIZADO: "default",
    ATRASADO: "destructive",
    EM_PROCESSO: "default",
    CHECK_IN: "default",
  };
  return variants[status] || "default";
};

const getStatusLabel = (status: string) => {
  const labels = {
    PENDENTE: "Pendente",
    FINALIZADO: "Finalizado",
    ATRASADO: "Atrasado",
    EM_PROCESSO: "Em Processo",
    CHECK_IN: "Check-in",
    NAO_REALIZADO: "Não Realizado"
  };
  return labels[status as keyof typeof labels] || status;
};

const UserDashboard = () => {
  const navigate = useNavigate();

  // Calculate metrics
  const activeSchedules = MOCK_SCHEDULES.filter(s => 
    ["PENDENTE", "CHECK_IN", "EM_PROCESSO"].includes(s.status)
  ).length;
  
  const completedThisMonth = MOCK_SCHEDULES.filter(s => 
    s.status === "FINALIZADO"
  ).length;
  
  const upcomingSchedules = MOCK_SCHEDULES
    .filter(s => new Date(s.data) >= new Date() && s.status === "PENDENTE")
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
    .slice(0, 3);
  
  const completionRate = MOCK_SCHEDULES.length > 0 
    ? Math.round((completedThisMonth / MOCK_SCHEDULES.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Visão geral dos seus agendamentos
          </p>
        </div>
        <Button onClick={() => navigate("/user/schedule")} size="lg">
          <CalendarPlus className="mr-2 h-5 w-5" />
          Novo Agendamento
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Agendamentos Ativos
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSchedules}</div>
            <p className="text-xs text-muted-foreground">
              Em andamento ou pendentes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Próximos Agendamentos
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingSchedules.length}</div>
            <p className="text-xs text-muted-foreground">
              Agendados para os próximos dias
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Finalizados Este Mês
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              Agendamentos concluídos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Taxa de Conclusão
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground">
              Percentual de sucesso
            </p>
          </CardContent>
        </Card>
      </div>

      {upcomingSchedules.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Próximos Agendamentos</CardTitle>
            <CardDescription>
              Seus próximos 3 agendamentos confirmados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-center justify-center p-3 bg-primary/10 rounded-lg">
                      <span className="text-2xl font-bold">
                        {format(new Date(schedule.data), "dd", { locale: ptBR })}
                      </span>
                      <span className="text-xs text-muted-foreground uppercase">
                        {format(new Date(schedule.data), "MMM", { locale: ptBR })}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{schedule.centroDistribuicao}</p>
                      <p className="text-sm text-muted-foreground">
                        {schedule.cliente} • {schedule.armazem}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {schedule.horario}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge variant={getStatusVariant(schedule.status)}>
                    {getStatusLabel(schedule.status)}
                  </Badge>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => navigate("/user/my-schedules")}
            >
              Ver Todos os Agendamentos
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UserDashboard;
