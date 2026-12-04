import AuthGuard from "@/components/auth/AuthGuard";
import GuestGuard from "@/components/auth/GuestGuard";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (

    <GuestGuard>

      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    </GuestGuard>
  );
}