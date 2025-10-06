import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { UserSidebar } from "@/components/user/UserSidebar";
import { UserHeader } from "@/components/user/UserHeader";
import { Outlet } from "react-router-dom";
const UserLayout = () => {
  return <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <UserSidebar />
        <SidebarInset className="overflow-auto ">
          <UserHeader />
          <main className="flex-1 p-4 pt-6 overflow-auto ">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>;
};
export default UserLayout;