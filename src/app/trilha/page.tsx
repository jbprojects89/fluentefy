import type { Metadata } from "next";
import { Parallax } from "@/components/Parallax";
import { CURRICULUM, CEFR_LABEL } from "@/lib/curriculum";
import { LevelStatusBadge } from "@/components/learn/LevelStatusBadge";

export const metadata: Metadata = { title: "Trilha CEFR · Fluente" };

export default function Trilha() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <p className="eyebrow">Matriz curricular</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Pré-A1 ao C2</h1>
      <p className="mt-3 max-w-2xl text-muted">
        O exame final de cada nível só é liberado quando os cinco marcos quantitativos são atingidos. Escrita, escuta e clareza usam média móvel: 85% do seu histórico e 15% da interação mais recente.
      </p>
      <ol className="relative mt-12 space-y-6 border-l border-line pl-6">
        {CURRICULUM.map((m, i) => (
          <li key={m.level} className="relative">
            <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-bg bg-accent" aria-hidden />
            <Parallax speed={i % 2 ? 0.03 : -0.03}>
              <article className="card">
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-bold">{CEFR_LABEL[m.level]} <span className="font-normal text-muted">· {m.name}</span></h2>
                  <LevelStatusBadge level={m.level} />
                </header>
                <p className="mt-1 text-sm text-muted">{m.tagline}</p>
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="eyebrow">Conteúdo</h3>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {m.grammar.map((g) => <li key={g} className="rounded-md border border-line px-2 py-1 text-xs">{g}</li>)}
                    </ul>
                    <p className="mt-3 text-xs text-muted">Cenários: {m.themes.join(" · ")}</p>
                  </div>
                  <div>
                    <h3 className="eyebrow">Marcos para liberar o exame</h3>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <dt className="text-muted">Palavras ativas</dt><dd className="font-semibold">{m.milestones.activeWords.toLocaleString("pt-BR")}{m.level === "C2" ? "+" : ""}</dd>
                      <dt className="text-muted">Escrita</dt><dd className="font-semibold">{m.milestones.writingPct ? `≥ ${m.milestones.writingPct}%` : "livre"}</dd>
                      <dt className="text-muted">Listening/reading</dt><dd className="font-semibold">≥ {m.milestones.listeningPct}%</dd>
                      <dt className="text-muted">Speaking</dt><dd className="font-semibold">{m.milestones.speakingMinutes.toLocaleString("pt-BR")} min</dd>
                      <dt className="text-muted">Clareza fonética</dt><dd className="font-semibold">≥ {m.milestones.clarityPct}%</dd>
                      <dt className="text-muted">Exame final</dt><dd className="font-semibold">≥ {m.milestones.examPct}%</dd>
                    </dl>
                  </div>
                </div>
              </article>
            </Parallax>
          </li>
        ))}
      </ol>
    </main>
  );
}
