"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/login/actions";

const LINKS = [
  { href: "/historial", label: "Historial" },
  { href: "/integraciones", label: "Integraciones" },
];

export function Nav() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <header className="border-b border-line bg-paper-raised">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight text-ink">ReclutAI</span>
            <span className="hidden text-xs text-ink-faint sm:inline">ranking de cvs</span>
          </Link>
          <nav className="hidden items-center gap-4 sm:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-ink-soft hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/descriptores/nuevo"
            className="rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            + Nuevo descriptor
          </Link>
          <form action={logout}>
            <button type="submit" className="text-sm text-ink-faint hover:text-critical">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
