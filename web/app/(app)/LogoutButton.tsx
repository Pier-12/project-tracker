"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-sm text-side-ink transition-colors hover:bg-white/5 hover:text-white"
    >
      <LogOut size={16} />
      Se déconnecter
    </button>
  );
}
