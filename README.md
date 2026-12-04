# Fluente: avaliação de nível (v0.1)

Primeiro módulo do app para aprender inglês e espanhol do zero à fluência. Ele descobre o nível do aluno na escala CEFR (A1 a C2) antes de montar o plano de estudos.

## Como o teste funciona

1. **Autoavaliação** (4 opções) define só o ponto de partida.
2. **Teste adaptativo** de 12 a 22 perguntas, alternando vocabulário, gramática, leitura e compreensão auditiva (áudio por síntese de voz do navegador, até 2 escutas).
   - Modelo de Teoria de Resposta ao Item (3PL, com chance de chute) e estimativa bayesiana (EAP), como nos exames adaptativos oficiais.
   - Cada pergunta seguinte é a de dificuldade mais próxima da estimativa atual. O teste para quando a margem de erro fica pequena e todas as habilidades foram medidas.
   - Botão "Não sei" para evitar chute, que distorce o resultado.
3. **Produção**: o aluno escreve ou fala (reconhecimento de voz do navegador) sobre um tema do nível estimado. Um professor de IA (Vercel AI Gateway) dá o nível CEFR, correções explicadas em português e pontos fortes e fracos. Peso de 25% no nível final.
4. **Resultado**: nível geral, nível por habilidade, ponto para focar primeiro, correções e revisão de cada erro com explicação.

Simulação com 480 alunos virtuais: 76% classificados no nível exato e 99,8% com no máximo um nível de diferença (`npm test`).

## Banco de questões

72 questões (36 inglês, 36 espanhol): 6 por nível, uma de cada habilidade mais uma extra de vocabulário e gramática. As explicações miram erros típicos de brasileiros (falsos cognatos, present perfect, subjuntivo). Arquivos: `src/lib/placement/bank-en.ts` e `bank-es.ts`.

## Stack

Next.js 16 (App Router) como PWA instalável no celular, Tailwind, AI SDK 7, Supabase opcional.

- Sem Supabase configurado, o resultado fica salvo no aparelho.
- Com Supabase: rode `supabase/migrations/…_placement_results.sql`, ative "Anonymous sign-ins" em Authentication e preencha as variáveis de `.env.example`.
- Correção por IA: `AI_GATEWAY_API_KEY` localmente. No Vercel funciona pelo OIDC do projeto.

```bash
npm install
cp .env.example .env.local   # preencha o que tiver
npm run dev                  # http://localhost:3000
npm test
```
