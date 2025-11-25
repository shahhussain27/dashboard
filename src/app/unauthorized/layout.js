import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";


export default function DashboardLayout({ children }) {
  return (
    <div>
      <Sidebar/>
      <Topbar/>

      <main className="pt-20 ml-64 p-6">
        {children}
      </main>
    </div>
  );
}
