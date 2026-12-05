import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Praticar" };

const SKILLS = [
  { id: "listening", icon: "🎧", name: "Listening", desc: "Ouça frases e diálogos em 3 velocidades, faça ditados e responda.", tip: "Comece em 0,75× e suba até o normal." },
  { id: "speaking", icon: "🗣️", name: "Speaking", desc: "Shadowing de frases reais e conversa por voz com o tutor de IA.", tip: "Repita junto, imitando ritmo e entonação." },
  { id: "pronuncia", icon: "👄", name: "Pronúncia", desc: "Os sons que mais confundem brasileiros, com pares mínimos.", tip: "Grave, compare e repita só o som difícil." },
  { id: "reading", icon: "📖", name: "Reading", desc: "Textos graduados com glossário, leitura em voz alta e perguntas.", tip: "Leia uma vez sem dicionário, depois com o glossário." },
  { id: "writing", icon: "✍️", name: "Writing", desc: "Produção guiada e livre, corrigida pela IA com erro, motivo e versão natural.", tip: "Cada correção vira cartão de revisão." },
];

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">As 5 habilidades</p>
      <h1 className="h1 mt-2">O que você quer treinar agora?</h1>
      <p className="mt-2 max-w-2xl text-muted">Cada treino atualiza sua nota da habilidade (média móvel 85/15) e conta para os marcos do seu nível.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((k) => (
          <Link key={k.id} href={`/praticar/${k.id}`} className="tile flex flex-col">
            <span className="text-4xl">{k.icon}</span>
            <span className="mt-3 text-lg font-bold">{k.name}</span>
            <span className="mt-1 text-sm text-muted">{k.desc}</span>
            <span className="mt-auto pt-4 text-xs text-muted">💡 {k.tip}</span>
          </Link>
        ))}
        <Link href="/conversar" className="brand-grad flex flex-col rounded-2xl p-5 text-white">
          <span className="text-4xl">🤖</span>
          <span className="mt-3 text-lg font-bold">Tudo junto: conversa com a IA</span>
          <span className="mt-1 text-sm opacity-90">Fale ou escreva, receba correção na hora e novas expressões no baralho.</span>
        </Link>
      </div>
    </main>
  );
}
