"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { useLearner } from "@/lib/learn/store";
import { CEFR_LABEL } from "@/lib/curriculum";

const LINKS = [
  { href: "/estudar", label: "Estudar", icon: "M4 19V5l8 4 8-4v14l-8-4-8 4z" },
  { href: "/trilha", label: "Trilha", icon: "M4 20h4V10H4v10zm6 0h4V4h-4v16zm6 0h4v-7h-4v7z" },
  { href: "/hub", label: "Hub", icon: "M4 6h16M4 12h16M4 18h10" },
  { href: "/whatsapp", label: "Conversar", icon: "M4 5h16v11H8l-4 4V5z" },
];

export function AppNav() {
  const path = usePathname();
  const s = useLearner();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="font-black tracking-tight">fluente<span className="text-accent">.</span></Link>
          <nav className="hidden gap-1 sm:flex" aria-label="Principal">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}
                className={`rounded-lg px-3 py-1.5 text-sm ${path.startsWith(l.href) ? "bg-surface font-semibold text-ink ring-1 ring-line" : "text-muted hover:text-ink"}`}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            {s && s.onboarded && (
              <span className="flex items-center gap-2 text-muted" title="Ofensiva e nível atual">
                <span aria-label={`${s.streak} dias de ofensiva`}>🔥 {s.streak}</span>
                <span className="rounded-md border border-line px-1.5 py-0.5 text-xs font-semibold text-ink">{CEFR_LABEL[s.level]}</span>
              </span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${path.startsWith(l.href) ? "text-accent" : "text-muted"}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d={l.icon} /></svg>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
