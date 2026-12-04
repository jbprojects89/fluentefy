"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addChat, clearChat, recordInteraction, useLearner, type ChatMessage } from "@/lib/learn/store";
import { DAILY_PILL, SCENARIOS } from "@/lib/learn/content";
import { canRecognize, listenOnce, speak } from "@/lib/learn/speech";
import { CEFR_LABEL } from "@/lib/curriculum";
import type { TutorReply } from "@/lib/ai/contracts";

const uid = () => Math.random().toString(36).slice(2);

/** WhatsApp-style formatting: *bold* and _italic_, with HTML escaped. */
function WaText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n]+_)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <b key={i}>{p.slice(1, -1)}</b>
        : p.startsWith("_") && p.endsWith("_") && p.length > 2 ? <i key={i}>{p.slice(1, -1)}</i>
        : <span key={i}>{p}</span>,
      )}
    </>
  );
}

export default function Simulator() {
  const s = useLearner();
  const [text, setText] = useState("");
  const [scenario, setScenario] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState<null | { stop: () => void }>(null);
  const [open, setOpen] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (s && s.onboarded && s.chat.length === 0) {
      const pills = DAILY_PILL[s.level];
      const pill = pills[new Date().getDate() % pills.length];
      addChat([{ id: uid(), role: "tutor", text: `💊 Pílula do dia: ${pill}`, at: Date.now() }]);
    }
  }, [s]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [s?.chat.length, busy]);

  if (!s) return <main className="flex-1" aria-busy="true" />;
  if (!s.onboarded) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-semibold">Escolha seu nível primeiro.</p>
        <Link href="/estudar" className="btn-primary mt-4">Começar</Link>
      </main>
    );
  }

  async function send(message: string, media: "TEXT" | "AUDIO", audio?: { clarity: number; seconds: number }) {
    if (!message.trim() || !s) return;
    const userMsg: ChatMessage = { id: uid(), role: "user", text: message.trim(), media, at: Date.now() };
    addChat([userMsg]);
    setText("");
    setBusy(true);
    const history = s.chat.filter((m) => !m.system).slice(-8).map((m) => ({ role: m.role === "user" ? ("user" as const) : ("assistant" as const), content: m.text }));
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: s.level, channel: "whatsapp", scenario, media_kind: media, message: userMsg.text, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro");
      const ai = data as TutorReply;
      const r = recordInteraction({
        accuracy: ai.correction_feedback.accuracy_score,
        clarity: audio?.clarity ?? null,
        speakingSeconds: audio?.seconds ?? 0,
        newVocab: ai.new_vocab_items,
      });
      const vocabLine = ai.new_vocab_items.length ? "\n\n📌 " + ai.new_vocab_items.map((v) => `*${v.front_text}* = ${v.back_text}`).join(" · ") : "";
      const out: ChatMessage[] = [{
        id: uid(), role: "tutor", text: ai.reply_message,
        feedback: (ai.whatsapp_feedback_block || "") + vocabLine, details: ai.correction_feedback, at: Date.now(),
      }];
      if (r.examUnlocked) out.push({ id: uid(), role: "tutor", system: true, text: `🎯 *Exame final do ${CEFR_LABEL[s.level]} liberado!* Abra Estudar para fazer.`, at: Date.now() });
      addChat(out);
    } catch (e) {
      addChat([{ id: uid(), role: "tutor", system: true, text: `⚠️ ${(e as Error).message}`, at: Date.now() }]);
    } finally {
      setBusy(false);
    }
  }

  async function mic() {
    if (rec) return rec.stop();
    try {
      const r = listenOnce();
      setRec(r);
      const { transcript, confidence, seconds } = await r.result;
      setRec(null);
      if (transcript) send(transcript, "AUDIO", { clarity: Math.round(confidence * 100), seconds: Math.min(seconds, 60) });
    } catch {
      setRec(null);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-4 sm:py-6 lg:flex-row lg:gap-6">
      <aside className="lg:w-64">
        <p className="eyebrow hidden lg:block">Simulador do WhatsApp</p>
        <h1 className="text-xl font-black tracking-tight lg:mt-2 lg:text-2xl">Micro-conversas</h1>
        <p className="mt-2 hidden text-sm text-muted lg:block">O mesmo tutor que responde no seu WhatsApp. Texto ou áudio, corrigido no nível {CEFR_LABEL[s.level]}.</p>
        <p className="eyebrow mt-6 hidden lg:block">Cenário</p>
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap">
          <Chip active={!scenario} onClick={() => setScenario(undefined)}>Livre</Chip>
          {SCENARIOS.map((c) => (
            <Chip key={c.id} active={scenario === c.scenario} onClick={() => setScenario(c.scenario)}>{c.label}</Chip>
          ))}
        </div>
        <button className="mt-6 hidden text-xs text-muted underline lg:block" onClick={clearChat}>Limpar conversa</button>
      </aside>

      <section className="flex h-[calc(100dvh-15rem)] min-h-96 flex-1 flex-col overflow-hidden rounded-3xl border border-line bg-surface sm:h-[calc(100dvh-8rem)] lg:h-[78vh]" aria-label="Conversa com o tutor">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-accent font-bold text-accent-ink">F</div>
          <div>
            <p className="text-sm font-semibold">Fluente Tutor</p>
            <p className="text-xs text-muted">{busy ? "digitando…" : "online"}</p>
          </div>
        </header>
        <div ref={scroller} className="flex-1 space-y-2 overflow-y-auto bg-bg p-4" aria-live="polite">
          {s.chat.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.system ? "mx-auto bg-transparent text-center text-xs text-muted" : m.role === "user" ? "rounded-br-sm bg-accent text-accent-ink" : "rounded-bl-sm border border-line bg-surface"}`}>
                {m.media === "AUDIO" && <span className="mr-1 opacity-70">🎤</span>}
                <span lang={m.role === "tutor" && !m.system ? "en" : undefined} className="whitespace-pre-wrap"><WaText text={m.text} /></span>
                {m.feedback && <p className="mt-2 whitespace-pre-wrap border-t border-line pt-2"><WaText text={m.feedback} /></p>}
                {m.role === "tutor" && !m.system && (
                  <div className="mt-1 flex gap-3 text-xs text-muted">
                    <button onClick={() => speak(m.text)}>▶ ouvir</button>
                    {m.details && <button onClick={() => setOpen(open === m.id ? null : m.id)}>{open === m.id ? "ocultar" : "detalhes"}</button>}
                  </div>
                )}
                {open === m.id && m.details && (
                  <div className="mt-2 space-y-1.5 rounded-xl bg-bg p-2.5 text-xs">
                    <p>Acurácia <b>{m.details.accuracy_score}%</b> · nível demonstrado <b>{m.details.cefr_demonstrated.replace("_", "-")}</b></p>
                    {m.details.errors.map((e, i) => (
                      <p key={i}><s className="text-bad">{e.original}</s> → <b className="text-good">{e.correction}</b> <span className="text-muted">[{e.rule_tag}]</span><br />{e.explanation_pt}</p>
                    ))}
                    {m.details.native_phrasing && <p>Como um nativo diria: <i lang="en">{m.details.native_phrasing}</i></p>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <div className="h-8 w-16 animate-pulse rounded-2xl bg-line" aria-label="Tutor digitando" />}
        </div>
        <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(text, "TEXT"); }}>
          <input lang="en" value={text} onChange={(e) => setText(e.target.value)} className="input flex-1" placeholder="Type in English (ou em português, se travar)" aria-label="Mensagem" />
          {canRecognize() && (
            <button type="button" onClick={mic} className={`btn-ghost ${rec ? "border-bad text-bad" : ""}`} aria-label={rec ? "Parar gravação" : "Gravar áudio"}>{rec ? "■" : "🎤"}</button>
          )}
          <button type="submit" disabled={busy || !text.trim()} className="btn-primary px-4" aria-label="Enviar">➤</button>
        </form>
      </section>
    </main>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`shrink-0 rounded-full border px-3 py-1 text-xs ${active ? "border-accent bg-accent text-accent-ink" : "border-line text-muted hover:text-ink"}`}>
      {children}
    </button>
  );
}
