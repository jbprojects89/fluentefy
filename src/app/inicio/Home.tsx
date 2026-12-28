"use client";

import Link from "next/link";
import { useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Milestones } from "@/components/learn/Milestones";
import { FinalExam } from "@/components/learn/FinalExam";
import { SkillBars } from "@/components/learn/SkillBars";
import { MODE, PILLAR, dayPlan, emptyStudy, minimumDay, totalMinutes } from "@/lib/learn/studyplan";
import { CEFR_LABEL, MODULE_BY_LEVEL } from "@/lib/curriculum";
import { toggleStudyBlock, usePrefs, useTutor, today, type LearnerState } from "@/lib/learn/store";
import { TutorBubble } from "@/components/tutor/Tutor";
import { scenarioForTheme } from "@/lib/learn/scenarios";
import { dueMistakes, patterns } from "@/lib/learn/mistakes";
import { dueCards } from "@/lib/learn/srs";
import { LANG_BY_CODE, THEMES, units } from "@/lib/content";

export default function Home() {
  return <RequireStart>{(s) => <Dashboard s={s} />}</RequireStart>;
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function Dashboard({ s }: { s: LearnerState }) {
  const prefs = usePrefs();
  const tutor = useTutor();
  const [exam, setExam] = useState(false);
  const [now] = useState(() => Date.now());
  const lang = LANG_BY_CODE[s.lang];
  const mod = MODULE_BY_LEVEL[s.level];
  const due = dueCards(s.cards, s.reviewLog, now).length;
  const wrong = dueMistakes(s.mistakes, now).length;
  const worst = patterns(s.mistakes)[0];
  const xpToday = prefs?.xpByDay[today()] ?? 0;
  const goal = prefs?.dailyGoalXp ?? 50;
  const study = s.study ?? emptyStudy();
  const todayKey = today();
  const blocks = study.config ? dayPlan(study.config, s.level, new Date(now)) : minimumDay();
  const doneToday = study.done[todayKey] ?? [];
  const planTotal = totalMinutes(blocks);
  const minutesDone = totalMinutes(blocks.filter((b) => doneToday.includes(b.id)));
  const nextUnit = units(s.lang).find((u) => !s.lessonsDone.includes(`${s.lang}-${u.theme}`)) ?? units(s.lang)[0];
  const theme = THEMES.find((t) => t.id === nextUnit.theme)!;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = today(d);
    return { key, label: d.toLocaleDateString("pt-BR", { weekday: "narrow" }), xp: prefs?.xpByDay[key] ?? 0 };
  });
  const maxXp = Math.max(goal, ...week.map((w) => w.xp));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]} · {mod.name}</p>
          <h1 className="h1 mt-2">{greeting()}! Vamos aos {planTotal} minutos de hoje.</h1>
        </div>
        <Link href="/idiomas" className="btn-ghost text-sm">+ outro idioma</Link>
      </header>

      <TutorBubble className="mt-6" tutor={tutor} size={96} say={tutor.lines.hello} title={`${tutor.name}, ${tutor.gender === "m" ? "seu professor" : "sua professora"} de ${lang.name.toLowerCase()} · ${tutor.flag} ${tutor.city}`}>
        <p>
          {due > 0 ? `Hoje você tem ${due} ${due === 1 ? "cartão" : "cartões"} para revisar. ` : "Sua revisão está em dia. "}
          Depois, vamos para {theme.icon} {theme.label.toLowerCase()} e terminamos com uma conversa.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={`/curso/${nextUnit.theme}`} className="chip chip-on">Começar a lição</Link>
          <Link href={`/conversar?cenario=${scenarioForTheme(nextUnit.theme).id}`} className="chip">💬 Conversar sobre {theme.label.toLowerCase()}</Link>
          <Link href="/professores" className="chip">Trocar de professor</Link>
        </div>
      </TutorBubble>

      {/* KPIs */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumo">
        <Kpi label="Meta de XP hoje" value={`${xpToday}/${goal}`} pct={(xpToday / goal) * 100} />
        <Kpi label="Ofensiva" value={`🔥 ${s.streak} ${s.streak === 1 ? "dia" : "dias"}`} sub={`recorde ${s.longestStreak}`} />
        <Kpi label="Cartões para hoje" value={String(due)} sub={`${s.cards.length} no baralho`} href="/flashcards" />
        <Kpi label="Plano de hoje" value={`${minutesDone}/${planTotal} min`} pct={(minutesDone / planTotal) * 100} href="/plano" />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Continue */}
          <Link href={`/curso/${nextUnit.theme}`} className="brand-grad block rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/20 transition hover:opacity-95">
            <p className="text-xs font-semibold tracking-widest uppercase opacity-80">Continuar o curso</p>
            <p className="mt-2 text-2xl font-black">{theme.icon} {theme.label}</p>
            <p className="mt-1 text-sm opacity-90">{nextUnit.phrases.length} expressões · diálogo · exercícios · fala · escrita</p>
            <span className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-semibold text-indigo-700">Começar lição →</span>
          </Link>

          {worst && (
            <Link href="/erros" className="tile block border-coral/40">
              <p className="font-semibold">🩹 Caderno de erros{wrong > 0 ? ` · ${wrong} para treinar` : ""}</p>
              <p className="mt-1 text-sm text-muted">Onde você mais tropeça agora: <b className="text-ink">{worst.topic}</b>. {wrong > 0 ? "Treine com as suas próprias frases." : "Tudo treinado por hoje; os erros voltam na hora certa."}</p>
            </Link>
          )}

          {/* Today's study plan */}
          <section aria-labelledby="plano">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="plano" className="font-semibold">Seu plano de hoje</h2>
              <Link href="/plano" className="text-sm font-medium text-accent">{study.config ? "Ver semana e diário →" : "Montar meu plano →"}</Link>
            </div>
            {!study.config && (
              <Link href="/plano" className="card mt-3 block border-accent/60 p-4 text-sm hover:border-accent">
                <b>Monte seu plano de estudos em 1 minuto.</b> Ele divide o seu tempo entre os 4 pilares (vocabulário, gramática, pronúncia e fala), aproveita os tempos mortos do dia e guarda um diário da sua evolução. Enquanto isso, o mínimo do dia:
              </Link>
            )}
            <ol className="mt-3 grid gap-3 sm:grid-cols-2">
              {blocks.map((b) => {
                const done = doneToday.includes(b.id);
                return (
                  <li key={b.id} className={`card flex flex-col p-4 ${done ? "border-good/60" : ""}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{PILLAR[b.pillar].icon} {b.title}</span>
                      <button onClick={() => toggleStudyBlock(todayKey, b.id)} aria-pressed={done} aria-label={done ? `Desmarcar ${b.title}` : `Marcar ${b.title} como feito`}
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${done ? "border-good bg-good text-bg" : "border-line"}`}>{done ? "✓" : ""}</button>
                    </div>
                    <p className="mt-1 text-xs text-muted">{MODE[b.mode].label} · {b.minutes} min</p>
                    <p className="mt-2 flex-1 text-sm text-muted">{b.what}</p>
                    <Link href={b.href} className="mt-3 text-sm font-medium text-accent">Abrir →</Link>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-sm text-muted">Dia corrido? 5 minutos de flashcards e uma frase em voz alta já mantêm a ofensiva.</p>
          </section>

          <SkillBars s={s} />
        </div>

        <div className="space-y-6">
          <section className="card" aria-labelledby="semana">
            <h2 id="semana" className="font-semibold">XP da semana</h2>
            <div className="mt-4 flex h-28 items-end gap-2">
              {week.map((w) => (
                <div key={w.key} className="flex h-full flex-1 flex-col items-center gap-1">
                  <div className="flex w-full flex-1 items-end">
                    <div className={`w-full rounded-md ${w.xp >= goal ? "bg-accent" : "bg-accent/40"}`} style={{ height: `${Math.max(4, (w.xp / maxXp) * 100)}%` }} title={`${w.xp} XP`} />
                  </div>
                  <span className="text-[11px] text-muted">{w.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Total no {lang.name.toLowerCase()}: {s.xp.toLocaleString("pt-BR")} XP</p>
          </section>
          <Milestones s={s} onExam={() => setExam(true)} />
          <section className="card">
            <h2 className="font-semibold">Atividade</h2>
            {s.events.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nada ainda. Faça a primeira lição ou mande uma mensagem ao tutor.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {s.events.slice(0, 6).map((e) => (
                  <li key={e.at} className="flex justify-between gap-2">
                    <span>{e.text}</span>
                    <time className="shrink-0 text-muted">{new Date(e.at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      {exam && <FinalExam s={s} onClose={() => setExam(false)} />}
    </main>
  );
}

function Kpi({ label, value, sub, pct, href }: { label: string; value: string; sub?: string; pct?: number; href?: string }) {
  const body = (
    <>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-black">{value}</p>
      {pct !== undefined && <div className="bar mt-2"><span style={{ width: `${Math.min(100, pct)}%` }} /></div>}
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </>
  );
  return href ? <Link href={href} className="tile">{body}</Link> : <div className="card p-4">{body}</div>;
}
