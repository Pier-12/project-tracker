import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import LogoutButton from "./LogoutButton";
import Link from "next/link";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getToken())) redirect("/login");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <nav className="flex items-center gap-6 text-sm">
          <span className="font-semibold">Project Tracker</span>
          <Link href="/dashboard" className="text-gray-600 hover:text-black">
            Tableau de bord
          </Link>
          <Link href="/projects" className="text-gray-600 hover:text-black">
            Projets
          </Link>
        </nav>
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
