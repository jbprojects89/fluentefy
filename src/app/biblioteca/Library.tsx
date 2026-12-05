"use client";

import { useMemo, useState } from "react";
import { usePrefs, addCards } from "@/lib/learn/store";
import { Quiz, type QuizResult } from "@/components/learn/Quiz";
import { CEFR, CEFR_LABEL, type Cefr } from "@/lib/curriculum";
import { LANG_BY_CODE, SKILL_LABEL, THEMES, bankStats, pack, questionBank, shuffle, type Skill } from "@/lib/content";
import { KIND_LABEL, RESOURCES, type ResourceKind } from "@/lib/content/resources";
import { speak } from "@/lib/learn/speech";

type Tab = "recursos" | "questoes" | "frases";

export default function Library() {
  const prefs = usePrefs();
  const [tab, setTab] = useState<Tab>("recursos");
  if (!prefs) return <main className="flex-1" aria-busy="true" />;
  const lang = LANG_BY_CODE[prefs.lang];
  const stats = bankStats();
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name}</p>
      <h1 className="h1 mt-2">Biblioteca</h1>
      <p className="mt-2 max-w-2xl text-muted">
        O melhor conteúdo gratuito da internet, selecionado por habilidade e nível, mais o banco do Fluently: {stats.questions.toLocaleString("pt-BR")} questões e {stats.phrases} expressões em {stats.languages} idiomas.
      </p>
      <div className="mt-6 flex gap-2" role="tablist">
        {([["recursos", "🌐 Conteúdos da internet"], ["questoes", "❓ Banco de questões"], ["frases", "💬 Frases"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`chip ${tab === id ? "chip-on" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "recursos" && <Resources code={prefs.lang} />}
        {tab === "questoes" && <Bank code={prefs.lang} />}
        {tab === "frases" && <Phrases code={prefs.lang} />}
      </div>
    </main>
  );
}

function Resources({ code }: { code: keyof typeof RESOURCES }) {
  const list = [...RESOURCES[code], ...RESOURCES.all];
  const [kind, setKind] = useState<ResourceKind | "todos">("todos");
  const kinds = Array.from(new Set(list.map((r) => r.kind)));
  const shown = list.filter((r) => kind === "todos" || r.kind === kind);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button className={`chip ${kind === "todos" ? "chip-on" : ""}`} onClick={() => setKind("todos")}>Todos ({list.length})</button>
        {kinds.map((k) => <button key={k} className={`chip ${kind === k ? "chip-on" : ""}`} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="tile flex h-full flex-col">
              <span className="text-xs text-muted">{KIND_LABEL[r.kind]} · {r.level}{r.free ? " · grátis" : ""}</span>
              <span className="mt-1 font-semibold">{r.name} ↗</span>
              <span className="mt-1 text-sm text-muted">{r.why}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">Links para os sites oficiais. O Fluently não hospeda nem copia esse conteúdo.</p>
    </>
  );
}

function Bank({ code }: { code: keyof typeof RESOURCES & string }) {
  const all = questionBank(code as never);
  const [skill, setSkill] = useState<Skill | "todas">("todas");
  const [level, setLevel] = useState<Cefr | "todos">("todos");
  const [run, setRun] = useState(0);
  const [res, setRes] = useState<QuizResult | null>(null);
  const filtered = all.filter((q) => (skill === "todas" || q.skill === skill) && (level === "todos" || q.level === level));
  const set = useMemo(() => shuffle(filtered, `bank-${run}`).slice(0, 10), [run]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = (Object.keys(SKILL_LABEL) as Skill[]).map((k) => [k, all.filter((q) => q.skill === k).length] as const);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {counts.map(([k, n]) => (
          <div key={k} className="card p-4"><p className="text-2xl font-black">{n}</p><p className="text-xs text-muted">{SKILL_LABEL[k]}</p></div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <select className="rounded-xl border border-line bg-surface px-3 py-2 text-sm" value={skill} onChange={(e) => setSkill(e.target.value as Skill)} aria-label="Habilidade">
          <option value="todas">Todas as habilidades</option>
          {(Object.keys(SKILL_LABEL) as Skill[]).map((k) => <option key={k} value={k}>{SKILL_LABEL[k]}</option>)}
        </select>
        <select className="rounded-xl border border-line bg-surface px-3 py-2 text-sm" value={level} onChange={(e) => setLevel(e.target.value as Cefr)} aria-label="Nível">
          <option value="todos">Todos os níveis</option>
          {CEFR.map((c) => <option key={c} value={c}>{CEFR_LABEL[c]}</option>)}
        </select>
        <button className="btn-primary py-2" disabled={!filtered.length} onClick={() => { setRes(null); setRun(run + 1); }}>Praticar 10 questões ({filtered.length} disponíveis)</button>
      </div>
      {run > 0 && (
        <div className="card mt-4 max-w-2xl">
          {res ? (
            <div className="text-center"><p className="text-4xl font-black">{res.pct}%</p><button className="btn-ghost mt-3" onClick={() => { setRes(null); setRun(run + 1); }}>Outras 10</button></div>
          ) : (
            <Quiz key={run} questions={set} lang={code} onDone={setRes} />
          )}
        </div>
      )}
    </>
  );
}

function Phrases({ code }: { code: string }) {
  const p = pack(code as never);
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState<string>("todos");
  const [added, setAdded] = useState<string[]>([]);
  const list = p.phrases.filter((x) => (theme === "todos" || x.theme === theme) && (!q || (x.t + x.pt + (x.rom ?? "")).toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Buscar frase ou tradução" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <select className="rounded-xl border border-line bg-surface px-3 py-2 text-sm" value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Tema">
          <option value="todos">Todos os temas</option>
          {THEMES.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
        </select>
      </div>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
        {list.map((x) => (
          <li key={x.t} className="flex items-center gap-3 p-3">
            <button className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-soft text-accent" onClick={() => speak(x.ex ?? x.t, { rate: 0.85 })} aria-label="Ouvir">▶</button>
            <div className="min-w-0 flex-1">
              <p lang={code} className="font-medium">{x.t} {x.rom && <span className="text-xs text-muted">· {x.rom}</span>}</p>
              <p className="text-sm text-muted">{x.pt}</p>
            </div>
            <span className="hidden text-xs text-muted sm:block">{CEFR_LABEL[x.level]}</span>
            <button disabled={added.includes(x.t)} className="btn-ghost py-1.5 text-xs" onClick={() => { addCards([{ front_text: x.t, back_text: x.pt, example_sentence: x.ex, ipa_phonetic: x.rom }], "MANUAL"); setAdded([...added, x.t]); }}>
              {added.includes(x.t) ? "✓" : "+ baralho"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
