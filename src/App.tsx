
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import UserLayout from "./pages/user/UserLayout";
import UserDashboard from "./pages/user/UserDashboard";
import UserProfile from "./pages/user/Profile";
import MySchedules from "./pages/user/MySchedules";
import ScheduleTransport from "./pages/user/ScheduleTransport";
import MyCompanies from "./pages/user/MyCompanies";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProfile from "./pages/admin/AdminProfile";
import DistributionCenters from "./pages/admin/DistributionCenters";
import Warehouses from "./pages/admin/Warehouses";
import Docks from "./pages/admin/Docks";
import Clients from "./pages/admin/Clients";
import Schedules from "./pages/admin/Schedules";
import ScheduleDetails from "./pages/admin/ScheduleDetails";
import UserInvites from "./pages/admin/UserInvites";
import VehicleTypes from "./pages/admin/VehicleTypes";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="garius-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/user" element={<UserLayout />}>
              <Route index element={<UserDashboard />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="my-schedules" element={<MySchedules />} />
              <Route path="schedule" element={<ScheduleTransport />} />
              <Route path="companies" element={<MyCompanies />} />
            </Route>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="distribution-centers" element={<DistributionCenters />} />
              <Route path="warehouses" element={<Warehouses />} />
              <Route path="docks" element={<Docks />} />
              <Route path="clients" element={<Clients />} />
              <Route path="vehicle-types" element={<VehicleTypes />} />
              <Route path="schedules" element={<Schedules />} />
              <Route path="schedules/:timeSlotId" element={<ScheduleDetails />} />
              <Route path="user-invites" element={<UserInvites />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
