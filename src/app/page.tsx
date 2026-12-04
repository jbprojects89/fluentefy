import Link from "next/link";
import { Parallax } from "@/components/Parallax";
import { CURRICULUM, CEFR_LABEL } from "@/lib/curriculum";
import { METHODS, DAILY_PLAN } from "@/lib/learn/methods";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      {/* Hero */}
      <section className="relative mx-auto flex min-h-[82vh] max-w-5xl flex-col justify-center px-4 py-20">
        <Parallax speed={0.35} className="pointer-events-none absolute inset-0 -z-10" >
          <div className="absolute right-[-8%] top-[12%] h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute bottom-[8%] left-[-6%] h-56 w-56 rounded-full bg-good/10 blur-3xl" />
        </Parallax>
        <Parallax speed={-0.12} className="pointer-events-none absolute right-4 top-24 -z-10 hidden select-none text-[11rem] font-black leading-none text-line sm:block" >
          <span aria-hidden>C2</span>
        </Parallax>
        <p className="eyebrow">Inglês · Pré-A1 → C2</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
          Do zero absoluto à fluência, em 30 minutos por dia.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Repetição espaçada, conversas em cenários reais, pronúncia, conteúdo do YouTube e um tutor de IA que corrige você no app e no WhatsApp.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/avaliacao" className="btn-primary">Descobrir meu nível</Link>
          <Link href="/estudar" className="btn-ghost">Começar do zero</Link>
        </div>
      </section>

      {/* CEFR trail */}
      <section className="relative border-t border-line py-24">
        <div className="mx-auto max-w-5xl px-4">
          <p className="eyebrow">A trilha</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Sete níveis. Metas que você mede.</h2>
          <p className="mt-3 max-w-xl text-muted">Cada nível só libera o exame final quando você bate os marcos de vocabulário, escrita, escuta, fala e clareza.</p>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM.map((m, i) => (
              <li key={m.level}>
                <Parallax speed={0.04 * ((i % 3) - 1)}>
                  <div className="card h-full">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black">{CEFR_LABEL[m.level]}</span>
                      <span className="text-sm text-muted">{m.name}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted">{m.tagline}</p>
                    <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                      <Stat k="palavras" v={m.milestones.activeWords.toLocaleString("pt-BR")} />
                      <Stat k="min fala" v={m.milestones.speakingMinutes.toLocaleString("pt-BR")} />
                      <Stat k="exame" v={`≥${m.milestones.examPct}%`} />
                    </dl>
                  </div>
                </Parallax>
              </li>
            ))}
          </ol>
          <Link href="/trilha" className="btn-ghost mt-8">Ver a matriz completa</Link>
        </div>
      </section>

      {/* 8 fronts */}
      <section className="border-t border-line py-24">
        <div className="mx-auto max-w-5xl px-4">
          <p className="eyebrow">O método</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Oito frentes que se reforçam.</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {METHODS.map((m, i) => (
              <div key={m.id} className="bg-surface p-6">
                <p className="text-xs font-semibold text-muted">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm text-muted">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Daily plan */}
      <section className="relative border-t border-line py-24">
        <Parallax speed={0.18} className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
        </Parallax>
        <div className="mx-auto max-w-5xl px-4">
          <p className="eyebrow">Rotina corrida</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">30 minutos em quatro blocos.</h2>
          <ol className="mt-12 grid gap-4 sm:grid-cols-4">
            {DAILY_PLAN.map((b) => (
              <li key={b.id} className="card">
                <p className="text-3xl font-black">{b.minutes}<span className="text-base font-semibold text-muted"> min</span></p>
                <p className="mt-1 text-sm font-semibold">{b.when} · {b.where}</p>
                <p className="mt-2 text-sm text-muted">{b.what}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">Dia muito corrido? Faça 3 a 5 minutos no WhatsApp e a ofensiva não quebra.</p>
          <Link href="/estudar" className="btn-primary mt-10">Começar hoje</Link>
        </div>
      </section>
    </main>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg bg-bg py-2">
      <dt className="text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
