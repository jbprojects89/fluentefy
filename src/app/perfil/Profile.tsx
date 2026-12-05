"use client";

import Link from "next/link";
import { useMemo } from "react";
import { InstallApp } from "@/components/InstallApp";
import { SkillBars } from "@/components/learn/SkillBars";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE } from "@/lib/content/languages";
import { allProfiles, resetAll, setDailyGoal, useLearner, usePrefs, type LearnerState } from "@/lib/learn/store";

function badges(s: LearnerState) {
  return [
    { icon: "🌱", name: "Primeiro passo", ok: s.xp > 0 },
    { icon: "🔥", name: "7 dias seguidos", ok: s.longestStreak >= 7 },
    { icon: "🏆", name: "30 dias seguidos", ok: s.longestStreak >= 30 },
    { icon: "📚", name: "5 lições", ok: s.lessonsDone.length >= 5 },
    { icon: "🧠", name: "100 revisões", ok: s.reviewLog.length >= 100 },
    { icon: "💬", name: "50 mensagens", ok: s.chat.filter((m) => m.role === "user").length >= 50 },
    { icon: "🎓", name: "Simulado ≥ 70%", ok: s.exams.some((e) => e.score >= 70) },
    { icon: "🚀", name: "Subiu de nível", ok: s.exams.some((e) => e.kind === "final" && e.score >= 80) },
  ];
}

export default function Profile() {
  const s = useLearner();
  const prefs = usePrefs();
  const profiles = useMemo(() => (prefs ? allProfiles() : []), [prefs, s]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !prefs) return <main className="flex-1" aria-busy="true" />;
  const totalXp = Object.values(prefs.xpByDay).reduce((a, b) => a + b, 0);
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">Você</p>
      <h1 className="h1 mt-2">Perfil e progresso</h1>
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat k="XP total" v={totalXp.toLocaleString("pt-BR")} />
        <Stat k="Idiomas" v={String(prefs.started.length)} />
        <Stat k="Maior ofensiva" v={`${Math.max(0, ...profiles.map((p) => p.longestStreak))} dias`} />
        <Stat k="Cartões" v={profiles.reduce((a, p) => a + p.cards.length, 0).toLocaleString("pt-BR")} />
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Seus idiomas</h2>
        {profiles.length === 0 ? <p className="mt-2 text-sm text-muted">Nenhum ainda. <Link className="text-accent" href="/idiomas">Escolha um idioma</Link>.</p> : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {profiles.map((p) => (
              <li key={p.lang} className="card p-4">
                <p className="font-semibold">{LANG_BY_CODE[p.lang].flag} {LANG_BY_CODE[p.lang].name} · {CEFR_LABEL[p.level]}</p>
                <p className="mt-1 text-sm text-muted">{p.xp} XP · {p.lessonsDone.length} lições · {p.cards.length} cartões · 🔥 {p.streak}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-8"><SkillBars s={s} /></div>

      <section className="mt-8">
        <h2 className="font-semibold">Conquistas · {LANG_BY_CODE[s.lang].name}</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges(s).map((b) => (
            <li key={b.name} className={`card p-4 text-center ${b.ok ? "" : "opacity-40 grayscale"}`}>
              <p className="text-3xl">{b.icon}</p>
              <p className="mt-1 text-sm font-medium">{b.name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-8 space-y-5">
        <h2 className="font-semibold">Configurações</h2>
        <div>
          <p className="text-sm font-medium">Meta diária</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[[20, "Leve"], [50, "Regular"], [100, "Puxado"], [200, "Intenso"]].map(([xp, label]) => (
              <button key={xp} className={`chip ${prefs.dailyGoalXp === xp ? "chip-on" : ""}`} onClick={() => setDailyGoal(Number(xp))}>{label} · {xp} XP</button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium">App no celular e no computador</p>
          <div className="mt-2"><InstallApp /></div>
        </div>
        <div>
          <p className="text-sm font-medium">Dados</p>
          <p className="mt-1 text-xs text-muted">Seu progresso fica salvo neste aparelho. A sincronização na nuvem (Supabase) entra quando o banco for ativado.</p>
          <button className="btn-ghost mt-2 text-sm text-bad" onClick={() => { if (confirm(`Apagar todo o progresso em ${LANG_BY_CODE[s.lang].name}?`)) resetAll(); }}>Recomeçar {LANG_BY_CODE[s.lang].name.toLowerCase()} do zero</button>
        </div>
      </section>
    </main>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return <div className="card p-4"><p className="text-2xl font-black">{v}</p><p className="text-xs text-muted">{k}</p></div>;
}
