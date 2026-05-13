import Sidebar from '@/components/layout/Sidebar';
import { ToastContainer } from '@/components/ui/Toast';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full bg-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-auto">
        {children}
      </div>
      <ToastContainer />
    </div>
  );
}
