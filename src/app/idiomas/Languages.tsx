"use client";

import { useRouter } from "next/navigation";
import { LANGS } from "@/lib/content/languages";
import { pack } from "@/lib/content";
import { setLanguage, usePrefs } from "@/lib/learn/store";

export default function Languages() {
  const prefs = usePrefs();
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">Poliglota</p>
      <h1 className="h1 mt-2">8 idiomas, uma trilha para cada</h1>
      <p className="mt-2 max-w-2xl text-muted">Seu progresso, baralho e nível ficam separados por idioma. Troque quando quiser.</p>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {LANGS.map((l) => {
          const started = prefs?.started.includes(l.code);
          const active = prefs?.lang === l.code;
          return (
            <button key={l.code} onClick={() => { setLanguage(l.code); router.push("/inicio"); }} className={`tile flex flex-col items-start text-left ${active ? "border-accent bg-soft" : ""}`}>
              <span className="text-4xl">{l.flag}</span>
              <span className="mt-3 text-lg font-bold">{l.name}</span>
              <span className="text-sm text-muted" lang={l.code}>{l.native} · {l.hello}</span>
              <span className="mt-3 text-xs text-muted">{pack(l.code).phrases.length} expressões · {pack(l.code).dialogues.length} cenas</span>
              <span className="mt-1 text-xs text-muted">Certificação: {l.exams[0]}</span>
              <span className={`mt-3 text-xs font-semibold ${started ? "text-good" : "text-accent"}`}>{active ? "● estudando agora" : started ? "em andamento" : "começar →"}</span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
