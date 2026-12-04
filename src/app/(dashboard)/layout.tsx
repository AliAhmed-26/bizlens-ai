import AuthGuard from "@/components/auth/AuthGuard";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>

      <div className="flex h-screen">
        <Sidebar />

        <div className="flex-1">
          <TopBar />

          <main className="bg-gray-50 px-6 py-5 ml-64 pt-22">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}