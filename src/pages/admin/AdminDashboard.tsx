
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, CreditCard, TrendingUp, Activity, AlertTriangle, CheckCircle, DollarSign } from "lucide-react";

const SystemAdminDashboard = () => {
  // Dados mock para demonstração
  const stats = [
    {
      title: "Empresas Ativas",
      value: "142",
      description: "+12% desde o mês passado",
      icon: Building2,
      trend: "up"
    },
    {
      title: "Total de Usuários",
      value: "2,847",
      description: "+18% desde o mês passado",
      icon: Users,
      trend: "up"
    },
    {
      title: "Receita Mensal",
      value: "R$ 45,231",
      description: "+8% desde o mês passado",
      icon: DollarSign,
      trend: "up"
    },
    {
      title: "Uptime do Sistema",
      value: "99.9%",
      description: "Últimos 30 dias",
      icon: Activity,
      trend: "stable"
    }
  ];

  const recentCompanies = [
    { name: "TechCorp Ltda", status: "Ativa", users: 45, plan: "Premium" },
    { name: "Inovação Brasil", status: "Ativa", users: 23, plan: "Básico" },
    { name: "Digital Solutions", status: "Pendente", users: 12, plan: "Premium" },
    { name: "StartUp XYZ", status: "Ativa", users: 8, plan: "Básico" },
    { name: "Enterprise Corp", status: "Suspensa", users: 67, plan: "Enterprise" }
  ];

  const systemAlerts = [
    { type: "warning", message: "5 empresas com pagamento em atraso", time: "2h atrás" },
    { type: "info", message: "Atualização do sistema agendada para 02:00", time: "4h atrás" },
    { type: "success", message: "Backup automático concluído com sucesso", time: "6h atrás" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard do Sistema</h1>
        <p className="text-muted-foreground">
          Visão geral da administração do sistema Mini ERP
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Empresas recentes */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Empresas Recentes</CardTitle>
            <CardDescription>
              Últimas empresas cadastradas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {recentCompanies.map((company, index) => (
              <div key={index} className="flex items-center">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <div className="ml-2 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {company.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {company.users} usuários • Plano {company.plan}
                    </p>
                  </div>
                </div>
                <div className="ml-auto">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    company.status === 'Ativa' 
                      ? 'bg-green-100 text-green-800' 
                      : company.status === 'Pendente'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {company.status}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Alertas do sistema */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Alertas do Sistema</CardTitle>
            <CardDescription>
              Notificações e alertas importantes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {systemAlerts.map((alert, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {alert.type === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                  {alert.type === 'info' && <Activity className="h-4 w-4 text-blue-500" />}
                  {alert.type === 'success' && <CheckCircle className="h-4 w-4 text-green-500" />}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">
                    {alert.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {alert.time}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Métricas do sistema */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Performance do Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>CPU</span>
                <span>23%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '23%' }}></div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Memória</span>
                <span>45%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Armazenamento</span>
                <span>67%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '67%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Transações Hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +15% comparado a ontem
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Sucesso</span>
                <span className="text-green-600">98.5%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Falhas</span>
                <span className="text-red-600">1.5%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Suporte Ativo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-muted-foreground">
              Tickets em aberto
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Alta prioridade</span>
                <span className="text-red-600">3</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Média prioridade</span>
                <span className="text-yellow-600">12</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Baixa prioridade</span>
                <span className="text-green-600">8</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SystemAdminDashboard;
