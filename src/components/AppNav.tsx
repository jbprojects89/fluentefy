"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { Logo, LogoMark } from "./Logo";
import { setLanguage, useLearner, usePrefs, today } from "@/lib/learn/store";
import { setSpeechLang } from "@/lib/learn/speech";
import { CEFR_LABEL } from "@/lib/curriculum";
import { useSync } from "@/lib/sync/engine";
import { LANGS, LANG_BY_CODE } from "@/lib/content/languages";
import { tutorFor } from "@/lib/tutors";
import { TutorAvatar } from "./tutor/Tutor";

type Item = { href: string; label: string; icon: string };

const I = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  course: "M4 19V5l8 4 8-4v14l-8-4-8 4z",
  cards: "M7 4h11a2 2 0 0 1 2 2v11M4 8h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z",
  practice: "M12 3v18M3 12h18M6 6l12 12M18 6 6 18",
  chat: "M4 5h16v11H8l-4 4V5z",
  video: "M4 6h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm12 4 5-3v10l-5-3",
  library: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-3 14-4-1z",
  exam: "M9 4h6l1 2h3v15H5V6h3zM9 12l2 2 4-4",
  hub: "M4 6h16M4 12h16M4 18h10",
  trail: "M4 20h4V10H4v10zm6 0h4V4h-4v16zm6 0h4v-7h-4v7z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
  create: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  errors: "M5 3h11l3 3v15H5zM9 10l5 5M14 10l-5 5",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  test: "M12 3a9 9 0 1 0 9 9M12 7v5l3 3",
  cloud: "M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 9.5 4.25 4.25 0 0 0 7 18z",
  plan: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  teacher: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 10c0-4 3-7 7-7s7 3 7 7M17 4l3-1M18 8h3",
};

export const NAV: { group: string; items: Item[] }[] = [
  { group: "Aprender", items: [
    { href: "/inicio", label: "Início", icon: I.home },
    { href: "/plano", label: "Plano de estudos", icon: I.plan },
    { href: "/curso", label: "Curso por módulos", icon: I.course },
    { href: "/flashcards", label: "Revisão (flashcards)", icon: I.cards },
    { href: "/criar", label: "Criar e falar", icon: I.create },
    { href: "/erros", label: "Caderno de erros", icon: I.errors },
    { href: "/praticar", label: "Praticar 5 habilidades", icon: I.practice },
    { href: "/gravacoes", label: "Gravações de pronúncia", icon: I.mic },
  ] },
  { group: "Conversar", items: [
    { href: "/professores", label: "Professores nativos", icon: I.teacher },
    { href: "/conversar", label: "Conversar com o professor", icon: I.chat },
    { href: "/videos", label: "Cenas animadas", icon: I.video },
  ] },
  { group: "Explorar", items: [
    { href: "/biblioteca", label: "Biblioteca e banco de questões", icon: I.library },
    { href: "/simulados", label: "Simulados e certificação", icon: I.exam },
    { href: "/hub", label: "Hub: YouTube e web", icon: I.hub },
    { href: "/trilha", label: "Trilha CEFR", icon: I.trail },
    { href: "/avaliacao", label: "Teste de nível", icon: I.test },
  ] },
  { group: "Você", items: [
    { href: "/perfil", label: "Perfil e progresso", icon: I.user },
    { href: "/conta", label: "Conta e sincronização", icon: I.cloud },
  ] },
];

const TABS: Item[] = [
  { href: "/inicio", label: "Início", icon: I.home },
  { href: "/plano", label: "Plano", icon: I.plan },
  { href: "/curso", label: "Curso", icon: I.course },
  { href: "/flashcards", label: "Revisar", icon: I.cards },
];

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function LangPicker({ compact = false }: { compact?: boolean }) {
  const prefs = usePrefs();
  const [open, setOpen] = useState(false);
  const cur = LANG_BY_CODE[prefs?.lang ?? "en"];
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Idioma em estudo: ${cur.name}. Trocar idioma`}
        className={`flex items-center gap-2 rounded-xl border border-line bg-surface ${compact ? "px-2 py-1.5" : "w-full px-3 py-2"} text-sm hover:border-accent`}
      >
        <span className="text-lg leading-none">{cur.flag}</span>
        {!compact && <span className="flex-1 text-left font-semibold">{cur.name}</span>}
        <span className="text-xs text-muted">▾</span>
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" aria-label="Fechar" onClick={() => setOpen(false)} />
          <ul className={`absolute z-50 mt-2 grid w-64 grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-2 shadow-xl ${compact ? "right-0" : "left-0"}`}>
            {LANGS.map((l) => (
              <li key={l.code}>
                <button
                  onClick={() => { setLanguage(l.code); setOpen(false); }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-bg ${l.code === cur.code ? "bg-soft font-semibold" : ""}`}
                >
                  <span className="text-lg">{l.flag}</span>
                  <span>{l.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

const SYNC_LOOK: Record<string, { dot: string; label: string }> = {
  "signed-out": { dot: "bg-line", label: "Entre para sincronizar celular e web" },
  syncing: { dot: "bg-amber-400 animate-pulse", label: "Sincronizando" },
  synced: { dot: "bg-emerald-500", label: "Sincronizado" },
  offline: { dot: "bg-amber-400", label: "Sem internet: sincroniza ao voltar" },
  error: { dot: "bg-rose-500", label: "Erro ao sincronizar" },
};

/** Cloud icon with a status dot; links to the account page. Hidden when sync is not set up. */
function SyncBadge() {
  const sync = useSync();
  const look = SYNC_LOOK[sync.status];
  if (!look) return null;
  return (
    <Link href="/conta" title={look.label} aria-label={look.label} className="relative grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-bg hover:text-ink">
      <Icon d={I.cloud} size={18} />
      <span className={`absolute bottom-1 right-1 h-2 w-2 rounded-full ring-2 ring-bg ${look.dot}`} />
    </Link>
  );
}

function Stats() {
  const s = useLearner();
  const prefs = usePrefs();
  if (!s || !prefs) return null;
  const xpToday = prefs.xpByDay[today()] ?? 0;
  return (
    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-muted sm:gap-3">
      <span title="Dias seguidos estudando">🔥 <b className="text-ink">{s.streak}</b></span>
      <span title="XP de hoje">⚡ <b className="text-ink">{xpToday}</b></span>
      {s.onboarded && <span className="rounded-md border border-line px-1.5 py-0.5 text-xs font-semibold text-ink">{CEFR_LABEL[s.level]}</span>}
    </div>
  );
}

export function AppNav() {
  const path = usePathname();
  const prefs = usePrefs();
  const [more, setMore] = useState(false);
  const landing = path === "/";
  const signInScreen = path === "/entrar" || path.startsWith("/entrar/");
  const sync = useSync();
  const gated = !landing && !signInScreen && (sync.status === "checking" || sync.status === "signed-out");

  useEffect(() => {
    if (prefs) {
      setSpeechLang(tutorFor(prefs.lang, prefs.tutors?.[prefs.lang]).speech ?? LANG_BY_CODE[prefs.lang].speech);
      document.documentElement.dataset.studyLang = prefs.lang;
    }
  }, [prefs]);

  const active = (href: string) => path === href || path.startsWith(href + "/");

  if (signInScreen || gated) return null;

  if (landing) {
    return (
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" aria-label="Fluently, página inicial"><Logo /></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/entrar" className="btn-ghost hidden px-4 py-2 text-sm sm:inline-flex">Entrar</Link>
            <Link href="/entrar?modo=criar" className="btn-primary px-4 py-2 text-sm">Criar conta</Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* Desktop and tablet landscape: sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex" aria-label="Menu principal">
        <div className="flex h-16 items-center px-5">
          <Link href="/" aria-label="Fluently, página inicial"><Logo /></Link>
        </div>
        <div className="px-4"><LangPicker /></div>
        <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          {NAV.map((g) => (
            <div key={g.group}>
              <p className="eyebrow px-2">{g.group}</p>
              <ul className="mt-1.5 space-y-0.5">
                {g.items.map((it) => (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm ${active(it.href) ? "bg-soft font-semibold text-accent" : "text-muted hover:bg-bg hover:text-ink"}`}
                    >
                      <Icon d={it.icon} size={18} />
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex items-center justify-between border-t border-line px-5 py-3">
          <Stats />
          <div className="flex items-center gap-1"><SyncBadge /><ThemeToggle /></div>
        </div>
      </aside>

      {/* Mobile and tablet portrait: top bar + bottom tabs */}
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <Link href="/inicio" aria-label="Início" className="flex items-center gap-2">
            <LogoMark size={30} />
            <span className="hidden text-lg font-black tracking-tight sm:inline">fluent<span className="text-grad">ly</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <Stats />
            {prefs && (
              <Link href="/professores" aria-label="Professores" className="-my-1 h-9 w-9 overflow-hidden rounded-full bg-soft">
                <TutorAvatar tutor={tutorFor(prefs.lang, prefs.tutors?.[prefs.lang])} size={36} />
              </Link>
            )}
            <SyncBadge />
            <LangPicker compact />
          </div>
        </div>
      </header>

      <nav aria-label="Abas" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {TABS.map((l) => (
          <Link key={l.href} href={l.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${active(l.href) ? "text-accent" : "text-muted"}`}>
            <Icon d={l.icon} />
            {l.label}
          </Link>
        ))}
        <button onClick={() => setMore(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted" aria-haspopup="dialog">
          <Icon d={I.more} />
          Mais
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mais opções">
          <button className="absolute inset-0 bg-black/40" aria-label="Fechar" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-3xl border-t border-line bg-surface p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
            {NAV.map((g) => (
              <div key={g.group} className="mb-4">
                <p className="eyebrow">{g.group}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {g.items.map((it) => (
                    <Link key={it.href} href={it.href} onClick={() => setMore(false)} className={`flex items-center gap-2 rounded-xl border border-line p-3 text-sm ${active(it.href) ? "border-accent text-accent" : ""}`}>
                      <Icon d={it.icon} size={18} />
                      {it.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
              <span className="text-muted">Tema claro / escuro</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
