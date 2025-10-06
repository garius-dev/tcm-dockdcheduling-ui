
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, Settings, User, Menu, X, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface SystemAdminTopNavProps {
  onToggleSidebar: () => void;
  isCollapsed: boolean;
}

export function SystemAdminTopNav({
  onToggleSidebar,
  isCollapsed
}: SystemAdminTopNavProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: "System",
    lastName: "Administrator",
    userImageUrl: ""
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load saved profile data and listen for updates
  useEffect(() => {
    const loadProfileData = () => {
      const savedData = localStorage.getItem('systemAdminProfileData');
      const savedImage = localStorage.getItem('systemAdminProfileImage');
      
      if (savedData) {
        const data = JSON.parse(savedData);
        setProfileData(prev => ({
          ...prev,
          firstName: data.firstName || "System",
          lastName: data.lastName || "Administrator",
          userImageUrl: data.userImageUrl || ""
        }));
      }
      
      if (savedImage) {
        setProfileData(prev => ({
          ...prev,
          userImageUrl: savedImage
        }));
      }
    };

    // Load initial data
    loadProfileData();

    // Listen for profile updates
    const handleProfileUpdate = (event: CustomEvent) => {
      const { firstName, lastName, userImageUrl } = event.detail;
      setProfileData({
        firstName: firstName || "System",
        lastName: lastName || "Administrator",
        userImageUrl: userImageUrl || ""
      });
    };

    window.addEventListener('systemAdminProfileUpdated', handleProfileUpdate as EventListener);

    return () => {
      window.removeEventListener('systemAdminProfileUpdated', handleProfileUpdate as EventListener);
    };
  }, []);

  const initials = `${profileData.firstName.charAt(0)}${profileData.lastName.charAt(0)}`;
  const fullName = `${profileData.firstName} ${profileData.lastName}`;

  return (
    <header className={cn(
      "fixed top-0 right-0 left-0 z-50 h-14 border-b transition-all duration-200",
      "bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60",
      isScrolled && "shadow-sm"
    )}>
      <div className="flex h-full items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onToggleSidebar} className="p-2 hover:bg-accent">
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary px-0 mr-[4px]" />
            <h1 className="text-lg font-semibold">System Admin - Gestão do Sistema</h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profileData.userImageUrl} alt={fullName} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{fullName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    sysadmin@sistema.com
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/system-admin/profile">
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
        </div>
      </div>
    </header>
  );
}
