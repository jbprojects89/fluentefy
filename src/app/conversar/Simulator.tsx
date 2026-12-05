"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { LogoMark } from "@/components/Logo";
import { addChat, clearChat, recordInteraction, type ChatMessage, type LearnerState } from "@/lib/learn/store";
import { DAILY_PILL } from "@/lib/learn/content";
import { OPENERS, SCENARIOS } from "@/lib/learn/scenarios";
import { canRecognize, listenOnce, speak, stopSpeaking } from "@/lib/learn/speech";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE } from "@/lib/content/languages";
import type { TutorReply } from "@/lib/ai/contracts";

const uid = () => Math.random().toString(36).slice(2);
type Mode = "chat" | "voz" | "whatsapp";

/** WhatsApp-style formatting: *bold* and _italic_, rendered as text (no HTML injection). */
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
  return <RequireStart>{(s) => <Chat s={s} />}</RequireStart>;
}

function Chat({ s }: { s: LearnerState }) {
  const params = useSearchParams();
  const initial = (params.get("modo") as Mode) || "chat";
  const [mode, setMode] = useState<Mode>(["chat", "voz", "whatsapp"].includes(initial) ? initial : "chat");
  const [text, setText] = useState("");
  const [scenario, setScenario] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState<null | { stop: () => void }>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [autoVoice, setAutoVoice] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const lang = LANG_BY_CODE[s.lang];

  useEffect(() => {
    if (s.chat.length === 0) {
      const opener = s.lang === "en" ? `💊 ${DAILY_PILL[s.level][new Date().getDate() % DAILY_PILL[s.level].length]}` : OPENERS[s.lang];
      addChat([{ id: uid(), role: "tutor", text: opener, at: Date.now() }]);
    }
  }, [s.chat.length, s.lang, s.level]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [s.chat.length, busy]);

  useEffect(() => () => stopSpeaking(), []);

  async function send(message: string, media: "TEXT" | "AUDIO", audio?: { clarity: number; seconds: number }) {
    if (!message.trim()) return;
    const userMsg: ChatMessage = { id: uid(), role: "user", text: message.trim(), media, at: Date.now() };
    addChat([userMsg]);
    setText("");
    setBusy(true);
    const history = s.chat.filter((m) => !m.system).slice(-8).map((m) => ({ role: m.role === "user" ? ("user" as const) : ("assistant" as const), content: m.text }));
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: s.level, lang: s.lang, mode: media === "AUDIO" ? "speaking" : "chat", channel: mode === "whatsapp" ? "whatsapp" : "app", scenario: scenario || undefined, media_kind: media, message: userMsg.text, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro");
      const ai = data as TutorReply;
      const r = recordInteraction({
        accuracy: ai.correction_feedback.accuracy_score,
        clarity: audio?.clarity ?? null,
        speakingSeconds: audio?.seconds ?? 0,
        newVocab: ai.new_vocab_items,
        spoken: media === "AUDIO",
      });
      const vocabLine = ai.new_vocab_items.length ? "\n\n📌 " + ai.new_vocab_items.map((v) => `*${v.front_text}* = ${v.back_text}`).join(" · ") : "";
      const out: ChatMessage[] = [{ id: uid(), role: "tutor", text: ai.reply_message, feedback: (ai.whatsapp_feedback_block || "") + vocabLine, details: ai.correction_feedback, at: Date.now() }];
      if (r.examUnlocked) out.push({ id: uid(), role: "tutor", system: true, text: `🎯 *Exame final do ${CEFR_LABEL[s.level]} liberado!* Abra o Início para fazer.`, at: Date.now() });
      addChat(out);
      if (mode === "voz" && autoVoice) speak(ai.reply_message.replace(/\([^)]*\)/g, ""));
    } catch (e) {
      addChat([{ id: uid(), role: "tutor", system: true, text: `⚠️ ${(e as Error).message}`, at: Date.now() }]);
    } finally {
      setBusy(false);
    }
  }

  async function mic() {
    if (rec) return rec.stop();
    stopSpeaking();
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

  const wa = mode === "whatsapp";
  const lastTutor = [...s.chat].reverse().find((m) => m.role === "tutor" && !m.system);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 lg:flex-row lg:gap-6 lg:px-8 lg:py-8">
      <aside className="lg:w-72">
        <p className="eyebrow hidden lg:block">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]}</p>
        <h1 className="text-xl font-black tracking-tight lg:mt-2 lg:text-2xl">Tutor de IA</h1>
        <p className="mt-2 hidden text-sm text-muted lg:block">Converse 24h. Cada mensagem é corrigida no seu nível, com o erro, o motivo e como um nativo diria.</p>
        <div className="mt-3 flex gap-1.5" role="tablist" aria-label="Modo">
          {([["chat", "💬 Chat"], ["voz", "🎙️ Voz"], ["whatsapp", "🟢 WhatsApp"]] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={`chip ${mode === id ? "chip-on" : ""}`}>{label}</button>
          ))}
        </div>
        <p className="eyebrow mt-5 hidden lg:block">Cenário</p>
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap">
          {SCENARIOS.map((c) => (
            <button key={c.id} onClick={() => setScenario(c.scenario)} className={`chip ${scenario === c.scenario ? "chip-on" : ""}`} title={c.group}>
              {c.group === "Carreira" ? "💼 " : ""}{c.label}
            </button>
          ))}
        </div>
        <button className="mt-5 hidden text-xs text-muted underline lg:block" onClick={clearChat}>Limpar conversa</button>
      </aside>

      {mode === "voz" ? (
        <section className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-line bg-surface p-6 text-center lg:min-h-[78vh]" aria-label="Conversa por voz">
          <div className={`grid h-40 w-40 place-items-center rounded-full ${rec ? "animate-pulse bg-bad/15" : busy ? "animate-pulse bg-soft" : "bg-soft"}`}>
            <LogoMark size={96} />
          </div>
          <p className="mt-6 min-h-12 max-w-lg text-lg font-semibold" lang={s.lang}>{busy ? "Pensando…" : lastTutor?.text ?? ""}</p>
          {lastTutor?.details && lastTutor.details.errors.length > 0 && (
            <div className="mt-3 max-w-lg rounded-xl bg-bg p-3 text-left text-sm">
              {lastTutor.details.errors.map((e, i) => <p key={i}><s className="text-bad">{e.original}</s> → <b className="text-good">{e.correction}</b> · <span className="text-muted">{e.explanation_pt}</span></p>)}
            </div>
          )}
          {canRecognize() ? (
            <button onClick={mic} disabled={busy} className={`mt-8 grid h-20 w-20 place-items-center rounded-full text-3xl text-white shadow-lg ${rec ? "bg-bad" : "brand-grad"}`} aria-label={rec ? "Parar e enviar" : "Falar"}>
              {rec ? "■" : "🎤"}
            </button>
          ) : (
            <p className="mt-8 text-sm text-muted">Seu navegador não reconhece voz. Use o Chrome ou o Edge, ou mude para o modo Chat.</p>
          )}
          <p className="mt-3 text-sm text-muted">{rec ? "Ouvindo… toque para enviar" : "Toque e fale. A resposta é lida em voz alta."}</p>
          <div className="mt-4 flex gap-2">
            {lastTutor && <button className="chip" onClick={() => speak(lastTutor.text.replace(/\([^)]*\)/g, ""))}>🔊 repetir</button>}
            {lastTutor && <button className="chip" onClick={() => speak(lastTutor.text.replace(/\([^)]*\)/g, ""), { rate: 0.65 })}>🐢 devagar</button>}
            <button className={`chip ${autoVoice ? "chip-on" : ""}`} onClick={() => setAutoVoice(!autoVoice)}>Voz automática</button>
          </div>
        </section>
      ) : (
        <section className={`flex h-[calc(100dvh-16rem)] min-h-96 flex-1 flex-col overflow-hidden rounded-3xl border border-line lg:h-[80vh] ${wa ? "bg-[#efeae2] dark:bg-[#0b141a]" : "bg-surface"}`} aria-label="Conversa com o tutor">
          <header className={`flex items-center gap-3 px-4 py-3 ${wa ? "bg-[#075e54] text-white" : "border-b border-line"}`}>
            <LogoMark size={36} />
            <div>
              <p className="text-sm font-semibold">Fluently Tutor · {lang.name}</p>
              <p className={`text-xs ${wa ? "opacity-80" : "text-muted"}`}>{busy ? "digitando…" : "online"}</p>
            </div>
          </header>
          <div ref={scroller} className={`flex-1 space-y-2 overflow-y-auto p-4 ${wa ? "" : "bg-bg"}`} aria-live="polite">
            {s.chat.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.system ? "mx-auto bg-transparent text-center text-xs text-muted" : m.role === "user" ? (wa ? "rounded-br-sm bg-[#d9fdd3] text-gray-900 dark:bg-[#005c4b] dark:text-white" : "rounded-br-sm bg-accent text-accent-ink") : wa ? "rounded-bl-sm bg-white text-gray-900 dark:bg-[#202c33] dark:text-white" : "rounded-bl-sm border border-line bg-surface"}`}>
                  {m.media === "AUDIO" && <span className="mr-1 opacity-70">🎤</span>}
                  <span lang={m.role === "tutor" && !m.system ? s.lang : undefined} className="whitespace-pre-wrap"><WaText text={m.text} /></span>
                  {m.feedback && <p className="mt-2 whitespace-pre-wrap border-t border-black/10 pt-2"><WaText text={m.feedback} /></p>}
                  {m.role === "tutor" && !m.system && (
                    <div className="mt-1 flex gap-3 text-xs opacity-70">
                      <button onClick={() => speak(m.text.replace(/\([^)]*\)/g, ""))}>▶ ouvir</button>
                      {m.details && <button onClick={() => setOpen(open === m.id ? null : m.id)}>{open === m.id ? "ocultar" : "correção"}</button>}
                    </div>
                  )}
                  {open === m.id && m.details && (
                    <div className="mt-2 space-y-1.5 rounded-xl bg-black/5 p-2.5 text-xs dark:bg-white/5">
                      <p>Acurácia <b>{m.details.accuracy_score}%</b> · nível demonstrado <b>{m.details.cefr_demonstrated.replace("_", "-")}</b></p>
                      {m.details.errors.map((e, i) => (
                        <p key={i}><s className="text-bad">{e.original}</s> → <b className="text-good">{e.correction}</b> <span className="opacity-70">[{e.rule_tag}]</span><br />{e.explanation_pt}</p>
                      ))}
                      {m.details.native_phrasing && <p>Como um nativo diria: <i lang={s.lang}>{m.details.native_phrasing}</i></p>}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="h-8 w-16 animate-pulse rounded-2xl bg-line" aria-label="Tutor digitando" />}
          </div>
          <form className={`flex gap-2 p-3 ${wa ? "bg-[#f0f2f5] dark:bg-[#202c33]" : "border-t border-line"}`} onSubmit={(e) => { e.preventDefault(); send(text, "TEXT"); }}>
            <input lang={s.lang} value={text} onChange={(e) => setText(e.target.value)} className="input flex-1" placeholder={`Escreva em ${lang.name.toLowerCase()} (ou em português, se travar)`} aria-label="Mensagem" />
            {canRecognize() && (
              <button type="button" onClick={mic} className={`btn-ghost ${rec ? "border-bad text-bad" : ""}`} aria-label={rec ? "Parar gravação" : "Gravar áudio"}>{rec ? "■" : "🎤"}</button>
            )}
            <button type="submit" disabled={busy || !text.trim()} className="btn-primary px-4" aria-label="Enviar">➤</button>
          </form>
        </section>
      )}
    </main>
  );
}
