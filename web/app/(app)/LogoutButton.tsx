"use client";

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
      className="rounded-[4px] px-2 py-1.5 text-sm text-muted transition-colors hover:text-ink"
    >
      Se déconnecter
    </button>
  );
}
