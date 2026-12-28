"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE } from "@/lib/content";
import { saveDiary, saveWeeklyReview, setPlanConfig, setStudyDay, toggleStudyBlock, today, type LearnerState } from "@/lib/learn/store";
import { useRecordings } from "@/lib/learn/recordings";
import {
  MINUTE_OPTIONS, MODE, PHASES, PILLAR, PLAN_STYLE, WEEKDAYS, consistency, dayPlan, emptyStudy, minimumDay, mondayOf, totalMinutes, weekPlan, weekSummary, ymd,
  type Block, type DiaryEntry, type Minutes, type Mode, type PlanConfig, type PlanStyle, type StudyState,
} from "@/lib/learn/studyplan";
import { CHALLENGE_DAYS, CHALLENGE_MONTHS, challengeDay, monthOf, startForMonth, type Month } from "@/lib/learn/challenge";
import { EVIDENCE, LOW_VALUE, METHOD, NATURAL, SOURCES, STRENGTH } from "./method";

type Tab = "hoje" | "semana" | "diario" | "metodo";

export default function StudyPlan() {
  return <RequireStart>{(s) => <Plan s={s} />}</RequireStart>;
}

function Plan({ s }: { s: LearnerState }) {
  const study = s.study ?? emptyStudy();
  const [tab, setTab] = useState<Tab>("hoje");
  const [editing, setEditing] = useState(false);
  const lang = LANG_BY_CODE[s.lang];

  if (!study.config || editing) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-8 lg:py-10">
        <p className="eyebrow">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]}</p>
        <h1 className="h1 mt-2">{study.config ? "Ajustar o plano de estudos" : "Monte seu plano de estudos"}</h1>
        <p className="mt-2 text-muted">Leva 1 minuto. O plano se adapta ao seu nível e ao tempo que você tem de verdade, não ao que você gostaria de ter.</p>
        <Setup initial={study.config} onDone={() => setEditing(false)} />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]} · {PLAN_STYLE[study.config.style ?? "pillars"].label} · {study.config.minutes} min de foco por dia</p>
          <h1 className="h1 mt-2">Plano de estudos</h1>
          {study.config.goal && <p className="mt-1 text-muted">🎯 {study.config.goal}</p>}
        </div>
        <button className="btn-ghost text-sm" onClick={() => setEditing(true)}>Ajustar plano</button>
      </header>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {([["hoje", "📅 Hoje"], ["semana", "🗓️ Semana"], ["diario", "📓 Diário e revisão"], ["metodo", "🧭 O método"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`chip ${tab === id ? "chip-on" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "hoje" && <Today s={s} study={study} config={study.config} />}
        {tab === "semana" && (study.config.style === "challenge" ? <ChallengeWeek s={s} config={study.config} study={study} /> : <Week s={s} config={study.config} study={study} />)}
        {tab === "diario" && <Diary s={s} study={study} />}
        {tab === "metodo" && <Method />}
      </div>
    </main>
  );
}

/* ───────────── setup ───────────── */

function Setup({ initial, onDone }: { initial: PlanConfig | null; onDone: () => void }) {
  const [minutes, setMinutes] = useState<Minutes>(initial?.minutes ?? 30);
  // New plans suggest the natural week; plans that already exist keep what they had.
  const [style, setStyle] = useState<PlanStyle>(initial ? (initial.style ?? "pillars") : "natural");
  const [restDay, setRestDay] = useState<number | null>(initial?.restDay ?? null);
  const [goal, setGoal] = useState(initial?.goal ?? "");
  const [why, setWhy] = useState(initial?.why ?? "");
  const [chair, setChair] = useState(initial?.anchors.chair ?? "");
  const [busy, setBusy] = useState(initial?.anchors.busy ?? "");
  const [free, setFree] = useState(initial?.anchors.free ?? "");

  function save(e: React.FormEvent) {
    e.preventDefault();
    const plan: PlanConfig = { style, minutes, restDay, goal: goal.trim(), why: why.trim(), anchors: { chair: chair.trim(), busy: busy.trim(), free: free.trim() }, createdAt: initial?.createdAt ?? today() };
    // Adjusting a running challenge keeps the day count; choosing it again starts at day 1.
    if (style === "challenge") plan.challengeStart = (initial?.style === "challenge" && initial.challengeStart) || today();
    setPlanConfig(plan);
    onDone();
  }

  return (
    <form onSubmit={save} className="mt-6 space-y-6">
      <fieldset className="card">
        <legend className="font-semibold">1. Que plano combina com você?</legend>
        <p className="mt-1 text-sm text-muted">Dá para trocar quando quiser, sem perder o diário nem a sequência.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(Object.keys(PLAN_STYLE) as PlanStyle[]).map((k) => (
            <button type="button" key={k} onClick={() => setStyle(k)} aria-pressed={style === k} className={`tile flex flex-col text-left ${style === k ? "border-accent bg-soft" : ""}`}>
              <span className="block font-semibold">{PLAN_STYLE[k].icon} {PLAN_STYLE[k].label}</span>
              <span className="mt-1 block text-sm text-muted">{PLAN_STYLE[k].short}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="card">
        <legend className="font-semibold">2. Quanto tempo de foco total você tem por dia?</legend>
        <p className="mt-1 text-sm text-muted">Tempo sentado, concentrado, sem celular. Revisão e fala acontecem fora dele, nos “tempos mortos” do dia.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MINUTE_OPTIONS.map((m) => (
            <button type="button" key={m} onClick={() => setMinutes(m)} aria-pressed={minutes === m} className={`chip ${minutes === m ? "chip-on" : ""}`}>{m} min</button>
          ))}
        </div>
        {style === "challenge" && <p className="mt-2 text-sm">O desafio foi pensado para 30 minutos: três partes de 10. Outro tempo mantém as três partes, só muda a duração.</p>}
        <p className="mt-2 text-xs text-muted">Na dúvida, escolha menos. Um plano pequeno que você cumpre vence um plano grande que você abandona.</p>
      </fieldset>

      <fieldset className="card">
        <legend className="font-semibold">3. Quer um dia de descanso?</legend>
        <p className="mt-1 text-sm text-muted">No dia de descanso o plano vira o mínimo: 5 minutos de flashcards e uma frase em voz alta.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setRestDay(null)} aria-pressed={restDay === null} className={`chip ${restDay === null ? "chip-on" : ""}`}>Sem descanso</button>
          {WEEKDAYS.map((d, i) => (
            <button type="button" key={d} onClick={() => setRestDay(i)} aria-pressed={restDay === i} className={`chip ${restDay === i ? "chip-on" : ""}`}>{d}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="card space-y-3">
        <legend className="font-semibold">4. Sua meta e o seu motivo</legend>
        <label className="block text-sm">O que você quer conseguir fazer com o idioma?
          <input className="input mt-1" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Ex.: conduzir uma reunião em inglês até dezembro" maxLength={140} />
        </label>
        <label className="block text-sm">Por que isso importa para você?
          <input className="input mt-1" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Ex.: quero uma vaga internacional e mais segurança para falar" maxLength={140} />
        </label>
        <p className="text-xs text-muted">Uma meta concreta e um motivo pessoal ajudam a voltar nos dias de preguiça.</p>
      </fieldset>

      <fieldset className="card space-y-3">
        <legend className="font-semibold">5. Prenda o estudo a algo que você já faz</legend>
        <p className="text-sm text-muted">Planos do tipo “depois de X, eu faço Y” são muito mais cumpridos do que “vou estudar mais”.</p>
        <Anchor label="Depois de…, eu sento e estudo (foco total)" value={chair} set={setChair} placeholder="tomar o café da manhã" mode="chair" />
        <Anchor label="Enquanto…, eu falo sozinho em voz alta" value={busy} set={setBusy} placeholder="tomo banho" mode="busy" />
        <Anchor label="Quando…, eu reviso os flashcards" value={free} set={setFree} placeholder="estou no ônibus" mode="free" />
      </fieldset>

      <div className="flex gap-2">
        <button className="btn-primary">{initial ? "Salvar plano" : "Criar meu plano"}</button>
        {initial && <button type="button" className="btn-ghost" onClick={onDone}>Cancelar</button>}
      </div>
    </form>
  );
}

function Anchor({ label, value, set, placeholder, mode }: { label: string; value: string; set: (v: string) => void; placeholder: string; mode: Mode }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span> <span className="text-xs text-muted">({MODE[mode].label})</span>
      <input className="input mt-1" value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} maxLength={80} />
    </label>
  );
}

/* ───────────── today ───────────── */

function Today({ s, study, config }: { s: LearnerState; study: StudyState; config: PlanConfig }) {
  const [now] = useState(() => new Date());
  const [hardDay, setHardDay] = useState(false);
  const date = ymd(now);
  const full = dayPlan(config, s.level, now);
  const blocks = hardDay ? minimumDay() : full;
  const done = study.done[date] ?? [];
  const c = consistency(study, now);
  const left = blocks.filter((b) => !done.includes(b.id));
  const rest = config.restDay === now.getDay();

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <section aria-labelledby="hoje">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="hoje" className="font-semibold">{WEEKDAYS[now.getDay()]}, {now.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })} {rest && "· dia de descanso"}</h2>
          <button className={`chip ${hardDay ? "chip-on" : ""}`} onClick={() => setHardDay(!hardDay)} aria-pressed={hardDay}>😮‍💨 Dia corrido: só o mínimo</button>
        </div>
        {c.missedYesterday && (
          <p className="mt-3 rounded-xl border border-amber-400/60 bg-amber-400/10 p-3 text-sm">Ontem ficou sem estudo, e tudo bem. A regra é nunca falhar dois dias seguidos: faça pelo menos o mínimo hoje.</p>
        )}
        {config.style === "challenge" && <ChallengeProgress config={config} date={date} />}
        <BlockList blocks={blocks} done={done} date={date} />
        <p className="mt-3 text-sm text-muted">
          {left.length === 0 ? "Tudo feito hoje. Anote no diário como foi." : `Faltam ${left.length} ${left.length === 1 ? "bloco" : "blocos"} · ${totalMinutes(left)} min.`}
          {" "}Marque cada bloco quando terminar: isso alimenta sua sequência e o diário.
        </p>
      </section>

      <aside className="space-y-6">
        <section className="card" aria-labelledby="constancia">
          <h2 id="constancia" className="font-semibold">Constância</h2>
          <div className="mt-3 flex gap-6">
            <div><p className="text-2xl font-black">🔥 {c.run}</p><p className="text-xs text-muted">dias seguidos</p></div>
            <div><p className="text-2xl font-black">{c.rate}%</p><p className="text-xs text-muted">dos dias planejados (28 dias)</p></div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Últimos 28 dias">
            {c.days.map((d) => (
              <span key={d.date} title={`${d.date}${d.done ? " · estudou" : d.rest ? " · descanso" : ""}`}
                className={`aspect-square rounded-md ${d.done ? "bg-accent" : d.rest ? "bg-line/60" : "border border-line"}`} />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Constância vale mais que intensidade: 30 minutos todo dia rendem mais que 3 horas no sábado.</p>
        </section>

        {(config.anchors.chair || config.anchors.busy || config.anchors.free) && (
          <section className="card">
            <h2 className="font-semibold">Seus gatilhos</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {config.anchors.chair && <li>🪑 Depois de <b>{config.anchors.chair}</b>, estudo com foco.</li>}
              {config.anchors.busy && <li>🧽 Enquanto <b>{config.anchors.busy}</b>, falo sozinho.</li>}
              {config.anchors.free && <li>📱 Quando <b>{config.anchors.free}</b>, reviso flashcards.</li>}
            </ul>
          </section>
        )}
        {config.why && (
          <section className="brand-grad rounded-2xl p-5 text-white">
            <p className="text-xs font-semibold tracking-widest uppercase opacity-80">Lembre por quê</p>
            <p className="mt-1 font-semibold">{config.why}</p>
          </section>
        )}
      </aside>
    </div>
  );
}

function BlockList({ blocks, done, date, compact = false }: { blocks: Block[]; done: string[]; date: string; compact?: boolean }) {
  const groups: Mode[] = ["chair", "free", "busy"];
  return (
    <div className="mt-3 space-y-4">
      {groups.map((m) => {
        const list = blocks.filter((b) => b.mode === m);
        if (!list.length) return null;
        return (
          <div key={m}>
            {!compact && <p className="eyebrow">{MODE[m].label} · <span className="normal-case tracking-normal">{MODE[m].hint}</span></p>}
            <ul className="mt-2 grid gap-2">
              {list.map((b) => {
                const on = done.includes(b.id);
                return (
                  <li key={b.id} className={`card flex gap-3 p-4 ${on ? "border-good/60" : ""}`}>
                    <button onClick={() => toggleStudyBlock(date, b.id)} aria-pressed={on} aria-label={on ? `Desmarcar ${b.title}` : `Marcar ${b.title} como feito`}
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs ${on ? "border-good bg-good text-bg" : "border-line"}`}>{on ? "✓" : ""}</button>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{PILLAR[b.pillar].icon} {b.title} <span className="font-normal text-muted">· {b.minutes} min</span></p>
                      {!compact && <p className="mt-1 text-sm text-muted">{b.what}</p>}
                    </div>
                    <Link href={b.href} className="shrink-0 self-center text-sm font-medium text-accent">Abrir →</Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────── 90-day challenge ───────────── */

function ChallengeProgress({ config, date }: { config: PlanConfig; date: string }) {
  const day = challengeDay(config.challengeStart ?? config.createdAt, date);
  const m = CHALLENGE_MONTHS[monthOf(day) - 1];
  const over = day > CHALLENGE_DAYS;
  return (
    <div className="card mt-3 p-4">
      <p className="font-semibold">{over ? "🏁 Você chegou ao fim dos 90 dias" : `${m.icon} Dia ${day} de ${CHALLENGE_DAYS} · ${m.title}`}</p>
      <div className="bar mt-2" role="progressbar" aria-label="Progresso do desafio" aria-valuemin={0} aria-valuemax={CHALLENGE_DAYS} aria-valuenow={Math.min(day, CHALLENGE_DAYS)}>
        <span style={{ width: `${(Math.min(day, CHALLENGE_DAYS) / CHALLENGE_DAYS) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">{over ? "A rotina do mês 3 continua valendo. Para recomeçar ou trocar de mês, abra a aba Semana." : m.goal}</p>
    </div>
  );
}

function ChallengeWeek({ s, config, study }: { s: LearnerState; config: PlanConfig; study: StudyState }) {
  const [now] = useState(() => new Date());
  const todayKey = ymd(now);
  const day = challengeDay(config.challengeStart ?? config.createdAt, todayKey);
  const current = monthOf(day);
  const over = day > CHALLENGE_DAYS;
  const [month, setMonth] = useState<Month>(current);
  const m = CHALLENGE_MONTHS[month - 1];
  const preview = month !== current;
  // Another month shows how its week looks, as if it started this Monday.
  const days = weekPlan(preview ? { ...config, challengeStart: startForMonth(month, ymd(mondayOf(now))) } : config, s.level, now);
  const full = days.filter((d) => d.blocks.every((b) => study.done[d.date]?.includes(b.id))).length;

  function goTo(target: Month) {
    setPlanConfig({ ...config, challengeStart: startForMonth(target, todayKey) });
    setMonth(target);
  }

  return (
    <>
      <p className="max-w-3xl text-sm text-muted">{PLAN_STYLE.challenge.week}</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Mês do desafio">
        {CHALLENGE_MONTHS.map((x) => (
          <button key={x.month} className={`chip ${x.month === month ? "chip-on" : ""}`} aria-pressed={x.month === month} onClick={() => setMonth(x.month)}>
            {x.icon} Mês {x.month}{x.month === current && " · atual"}
          </button>
        ))}
      </div>
      <section className="card mt-4" aria-labelledby="mes">
        <p className="text-xs text-muted">{m.days}</p>
        <h2 id="mes" className="mt-1 font-semibold">Mês {m.month}: {m.title}</h2>
        <p className="mt-1 text-sm">{m.focus}</p>
        <p className="mt-2 text-sm text-muted">🎯 {m.goal}</p>
        {preview && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button className="btn-ghost text-sm" onClick={() => goTo(month)}>Ir para o mês {month} hoje</button>
            <span className="text-sm text-muted">Os dias já marcados continuam guardados.</span>
          </div>
        )}
        {over && !preview && <button className="btn-ghost mt-3 text-sm" onClick={() => goTo(1)}>Recomeçar o desafio hoje</button>}
      </section>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">{preview ? "Como é a semana neste mês" : "✅ Checklist da semana"}</h2>
        {!preview && <p className="text-sm text-muted" aria-live="polite">{full} de 7 dias concluídos</p>}
      </div>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {days.map((d) => {
          const done = preview ? [] : (study.done[d.date] ?? []);
          const all = d.blocks.every((b) => done.includes(b.id));
          const isToday = !preview && d.date === todayKey;
          const name = WEEKDAYS[d.weekday];
          return (
            <li key={d.date} className={`card flex gap-3 p-4 ${all ? "border-good/60" : isToday ? "border-accent" : ""}`}>
              {!preview && (
                <button onClick={() => setStudyDay(d.date, d.blocks.map((b) => b.id), !all)} disabled={d.date > todayKey} aria-pressed={all} aria-label={all ? `Desmarcar ${name}` : `Marcar ${name} como concluído`}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm disabled:opacity-40 ${all ? "border-good bg-good text-bg" : "border-line"}`}>{all ? "✓" : ""}</button>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="flex items-baseline justify-between gap-2 font-semibold"><span className="first-letter:uppercase">{name}{isToday && " · hoje"}</span><span className="shrink-0 text-xs font-normal text-muted">{totalMinutes(d.blocks)} min</span></h3>
                <ul className="mt-1 space-y-1 text-sm">
                  {d.blocks.map((b) => (
                    <li key={b.id} className={done.includes(b.id) ? "text-muted line-through" : ""}>{PILLAR[b.pillar].icon} {b.title}</li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ───────────── week ───────────── */

function Week({ s, config, study }: { s: LearnerState; config: PlanConfig; study: StudyState }) {
  const [now] = useState(() => new Date());
  const days = useMemo(() => weekPlan(config, s.level, now), [config, s.level, now]);
  const todayKey = ymd(now);
  const style = config.style ?? "pillars";
  return (
    <>
      <p className="max-w-3xl text-sm text-muted">
        {style !== "pillars" ? PLAN_STYLE[style].week : <>Todo dia tem vocabulário novo (o pilar que limita todos os outros), revisão nos tempos livres e fala em voz alta. O foco do dia gira entre gramática, pronúncia{["B1", "B2", "C1", "C2"].includes(s.level) ? ", escuta e leitura" : ""} e um dia livre com conteúdo de que você gosta.</>}
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {days.map((d) => {
          const done = study.done[d.date] ?? [];
          const isToday = d.date === todayKey;
          return (
            <section key={d.date} className={`card p-4 ${isToday ? "border-accent" : ""}`} aria-label={WEEKDAYS[d.weekday]}>
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold capitalize">{WEEKDAYS[d.weekday]}{isToday && " · hoje"}</h3>
                <span className="text-xs text-muted">{done.length}/{d.blocks.length} · {totalMinutes(d.blocks)} min</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                {d.blocks.map((b) => (
                  <li key={b.id} className={done.includes(b.id) ? "text-muted line-through" : ""}>
                    {PILLAR[b.pillar].icon} {b.title} <span className="text-xs text-muted">{b.minutes}′</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {style !== "pillars" && (
        <section className="mt-8" aria-labelledby="fases">
          <h2 id="fases" className="font-semibold">O caminho pela frente</h2>
          <p className="mt-1 text-sm text-muted">A semana muda sozinha quando o seu nível sobe.</p>
          <ol className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {PHASES.map((p, i) => {
              const here = p.levels.includes(s.level);
              return (
                <li key={p.title} className={`card p-4 ${here ? "border-accent" : ""}`} aria-current={here ? "step" : undefined}>
                  <p className="text-xs text-muted">{p.levels.map((l) => CEFR_LABEL[l]).join(" e ")}{here && " · você está aqui"}</p>
                  <h3 className="mt-1 font-semibold">{i + 1}. {p.title}</h3>
                  <p className="mt-1 text-sm">{p.focus}</p>
                  <p className="mt-2 text-sm text-muted">{p.next}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </>
  );
}

/* ───────────── diary and weekly review ───────────── */

function Diary({ s, study }: { s: LearnerState; study: StudyState }) {
  const [now] = useState(() => new Date());
  const date = ymd(now);
  const recs = useRecordings();
  const existing = study.diary.find((e) => e.date === date);
  const planMinutes = study.config ? totalMinutes(dayPlan(study.config, s.level, now).filter((b) => (study.done[date] ?? []).includes(b.id))) : 0;
  const cardsToday = s.cards.filter((c) => c.origin !== "SEED" && c.createdAt && ymd(new Date(c.createdAt)) === date).length;
  const [minutes, setMinutes] = useState(existing?.minutes ?? planMinutes);
  const [newWords, setNewWords] = useState(existing?.newWords ?? cardsToday);
  const [note, setNote] = useState(existing?.note ?? "");
  const [energy, setEnergy] = useState<DiaryEntry["energy"]>(existing?.energy ?? 2);
  const [saved, setSaved] = useState(false);

  const monday = mondayOf(now);
  const week = weekSummary(study, monday);
  const weekKey = ymd(monday);
  const prevReview = study.reviews.find((r) => r.week === weekKey);
  const [worked, setWorked] = useState(prevReview?.worked ?? "");
  const [change, setChange] = useState(prevReview?.change ?? "");
  const recsWeek = (recs ?? []).filter((r) => r.lang === s.lang && r.at >= monday.getTime()).length;
  const reviewsWeek = s.reviewLog.filter((r) => r.at >= monday.getTime());
  const accuracy = reviewsWeek.length ? Math.round((reviewsWeek.filter((r) => r.grade > 0).length / reviewsWeek.length) * 100) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card" aria-labelledby="diario">
        <h2 id="diario" className="font-semibold">Diário de hoje</h2>
        <p className="mt-1 text-sm text-muted">Anote números, não só impressões. É com eles que você ajusta o plano na revisão da semana.</p>
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); saveDiary({ date, minutes, newWords, note: note.trim(), energy }); setSaved(true); }}>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Minutos estudados<input type="number" min={0} max={600} className="input mt-1" value={minutes} onChange={(e) => { setMinutes(Number(e.target.value)); setSaved(false); }} /></label>
            <label className="text-sm">Palavras novas<input type="number" min={0} max={200} className="input mt-1" value={newWords} onChange={(e) => { setNewWords(Number(e.target.value)); setSaved(false); }} /></label>
          </div>
          <label className="block text-sm">O que aprendi, onde travei
            <textarea className="input mt-1 min-h-24" value={note} onChange={(e) => { setNote(e.target.value); setSaved(false); }} maxLength={600} placeholder="Ex.: entendi o present perfect; travei no TH de 'three'." />
          </label>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Como foi o dia?</span>
            {([[1, "😣 difícil"], [2, "🙂 ok"], [3, "🤩 ótimo"]] as const).map(([v, l]) => (
              <button type="button" key={v} className={`chip ${energy === v ? "chip-on" : ""}`} onClick={() => { setEnergy(v); setSaved(false); }} aria-pressed={energy === v}>{l}</button>
            ))}
          </div>
          <button className="btn-primary">{saved ? "✓ Salvo" : "Salvar no diário"}</button>
        </form>
      </section>

      <section className="card" aria-labelledby="revisao">
        <h2 id="revisao" className="font-semibold">Revisão da semana</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat n={`${week.daysStudied}/7`} label="dias com estudo" />
          <Stat n={String(week.minutes)} label="minutos no diário" />
          <Stat n={String(week.newWords)} label="palavras novas" />
          <Stat n={String(reviewsWeek.length)} label="cartões revisados" />
          <Stat n={accuracy == null ? "–" : `${accuracy}%`} label="acerto nos cartões" />
          <Stat n={String(recsWeek)} label="gravações de fala" />
        </div>
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); saveWeeklyReview(weekKey, worked.trim(), change.trim()); }}>
          <label className="block text-sm">O que funcionou e vou manter?
            <textarea className="input mt-1 min-h-16" value={worked} onChange={(e) => setWorked(e.target.value)} maxLength={400} />
          </label>
          <label className="block text-sm">O que vou mudar na próxima semana?
            <textarea className="input mt-1 min-h-16" value={change} onChange={(e) => setChange(e.target.value)} maxLength={400} />
          </label>
          <button className="btn-ghost">Salvar revisão</button>
        </form>
        {accuracy != null && accuracy < 80 && <p className="mt-3 text-sm text-muted">💡 Acerto abaixo de 80%: crie menos cartões novos por dia até a revisão ficar confortável.</p>}
      </section>

      <section className="lg:col-span-2">
        <h2 className="font-semibold">Dias anteriores</h2>
        {study.diary.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nenhuma anotação ainda.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-surface">
            {study.diary.slice(0, 30).map((e) => (
              <li key={e.date} className="flex flex-wrap gap-x-4 gap-y-1 p-3 text-sm">
                <time className="w-24 shrink-0 font-semibold">{new Date(e.date + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</time>
                <span>{["", "😣", "🙂", "🤩"][e.energy]} {e.minutes} min · {e.newWords} palavras</span>
                {e.note && <span className="w-full text-muted sm:w-auto sm:flex-1">{e.note}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return <div className="rounded-xl bg-bg p-3"><p className="text-xl font-black">{n}</p><p className="text-xs text-muted">{label}</p></div>;
}

/* ───────────── method ───────────── */

function Method() {
  return (
    <div className="max-w-4xl">
      <p className="text-muted">
        Um curso ensina <i>o que</i> estudar. Este guia é sobre <i>como</i> estudar, com base nas aulas gratuitas das professoras Juliana de Camargo e Sendi (ABC Fluent) no YouTube e em pesquisas sobre aprendizagem de idiomas.
      </p>

      <h2 className="mt-8 text-xl font-bold">O que a pesquisa mostra que funciona</h2>
      <p className="mt-1 text-sm text-muted">Cada método tem a força da evidência, onde ele está no app e o estudo original (em inglês).</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {EVIDENCE.map((m) => (
          <section key={m.title} className="card flex flex-col">
            <p className={`text-xs font-semibold ${m.strength === "strong" ? "text-good" : "text-muted"}`}>{STRENGTH[m.strength]}</p>
            <h3 className="mt-1 font-semibold">{m.icon} {m.title}</h3>
            <p className="mt-2 flex-1 text-sm text-muted">{m.body}</p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link href={m.href} className="font-medium text-accent">{m.cta} →</Link>
              <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="text-muted underline">{m.source.label} ↗</a>
            </p>
          </section>
        ))}
      </div>
      <p className="mt-4 rounded-2xl border border-line p-4 text-sm"><b>O que rende pouco:</b> {LOW_VALUE}</p>

      <h2 className="mt-8 text-xl font-bold">Aprendizagem natural</h2>
      <p className="mt-1 text-sm text-muted">Ideias das aulas abertas do canal ABC Fluent, usadas no plano “Aprendizagem natural” e no treino “Criar e falar”.</p>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {NATURAL.map((n) => <li key={n.title} className="card p-4 text-sm"><b>{n.title}</b><span className="mt-1 block text-muted">{n.body}</span></li>)}
      </ul>

      <h2 className="mt-8 text-xl font-bold">Como organizar o estudo</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {METHOD.map((m) => (
          <section key={m.title} className="card">
            <h2 className="font-semibold">{m.icon} {m.title}</h2>
            <p className="mt-2 text-sm text-muted">{m.body}</p>
            {m.do.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {m.do.map((d) => <li key={d}>{d}</li>)}
              </ul>
            )}
            {m.href && <Link href={m.href} className="mt-3 inline-block text-sm font-medium text-accent">{m.cta} →</Link>}
          </section>
        ))}
      </div>
      <section className="mt-6 rounded-2xl border border-line p-5 text-sm">
        <h2 className="font-semibold">Fontes e créditos</h2>
        <p className="mt-1 text-muted">As ideias de organização (4 pilares, os três tempos do dia, diário de estudo) e o desafio de 90 dias vêm das aulas abertas da Juliana de Camargo. O Fluently não tem relação com ela nem com o curso dela, o Método CAIZ; para ir mais fundo, vá direto à fonte. As ideias de aprendizagem natural vêm dos vídeos gratuitos do canal ABC Fluent, da professora Sendi, com quem o Fluently também não tem relação. Nenhuma aula foi copiada: o canal ensina inglês, e vale assistir junto.</p>
        <ul className="mt-3 space-y-1">
          {SOURCES.map((x) => (
            <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer" className="text-accent">{x.label} ↗</a></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
