import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import AppSidebar from "../components/AppSidebar";


export default function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      {/* <Sidebar/> */}
      <AppSidebar/>
      <Topbar/>

      {/* <main className="pt-20 ml-64 p-6"> */}
      <main className="w-full pt-20 p-6">
        <SidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  );
}
