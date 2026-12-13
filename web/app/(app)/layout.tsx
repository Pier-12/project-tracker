import { redirect } from "next/navigation";
import NavLink from "@/components/NavLink";
import { getToken } from "@/lib/session";
import LogoutButton from "./LogoutButton";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getToken())) redirect("/login");

  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="flex items-center justify-between gap-4 border-b border-line bg-paper px-4 py-3 md:flex-col md:items-stretch md:justify-start md:border-r md:border-b-0 md:py-6">
        <p className="text-sm font-semibold md:mb-6 md:px-2">Project Tracker</p>
        <nav className="flex gap-1 md:flex-col">
          <NavLink href="/dashboard">Tableau de bord</NavLink>
          <NavLink href="/projects">Projets</NavLink>
        </nav>
        <div className="md:mt-auto">
          <LogoutButton />
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl p-6 md:p-10">{children}</main>
    </div>
  );
}
