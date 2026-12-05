"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Quiz } from "@/components/learn/Quiz";
import { DialoguePlayer } from "@/components/learn/DialoguePlayer";
import { SpeakItem } from "@/components/learn/SpeakItem";
import { WritingBox } from "@/components/learn/WritingBox";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE, THEMES, pack, pickQuestions, units, type ThemeId } from "@/lib/content";
import { addCards, completeLesson, recordSkill, type LearnerState } from "@/lib/learn/store";
import { speak } from "@/lib/learn/speech";

const STEPS = ["Vocabulário", "Cena", "Exercícios", "Fala", "Escrita"] as const;

export default function Lesson({ theme }: { theme: ThemeId }) {
  return <RequireStart>{(s) => <View s={s} theme={theme} key={`${s.lang}-${theme}`} />}</RequireStart>;
}

function View({ s, theme }: { s: LearnerState; theme: ThemeId }) {
  const t = THEMES.find((x) => x.id === theme)!;
  const lang = LANG_BY_CODE[s.lang];
  const unit = units(s.lang).find((u) => u.theme === theme);
  const scene = pack(s.lang).dialogues.find((d) => d.theme === theme);
  const [step, setStep] = useState(0);
  const [quizPct, setQuizPct] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [seed] = useState(() => `${theme}-${Date.now()}`);
  const questions = useMemo(() => pickQuestions(s.lang, { theme, count: 8, seed, level: "C2" }), [s.lang, theme, seed]);

  if (!unit) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="font-semibold">Esta unidade ainda não existe em {lang.name.toLowerCase()}.</p>
        <Link href="/curso" className="btn-primary mt-4">Ver unidades</Link>
      </main>
    );
  }

  const speakItems = unit.phrases.filter((p) => p.ex).slice(0, 3);
  const writingChunk = unit.phrases[Math.min(1, unit.phrases.length - 1)];

  function finish() {
    addCards(unit!.phrases.map((p) => ({ front_text: p.t, back_text: p.pt, example_sentence: p.ex, ipa_phonetic: p.rom })), "LESSON");
    completeLesson(`${s.lang}-${theme}`, quizPct ?? 0);
    setFinished(true);
  }

  if (finished) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-6xl">🎉</p>
        <h1 className="h1 mt-4">Lição concluída!</h1>
        <p className="mt-2 text-muted">+30 XP · {unit.phrases.length} expressões entraram no seu baralho de revisão.</p>
        {quizPct !== null && <p className="mt-1 text-muted">Exercícios: {quizPct}% de acerto.</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/flashcards" className="btn-primary">Revisar flashcards</Link>
          <Link href="/curso" className="btn-ghost">Próxima unidade</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 lg:py-10">
      <Link href="/curso" className="text-sm text-muted">← Curso</Link>
      <p className="eyebrow mt-4">{lang.flag} {lang.name} · {CEFR_LABEL[unit.level]}</p>
      <h1 className="h1 mt-1">{t.icon} {t.label}</h1>

      <ol className="mt-6 grid grid-cols-5 gap-1.5" aria-label="Etapas da lição">
        {STEPS.map((name, k) => (
          <li key={name}>
            <button onClick={() => setStep(k)} className={`w-full rounded-lg px-1 py-2 text-[11px] font-semibold sm:text-xs ${k === step ? "bg-accent text-accent-ink" : k < step ? "bg-soft text-accent" : "border border-line text-muted"}`} aria-current={k === step ? "step" : undefined}>
              {k + 1}. {name}
            </button>
          </li>
        ))}
      </ol>

      <section className="card mt-6">
        {step === 0 && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Ouça e repita cada expressão</h2>
              <button className="btn-ghost py-1.5 text-sm" onClick={async () => { for (const p of unit.phrases) await speak(p.t, { rate: 0.85 }); }}>▶ Ouvir todas</button>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {unit.phrases.map((p) => (
                <li key={p.t} className="flex items-start gap-3 py-3">
                  <button onClick={() => speak(p.t, { rate: 0.85 })} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-soft text-accent" aria-label={`Ouvir ${p.t}`}>▶</button>
                  <div className="min-w-0">
                    <p lang={s.lang} className="font-semibold">{p.t}</p>
                    {p.rom && <p className="text-xs text-muted">{p.rom}</p>}
                    <p className="text-sm text-accent">{p.pt}</p>
                    {p.ex && (
                      <button className="mt-1 text-left text-sm text-muted" onClick={() => speak(p.ex!, { rate: 0.85 })}>
                        <span lang={s.lang}>“{p.ex}”</span>{p.exPt && <span className="block text-xs">{p.exPt}</span>}
                      </button>
                    )}
                  </div>
                  <span className="ml-auto shrink-0 text-xs text-muted">{CEFR_LABEL[p.level]}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 1 && (
          scene ? <DialoguePlayer d={scene} lang={s.lang} /> : (
            <div className="py-6 text-center">
              <p className="font-medium">Esta unidade não tem cena gravada ainda.</p>
              <p className="mt-1 text-sm text-muted">Pratique o mesmo tema conversando com o tutor de IA.</p>
              <Link href="/conversar" className="btn-ghost mt-4">Abrir o tutor</Link>
            </div>
          )
        )}

        {step === 2 && (
          quizPct === null ? (
            <Quiz questions={questions} lang={s.lang} title="Exercício" onDone={(r) => {
              setQuizPct(r.pct);
              for (const [k, v] of Object.entries(r.bySkill)) {
                if (k === "listening") recordSkill("listening", Math.round((v.correct / v.total) * 100), 0);
                if (k === "writing") recordSkill("writing", Math.round((v.correct / v.total) * 100), 0);
                if (k === "reading") recordSkill("reading", Math.round((v.correct / v.total) * 100), 0);
              }
            }} />
          ) : (
            <div className="py-6 text-center">
              <p className="text-4xl font-black">{quizPct}%</p>
              <p className="mt-1 text-muted">de acerto nos exercícios</p>
              <button className="btn-ghost mt-4" onClick={() => setQuizPct(null)}>Refazer</button>
            </div>
          )
        )}

        {step === 3 && (
          <>
            <h2 className="font-semibold">Fale em voz alta</h2>
            <p className="mt-1 text-sm text-muted">Ouça, grave e veja quanto do que você disse o reconhecimento entendeu.</p>
            <div className="mt-4 space-y-3">
              {speakItems.map((p) => <SpeakItem key={p.t} text={p.ex!} translation={p.exPt} lang={s.lang} />)}
            </div>
          </>
        )}

        {step === 4 && (
          <WritingBox
            lang={s.lang}
            level={s.level}
            prompt={`Escreva uma frase sua usando “${writingChunk.t}” (${writingChunk.pt}).`}
            mustUse={writingChunk.t.replace(/…/g, "").trim()}
          />
        )}
      </section>

      <div className="mt-6 flex justify-between">
        <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>← Voltar</button>
        {step < STEPS.length - 1 ? (
          <button className="btn-primary" onClick={() => setStep(step + 1)}>Próxima etapa →</button>
        ) : (
          <button className="btn-primary" onClick={finish}>Concluir lição ✓</button>
        )}
      </div>
    </main>
  );
}
