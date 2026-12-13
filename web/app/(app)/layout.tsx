import { Folder, FolderKanban, LayoutDashboard } from "lucide-react";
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
    <div className="min-h-screen md:grid md:grid-cols-[232px_1fr]">
      <aside className="flex items-center justify-between gap-4 bg-side px-4 py-3 md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch md:justify-start md:py-6">
        <div className="flex items-center gap-2.5 md:mb-8 md:px-2">
          <span className="grid size-8 place-items-center rounded-[6px] bg-accent text-white">
            <FolderKanban size={17} />
          </span>
          <span className="text-sm font-semibold text-white">
            Project Tracker
          </span>
        </div>

        <nav className="flex gap-1 md:flex-col">
          <NavLink href="/dashboard" icon={<LayoutDashboard size={16} />}>
            Tableau de bord
          </NavLink>
          <NavLink href="/projects" icon={<Folder size={16} />}>
            Projets
          </NavLink>
        </nav>

        <div className="md:mt-auto">
          <LogoutButton />
        </div>
      </aside>

      <main className="mx-auto w-full max-w-5xl p-6 md:p-10">{children}</main>
    </div>
  );
}
