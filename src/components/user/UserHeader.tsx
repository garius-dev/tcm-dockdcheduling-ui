
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLocation } from "react-router-dom";

const getBreadcrumbItems = (pathname: string) => {
  const paths = pathname.split('/').filter(Boolean);
  
  const items = [
    { title: "Dock Scheduler", href: "/user" }
  ];

  if (paths.length > 1) {
    const currentPath = paths[paths.length - 1];
    const pathMap: Record<string, string> = {
      'schedules': 'Agendamentos',
      'docks': 'Docas', 
      'carriers': 'Transportadoras',
      'shifts': 'Turnos',
      'locations': 'Locais',
      'reports': 'Relatórios',
      'financial': 'Financeiro',
      'settings': 'Configurações',
      'company': 'Empresa',
      'profile': 'Perfil'
    };
    
    if (pathMap[currentPath]) {
      items.push({ title: pathMap[currentPath], href: pathname });
    }
  }

  return items;
};

export function UserHeader() {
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
