"use client";

import { useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { DialoguePlayer } from "@/components/learn/DialoguePlayer";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE, THEMES, pack } from "@/lib/content";
import { RESOURCES } from "@/lib/content/resources";
import type { LearnerState } from "@/lib/learn/store";

export default function Videos() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const scenes = pack(s.lang).dialogues;
  const [id, setId] = useState(scenes[0]?.id);
  const cur = scenes.find((d) => d.id === id) ?? scenes[0];
  const lang = LANG_BY_CODE[s.lang];
  const channels = RESOURCES[s.lang].filter((r) => r.kind === "video" || r.kind === "pronuncia" || r.kind === "curso").slice(0, 6);
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name}</p>
      <h1 className="h1 mt-2">Vídeos de conversação</h1>
      <p className="mt-2 max-w-2xl text-muted">Cenas animadas com vozes nativas, legenda no idioma e em português. Ative “Interpretar” para fazer um dos papéis com o microfone.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>{cur ? <DialoguePlayer key={cur.id} d={cur} lang={s.lang} /> : <p className="text-muted">Sem cenas ainda.</p>}</div>
        <aside>
          <p className="eyebrow">Episódios</p>
          <ul className="mt-2 space-y-2">
            {scenes.map((d, k) => {
              const t = THEMES.find((x) => x.id === d.theme);
              return (
                <li key={d.id}>
                  <button onClick={() => setId(d.id)} className={`tile flex w-full items-center gap-3 text-left ${d.id === cur?.id ? "border-accent bg-soft" : ""}`}>
                    <span className="grid h-12 w-16 shrink-0 place-items-center rounded-lg brand-grad text-lg text-white">{t?.icon ?? "🎬"}</span>
                    <span>
                      <span className="block text-sm font-semibold">{k + 1}. {d.title}</span>
                      <span className="block text-xs text-muted">{CEFR_LABEL[d.level]} · {d.lines.length} falas</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
      <section className="mt-10">
        <h2 className="font-semibold">Canais gratuitos recomendados para {lang.name.toLowerCase()}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="tile block h-full">
                <p className="font-semibold">{r.name} ↗</p>
                <p className="mt-1 text-sm text-muted">{r.why}</p>
                <p className="mt-2 text-xs text-muted">{r.level}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
