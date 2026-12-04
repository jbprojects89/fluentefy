import Link from "next/link";

const METHODS = [
  ["Teste adaptativo", "As perguntas mudam conforme você responde, como nos exames oficiais."],
  ["4 habilidades + produção", "Vocabulário, gramática, leitura, audição e escrita ou fala."],
  ["Professor de IA", "Correção explicada em português, com foco nos erros típicos de brasileiros."],
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
      <p className="text-sm font-semibold tracking-wide text-indigo-600">FLUENTE</p>
      <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
        Do zero à fluência em inglês e espanhol, no seu dia a dia.
      </h1>
      <p className="mt-4 text-slate-600">
        Primeiro descobrimos o seu nível real. Depois o app monta as aulas, a revisão espaçada e as conversas no ponto certo para você.
      </p>
      <Link href="/avaliacao" className="btn-primary mt-8 block text-center">
        Fazer minha avaliação de nível
      </Link>
      <ul className="mt-10 grid gap-3">
        {METHODS.map(([t, d]) => (
          <li key={t} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <p className="font-semibold">{t}</p>
            <p className="text-sm text-slate-600">{d}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
