import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { CustomScroll } from "@/components/ui/custom-scroll";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Home, Settings, LogOut, User, ChevronsUpDown, Building2, CalendarCheck, CalendarPlus, Building } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useProfileImage } from "@/hooks/use-profile-image";

const menuItems = [
  {
    title: "Dashboard", 
    url: "/user",
    icon: Home
  },
  {
    title: "Meus Agendamentos",
    url: "/user/my-schedules",
    icon: CalendarCheck
  },
  {
    title: "Agendar Transporte",
    url: "/user/schedule",
    icon: CalendarPlus
  }
];

const configItems = [
  {
    title: "Cadastrar Empresas",
    url: "/user/companies",
    icon: Building
  }
];

export function UserSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { url: profileImageUrl, firstName, initials, updateTrigger } = useProfileImage('user');

  const handleLogout = () => {
    // TODO: [BACKEND-INTEGRATION] Chamar supabase.auth.signOut() antes de redirecionar
    navigate('/');
  };

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        {/* TODO: [BACKEND-INTEGRATION] Buscar empresa do usuário logado
            Atualmente exibe "Empresa Exemplo" (hardcoded)
            Futuro:
            - GET /api/user/current-company → retorna empresa ativa do usuário
            - Pode vir da tabela 'user_companies' (empresa selecionada/principal)
            - Exibir: company.nomeFantasia (ou razaoSocial como fallback)
            - Se usuário tiver múltiplas empresas, permitir troca de contexto */}
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Building2 className="size-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Empresa Exemplo</span>
            <span className="truncate text-xs">Usuário</span>
          </div>
        </div>
      </SidebarHeader>
      
      <CustomScroll className="flex-1">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                      <Link to={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          
          <SidebarGroup>
            <SidebarGroupLabel>Configuração</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {configItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                      <Link to={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </CustomScroll>

      <SidebarFooter>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start h-auto p-2">
              <Avatar key={`user-avatar-${updateTrigger}`} className="h-8 w-8 rounded-lg">
                <AvatarImage src={profileImageUrl} alt={firstName} />
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                <span className="truncate font-semibold">{firstName}</span>
                {/* TODO: [BACKEND-INTEGRATION] Email do usuário autenticado
                    Atualmente exibe "user@empresa.com" (hardcoded)
                    Futuro: pegar de auth.users.email via Supabase Auth
                    - Acessível através de: supabase.auth.getUser() */}
                <span className="truncate text-xs">user@empresa.com</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 flex-shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" align="start" side="top">
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar key={`user-dropdown-avatar-${updateTrigger}`} className="h-8 w-8 rounded-lg">
                  <AvatarImage src={profileImageUrl} alt={firstName} />
                  <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold">{firstName}</span>
                  {/* TODO: [BACKEND-INTEGRATION] Mesmo email do footer acima */}
                  <span className="truncate text-xs">user@empresa.com</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/user/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Configurações</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sair</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
      
      <SidebarRail />
    </Sidebar>
  );
}
