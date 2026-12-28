"use client";

import { useState } from "react";
import type { Cefr } from "@/lib/curriculum";
import type { TutorReply } from "@/lib/ai/contracts";
import { normalize } from "@/lib/content";
import { RULE_LABEL } from "@/lib/learn/mistakes";
import { recordCorrections, recordInteraction, recordSkill, useTutor } from "@/lib/learn/store";
import { tutorFor } from "@/lib/tutors";
import type { LangCode } from "@/lib/content";
import { TutorBubble, tutorSay } from "@/components/tutor/Tutor";

/** Writing practice: the AI tutor corrects (error, reason, natural version). Falls back to a simple check offline. */
export function WritingBox({ lang, level, prompt, mustUse, minWords = 3 }: { lang: string; level: Cefr; prompt: string; mustUse?: string; minWords?: number }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<TutorReply | null>(null);
  const [offline, setOffline] = useState<string | null>(null);
  const chosen = useTutor();
  const tutor = chosen.lang === lang ? chosen : tutorFor(lang as LangCode);

  async function submit() {
    setBusy(true);
    setAi(null);
    setOffline(null);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, lang, tutor: tutor.id, mode: "writing", scenario: `Writing task: ${prompt}${mustUse ? ` The text must use: "${mustUse}".` : ""}`, message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "erro");
      const r = data as TutorReply;
      setAi(r);
      tutorSay(tutor, r.correction_feedback.errors.length ? (r.correction_feedback.native_phrasing || tutor.lines.almost) : tutor.lines.right[0]);
      recordSkill("writing", r.correction_feedback.accuracy_score, 10);
      recordCorrections(r.correction_feedback.errors.map((e) => ({ ...e, topic: RULE_LABEL[e.rule_tag], explain: e.explanation_pt })));
      recordInteraction({ newVocab: r.new_vocab_items, origin: "MANUAL" });
    } catch (e) {
      const used = mustUse ? normalize(text).includes(normalize(mustUse)) : true;
      const words = text.trim().split(/\s+/).length;
      const score = (used ? 60 : 30) + Math.min(30, words * 3);
      recordSkill("writing", score, 6);
      setOffline(`${(e as Error).message}\n\nChecagem básica: ${used ? "✓ usou a expressão pedida" : "✗ não encontrei a expressão pedida"} · ${words} palavras.`);
    } finally {
      setBusy(false);
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div>
      <h2 className="font-semibold">Escrita</h2>
      <p className="mt-1 text-sm text-muted">{prompt}</p>
      <textarea lang={lang} className="input mt-3 min-h-32" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva aqui…" aria-label="Seu texto" />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-muted">{words} palavras</span>
        <button className="btn-primary" onClick={submit} disabled={busy || words < (lang === "ja" || lang === "zh" ? 1 : minWords)}>{busy ? "Corrigindo…" : "Corrigir com a IA"}</button>
      </div>
      {ai && (
        <TutorBubble
          className="mt-4"
          tutor={tutor}
          mood={ai.correction_feedback.errors.length ? "concerned" : "cheer"}
          tone={ai.correction_feedback.errors.length ? "bad" : "good"}
          title={`Correção de ${tutor.name} · nota ${ai.correction_feedback.accuracy_score}% · nível ${ai.correction_feedback.cefr_demonstrated.replace("_", "-")}`}
        >
          <div className="space-y-2">
            {ai.correction_feedback.errors.length === 0 && <p className="text-good">Sem erros. Muito bem!</p>}
            {ai.correction_feedback.errors.map((e, i) => (
              <p key={i}><s className="text-bad">{e.original}</s> → <b className="text-good" lang={lang}>{e.correction}</b> <button className="text-xs text-accent" onClick={() => tutorSay(tutor, e.correction)} aria-label="Ouvir a correção">🔊</button><br /><span className="text-muted">{e.explanation_pt}</span></p>
            ))}
            {ai.correction_feedback.native_phrasing && <p>Versão natural: <i lang={lang}>{ai.correction_feedback.native_phrasing}</i> <button className="text-xs text-accent" onClick={() => tutorSay(tutor, ai.correction_feedback.native_phrasing)} aria-label="Ouvir a versão natural">🔊</button></p>}
            <p lang={lang} className="border-t border-line pt-2 text-muted">{ai.reply_message}</p>
          </div>
        </TutorBubble>
      )}
      {offline && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-bg p-4 text-sm text-muted">{offline}</p>}
    </div>
  );
}
