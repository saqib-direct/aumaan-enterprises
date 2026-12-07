import AdminNavbar from "@/components/AdminNavbar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNavbar />
      <main className="mx-auto max-w-7xl animate-fade-in p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}
