"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

export default function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const active = usePathname().startsWith(href);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative isolate flex items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-sm transition-colors ${
        active ? "font-medium text-white" : "text-side-ink hover:text-white"
      }`}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 -z-10 rounded-[4px] bg-white/10"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className={active ? "text-accent-bright" : ""}>{icon}</span>
      {children}
    </Link>
  );
}
