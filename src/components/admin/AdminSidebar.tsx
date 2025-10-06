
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
import { Home, Settings, LogOut, User, ChevronsUpDown, Shield, Building2, Warehouse, Package, Building, Calendar, UserPlus, Truck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useProfileImage } from "@/hooks/use-profile-image";

const menuMainItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: Home
  },
  {
    title: "Agendamentos",
    url: "/admin/schedules",
    icon: Calendar
  }
];

const menuConfigItems = [
  {
    title: "Centros de Distribuição",
    url: "/admin/distribution-centers",
    icon: Building2
  },
  {
    title: "Armazéns",
    url: "/admin/warehouses",
    icon: Warehouse
  },
  {
    title: "Docas",
    url: "/admin/docks",
    icon: Package
  },
  {
    title: "Clientes",
    url: "/admin/clients",
    icon: Building
  },
  {
    title: "Tipos de Veículos",
    url: "/admin/vehicle-types",
    icon: Truck
  },
  {
    title: "Convite de Usuários",
    url: "/admin/user-invites",
    icon: UserPlus
  }
];

export function AdminSidebar() {
  const location = useLocation();
  const { url: profileImageUrl, firstName, initials, updateTrigger } = useProfileImage('admin');

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Shield className="size-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Administração</span>
            <span className="truncate text-xs">Admin</span>
          </div>
        </div>
      </SidebarHeader>
      
      <CustomScroll className="flex-1">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuMainItems.map((item) => (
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
                {menuConfigItems.map((item) => (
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
              <Avatar key={`admin-avatar-${updateTrigger}`} className="h-8 w-8 rounded-lg">
                <AvatarImage src={profileImageUrl} alt={firstName} />
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                <span className="truncate font-semibold">{firstName}</span>
                <span className="truncate text-xs">admin@sistema.com</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 flex-shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" align="start" side="top">
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar key={`admin-dropdown-avatar-${updateTrigger}`} className="h-8 w-8 rounded-lg">
                  <AvatarImage src={profileImageUrl} alt={firstName} />
                  <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold">{firstName}</span>
                  <span className="truncate text-xs">admin@sistema.com</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/admin/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Configurações</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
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
