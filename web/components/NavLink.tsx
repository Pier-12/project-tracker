"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const active = usePathname().startsWith(href);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-sm px-2 py-1.5 text-sm transition-colors ${
        active ? "bg-canvas font-medium text-ink" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
