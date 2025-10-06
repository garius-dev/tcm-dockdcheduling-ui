import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Outlet } from "react-router-dom";
const AdminLayout = () => {
  return <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <SidebarInset className="overflow-auto ">
          <AdminHeader />
          <main className="flex-1 p-4 pt-6 overflow-auto ">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>;
};
export default AdminLayout;