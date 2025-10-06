
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLocation } from "react-router-dom";

const getBreadcrumbItems = (pathname: string) => {
  const paths = pathname.split('/').filter(Boolean);
  
  const items = [
    { title: "Admin", href: "/admin" }
  ];

  if (paths.length > 1) {
    const pathMap: Record<string, string> = {
      'companies': 'Empresas',
      'users': 'Usuários do Sistema',
      'payments': 'Pagamentos',
      'reports': 'Relatórios Globais',
      'metrics': 'Métricas do Sistema',
      'settings': 'Configurações',
      'security': 'Segurança',
      'profile': 'Perfil',
      'distribution-centers': 'Centros de Distribuição',
      'warehouses': 'Armazéns',
      'docks': 'Docas',
      'clients': 'Clientes',
      'schedules': 'Agendamentos'
    };
    
    // Verificar se é uma rota de detalhes (com UUID)
    if (paths[paths.length - 2] === 'schedules' && paths.length > 2) {
      // É uma rota de detalhes de agendamento
      items.push({ title: 'Agendamentos', href: '/admin/schedules' });
      items.push({ title: 'Detalhes do Agendamento', href: pathname });
    } else {
      const currentPath = paths[paths.length - 1];
      if (pathMap[currentPath]) {
        items.push({ title: pathMap[currentPath], href: pathname });
      }
    }
  }

  return items;
};

export function AdminHeader() {
  const location = useLocation();
  const breadcrumbItems = getBreadcrumbItems(location.pathname);

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <div className="flex items-center gap-2 px-4">
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbItems.map((item, index) => (
              <div key={item.href} className="flex items-center">
                <BreadcrumbItem className="hidden md:block">
                  {index === breadcrumbItems.length - 1 ? (
                    <BreadcrumbPage>{item.title}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={item.href}>{item.title}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {index < breadcrumbItems.length - 1 && (
                  <BreadcrumbSeparator className="hidden md:block" />
                )}
              </div>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
