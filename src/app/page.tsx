import Link from "next/link";
import { Parallax } from "@/components/Parallax";
import { LogoMark } from "@/components/Logo";
import { CURRICULUM, CEFR_LABEL } from "@/lib/curriculum";
import { COMBO, DAILY_PLAN } from "@/lib/learn/methods";
import { Character } from "@/components/tutor/Character";
import { TUTORS } from "@/lib/tutors";
import { LANGS } from "@/lib/content/languages";
import { bankStats } from "@/lib/content";

const FEATURES = [
  { icon: "📚", title: "Curso por unidades", text: "Situações reais com vocabulário, cena, exercícios, fala e escrita em cada lição." },
  { icon: "🧠", title: "Flashcards em 8 métodos", text: "Repetição espaçada com meta de retenção ≥ 85%, digitação, escuta, lacuna, pares e mais." },
  { icon: "🤖", title: "Tutor de IA 24h", text: "Conversa por texto ou voz, corrige cada erro com o motivo e a versão nativa." },
  { icon: "🎬", title: "Vídeos de conversação", text: "Cenas animadas com vozes nativas e modo para você interpretar um dos papéis." },
  { icon: "🎧", title: "As 5 habilidades", text: "Listening, speaking, pronúncia, reading e writing com nota própria e marcos por nível." },
  { icon: "🏅", title: "Simulados oficiais", text: "Cambridge, DELE, DELF, CILS, Goethe, JLPT, TOPIK e HSK no formato das provas." },
  { icon: "🌐", title: "Biblioteca da internet", text: "O melhor conteúdo gratuito selecionado por idioma, habilidade e nível." },
  { icon: "📲", title: "Web e app no celular", text: "Instale no Android, iPhone ou computador. Funciona até sem internet." },
];

export default function Landing() {
  const stats = bankStats();
  return (
    <main className="overflow-x-clip">
      {/* Hero */}
      <section className="relative mx-auto grid min-h-[86vh] max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.2fr_1fr]">
        <Parallax speed={0.3} className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute right-[-6%] top-[8%] h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="absolute bottom-[6%] left-[-8%] h-64 w-64 rounded-full bg-rose-500/10 blur-3xl" />
        </Parallax>
        <div>
          <p className="eyebrow">8 idiomas · Pré-A1 → C2 · web e celular</p>
          <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
            Do zero à fluência, <span className="text-grad">em qualquer idioma.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Curso, flashcards, tutor de IA que corrige você, vídeos de conversação, pronúncia e simulados de certificação. Tudo num app só, em 30 minutos por dia.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/entrar?modo=criar" className="btn-primary">Começar agora, grátis</Link>
            <Link href="/avaliacao" className="btn-ghost">Descobrir meu nível</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Idiomas">
            {LANGS.map((l) => <li key={l.code} className="chip text-sm">{l.flag} {l.name}</li>)}
          </ul>
        </div>
        <Parallax speed={-0.08}>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[2.5rem] border border-line bg-surface p-5 shadow-2xl shadow-indigo-500/10">
              <div className="flex items-center gap-2"><LogoMark size={28} /><span className="font-black">fluent<span className="text-grad">ly</span></span><span className="ml-auto text-xs text-muted">🔥 12 · ⚡ 48</span></div>
              <div className="brand-grad mt-4 rounded-2xl p-4 text-white"><p className="text-xs opacity-80">CONTINUAR</p><p className="text-lg font-bold">🍽️ Comida e restaurante</p><div className="mt-2 h-1.5 rounded-full bg-white/30"><div className="h-full w-2/3 rounded-full bg-white" /></div></div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3 py-2 text-accent-ink">Yesterday I go to the beach.</div>
                <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm border border-line px-3 py-2">Nice! 🏖️ Who did you go with?<p className="mt-1 border-t border-line pt-1 text-xs"><s className="text-bad">go</s> → <b className="text-good">went</b> · passado de “go”</p></div>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px] text-muted">{["🎧", "🗣️", "👄", "📖", "✍️"].map((e) => <span key={e} className="rounded-lg bg-bg py-2 text-base">{e}</span>)}</div>
            </div>
          </div>
        </Parallax>
      </section>

      {/* Numbers */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 text-center sm:grid-cols-4">
          {[[stats.languages, "idiomas"], [stats.questions.toLocaleString("pt-BR"), "questões no banco"], [stats.phrases, "expressões com áudio"], ["8", "métodos de flashcards"]].map(([v, k]) => (
            <div key={String(k)}><p className="text-3xl font-black">{v}</p><p className="text-sm text-muted">{k}</p></div>
          ))}
        </div>
      </section>

      {/* Teachers */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="eyebrow">Professores nativos animados</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Dez professores que falam, ouvem e corrigem você.</h2>
          <p className="mt-3 max-w-2xl text-muted">Cada um tem sotaque da sua cidade, acompanha as aulas, reage às respostas e explica o motivo de cada erro, em todos os oito idiomas.</p>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {TUTORS.map((t) => (
              <li key={t.id} className="tile flex flex-col items-center text-center">
                <Character look={t.look} mood="happy" size={96} label={`${t.name}, ${t.city}`} />
                <p className="mt-2 font-semibold">{t.name}</p>
                <p className="text-xs text-muted">{t.flag} {t.city}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Combo */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="eyebrow">O combo</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">O melhor de três escolas, num app só.</h2>
          <p className="mt-3 max-w-2xl text-muted">Juntamos o que as principais escolas oferecem ao aluno e colocamos cada recurso num lugar do Fluently.</p>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {COMBO.map((c, i) => (
              <Parallax key={c.school} speed={0.03 * (i - 1)}>
                <div className="card h-full">
                  <p className="text-sm font-semibold" style={{ color: c.color }}>Inspirado em {c.school}</p>
                  <ul className="mt-4 space-y-3">
                    {c.items.map((it) => (
                      <li key={it.what} className="flex items-start justify-between gap-3 text-sm">
                        <span>{it.what}</span>
                        <Link href={it.where} className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-accent hover:border-accent">{it.label} →</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Parallax>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">Fluently é um projeto independente, sem vínculo com as escolas citadas.</p>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="eyebrow">Tudo o que você precisa</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Oito frentes que se reforçam.</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-surface p-6">
                <p className="text-3xl">{f.icon}</p>
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CEFR */}
      <section className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="eyebrow">A trilha</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Sete níveis. Metas que você mede.</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURRICULUM.map((m) => (
              <li key={m.level} className="card">
                <div className="flex items-baseline justify-between"><span className="text-2xl font-black">{CEFR_LABEL[m.level]}</span><span className="text-sm text-muted">{m.name}</span></div>
                <p className="mt-2 text-sm text-muted">{m.tagline}</p>
                <p className="mt-3 text-xs text-muted">{m.milestones.activeWords.toLocaleString("pt-BR")} palavras · {m.milestones.speakingMinutes} min de fala</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Daily plan */}
      <section className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="eyebrow">Rotina corrida</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">30 minutos em quatro blocos.</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-4">
            {DAILY_PLAN.map((b) => (
              <li key={b.id} className="card">
                <p className="text-3xl font-black">{b.minutes}<span className="text-base font-semibold text-muted"> min</span></p>
                <p className="mt-1 text-sm font-semibold">{b.when} · {b.where}</p>
                <p className="mt-2 text-sm text-muted">{b.what}</p>
              </li>
            ))}
          </ol>
          <div className="brand-grad mt-12 flex flex-col items-start gap-4 rounded-3xl p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-2xl font-black">Pronto para virar poliglota?</p>
              <p className="mt-1 opacity-90">Escolha um idioma e faça sua primeira lição em 8 minutos.</p>
            </div>
            <Link href="/entrar?modo=criar" className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700">Começar agora</Link>
          </div>
        </div>
      </section>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">fluently · idiomas do zero à fluência</footer>
    </main>
  );
}
