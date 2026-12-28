# Fluente · plataforma de inglês do Pré-A1 ao C2

Documento de referência da plataforma: arquitetura, matriz curricular, método, dados, automação, IA e rotina diária. Cada seção aponta para o código que a implementa.

**App no ar:** https://fluentefy.vercel.app · **Repositório:** `jbprojects89/fluentefy`

---

## 1. Arquitetura

```
                        ┌───────────────────────── Vercel ─────────────────────────┐
 Navegador / PWA  ───►  │ Next.js 16 (App Router)                                  │
 (desktop e celular)    │  /            Hero + trilha + método (parallax)          │
                        │  /avaliacao   teste adaptativo (IRT 3PL + EAP)           │
                        │  /inicio     plano do dia, SRS, shadowing, escuta,      │
                        │               marcos e exame final                       │
                        │  /trilha      matriz CEFR com status                     │
                        │  /hub         YouTube · NotebookLM · Web → aula          │
                        │  /conversar    simulador do tutor                         │
                        │  /api/tutor   ─┐                                         │
                        │  /api/ingest  ─┼─► AI SDK 7 ─► Google Gemini  │
                        │  /api/assess-writing ┘                                   │
                        └──────────────────────────────────────────────────────────┘
                                 │ (sync futuro: mesmas formas de dados)
                                 ▼
 WhatsApp (Meta Cloud API ou Evolution) ─► n8n (10 nós) ─► Supabase Postgres
                                            │  Gemini (mesmo prompt)   process_whatsapp_progress()
                                            └─ STT (Whisper-compatível)
```

| Camada | Escolha | Por quê |
|---|---|---|
| Front | Next.js 16 + Tailwind 4, PWA instalável | Uma base para web e celular; deploy automático a cada push |
| Estado do aluno | `localStorage` (`src/lib/learn/store.ts`) com o mesmo formato das tabelas | Funciona offline e sem login hoje; a sincronização com o Supabase reaproveita as formas |
| IA | AI SDK 7 + Google Gemini (`gemini-3.5-flash-lite`, com outros três modelos Gemini de reserva; chave `GOOGLE_GENERATIVE_AI_API_KEY`), saída estruturada validada por Zod | Um contrato só para app e n8n; troca de modelo por variável (`TUTOR_MODEL`, `INGEST_MODEL`) |
| Dados | Supabase Postgres com RLS | Regras de progresso numa função transacional, à prova de evento duplicado |
| Automação | n8n | Webhook do WhatsApp, transcrição, LLM e envio sem servidor próprio |
| Voz no app | Web Speech API (síntese e reconhecimento) | Custo zero; Chrome, Edge e Safari |

**Princípio central:** a regra de progresso existe em dois lugares com a mesma lógica: em SQL (`process_whatsapp_progress`) e em TypeScript (`recordInteraction` em `store.ts`), ambos derivados de `src/lib/curriculum.ts`. Os prompts e contratos de IA vivem em `src/lib/ai/` e o fluxo do n8n é **gerado** a partir deles (`npx tsx scripts/build-n8n.ts`), então app e WhatsApp nunca divergem.

---

## 2. Matriz curricular Pré-A1 → C2

O exame final só é liberado quando **os cinco marcos** são atingidos; a promoção acontece quando a nota do exame atinge o mínimo. Fonte única: `src/lib/curriculum.ts` (seed SQL idêntico).

| Nível | Conteúdo | Palavras ativas | Escrita | Listening/Reading | Speaking | Clareza | Exame |
|---|---|---|---|---|---|---|---|
| **Pré-A1** · zero absoluto | Alfabeto e fonética, pronomes, To Be presente, a/an/the, plurais, this/that, números, horas e datas, What/Where/Who | 350 | livre | 75% | 30 min | 80% | ≥ 80% |
| **A1** · iniciante | Simple Present, Present Continuous, There is/are, in/on/at, Can, possessivos e 's | 800 | 75% | 75% | 120 min | 80% | ≥ 80% |
| **A2** · básico | Simple Past regular e irregular, Past Continuous, conectivos, Going to e Will, comparativos e superlativos, some/any/much/many | 1.500 | 78% | 78% | 300 min | 82% | ≥ 80% |
| **B1** · intermediário | Present Perfect × Simple Past, must/have to/should, condicionais 0 e 1, passiva básica, phrasal verbs essenciais | 3.000 | 80% | 75% | 720 min | 83% | ≥ 82% |
| **B2** · intermediário avançado | Past Perfect, futuros contínuo e perfeito, condicionais 2 e 3, Reported Speech, Relative Clauses, conectivos formais | 5.000 | 82% | 80% | 1.500 min | 85% | ≥ 85% |
| **C1** · avançado | Inversões enfáticas, Mixed Conditionals, subjuntivo, collocations, idiomáticas, registro | 8.500 | 88% | 90% | 2.700 min | 88% | ≥ 85% |
| **C2** · proficiente | Estilística, retórica, figuras de linguagem, precisão absoluta, regionalismos, gírias, jargões, argumentação persuasiva | 12.000+ | 93% | 92% | 4.200 min | 92% | ≥ 88% |

**Como cada marco é medido**

- **Palavras ativas:** no WhatsApp, cada expressão nova sugerida pelo tutor entra no baralho e soma 1 (regra da RPC). No app, um cartão conta como ativo quando é lembrado corretamente 2 vezes.
- **Escrita, listening e clareza:** média móvel ponderada, **85% do histórico + 15% da nova interação**. A primeira medição entra direto.
- **Speaking:** soma dos segundos de áudio (WhatsApp, shadowing e áudios no simulador).
- **Exame final:** questões do banco calibrado do nível (mais 2 do nível anterior), nota mínima da tabela.

---

## 3. As oito frentes de estudo

| # | Frente | O que o aluno faz | Onde |
|---|---|---|---|
| 1 | **Fonética, sons e escuta ativa** | Phonics (letra ↔ som), shadowing de frases curtas em velocidade lenta e natural, escuta em ritmos diferentes; a gravação mede correspondência e clareza | `/inicio#pronuncia`, Escuta ativa |
| 2 | **Vocabulário contextual com SRS** | Cartões são blocos reais (chunks, collocations, phrasal verbs). SM-2 adaptado com **retenção monitorada ≥ 85%**: abaixo da meta, intervalos encurtam (até 40%) e entram menos cartões novos (3 a 6/dia); acima de 92%, os intervalos crescem 10% | `src/lib/learn/srs.ts`, `/inicio#revisao` |
| 3 | **Gramática aplicada** | Uma regra por vez, uso imediato em frases da própria vida, correção na hora | Tutor (`/conversar`) |
| 4 | **Leitura graduada** | Texto da web ou próprio, com nível estimado, densidade de palavras acima do nível e nota de pré-estudo; resumo adaptado e depois o original | `/hub` |
| 5 | **Escrita guiada e livre** | Correção com erro, motivo (`rule_tag` + explicação) e versão mais natural; cada correção pode virar cartão | Tutor, `/avaliacao` |
| 6 | **Fala, roleplay e conversação** | Cenários reais: apresentação, viagem, restaurante, trabalho, entrevista, reunião; micro-conversas por texto e áudio no WhatsApp | `/conversar`, n8n |
| 7 | **Hub híbrido de conhecimento** | YouTube com transcrição, glossário e exercícios; NotebookLM (notas, PDFs) com grounding estrito; debate em áudio entre dois hosts calibrado ao nível; artigos atuais da web | `/hub`, `/api/ingest` |
| 8 | **Avaliação quantitativa e certificação** | Teste de nível adaptativo, painel com os 5 marcos, exame final que promove automaticamente | `/avaliacao`, `/inicio`, RPC |

Métodos comprovados que sustentam as frentes: repetição espaçada, recuperação ativa (lembrar antes de ver a resposta), input compreensível (i+1, pela densidade lexical), output com feedback corretivo imediato, shadowing, prática distribuída em blocos curtos e ofensiva diária.

### Planos de estudo e treino "Criar e falar"

- **Quatro planos** em `/plano` (`PLAN_STYLE` em `src/lib/learn/studyplan.ts`): *Aprendizagem natural* (ouvir, repetir em vários tons e usar; gramática só a partir do B1), *Criar e falar* (produção quase todo dia) *4 pilares* (o plano original) e *Desafio de 90 dias* (`src/lib/learn/challenge.ts`: um mês de vocabulário, um de fala e um de compreensão, contados a partir de `challengeStart`, com checklist semanal e escolha do mês). Todos usam os mesmos minutos, dia de descanso e gatilhos. Plano salvo sem `style` continua sendo o de 4 pilares.
- **`/criar`** (`src/lib/learn/create.ts`): quatro expressões do nível passam por ouvir e atuar, lembrar em 5 segundos, criar a sua frase (corrigida pela IA) e contar a mesma história 3 vezes. A primeira tentativa do desafio conta na repetição espaçada; as correções vão para o caderno de erros.
- **Fontes:** `src/app/plano/method.ts` guarda os métodos com a força da evidência e o link de cada estudo, e as ideias das aulas gratuitas do canal ABC Fluent (creditado, sem afiliação e sem cópia de aulas).

---

## 4. Contratos JSON e diretrizes de IA

Contratos em `src/lib/ai/contracts.ts` (Zod); prompts e diretrizes em `src/lib/ai/prompts.ts`.

### 4.1 Tutor (WhatsApp e app)

```json
{
  "reply_message": "Nice! How old are you?",
  "whatsapp_feedback_block": "*I have 30 years* → *I'm 30*\nIdade em inglês usa *to be*.",
  "correction_feedback": {
    "has_errors": true,
    "accuracy_score": 62,
    "errors": [
      { "original": "I have 30 years", "correction": "I'm 30", "rule_tag": "literal_translation",
        "explanation_pt": "Idade usa to be, não have." }
    ],
    "native_phrasing": "Hi! I'm Jero and I'm 30.",
    "cefr_demonstrated": "A1"
  },
  "new_vocab_items": [
    { "front_text": "years old", "back_text": "anos de idade", "example_sentence": "I'm 30 years old." }
  ]
}
```

Regras gerais: `reply_message` em inglês no nível do aluno e sempre terminando com pergunta ou gancho; `whatsapp_feedback_block` usa `*asteriscos*` para negrito e é string vazia quando a mensagem está ótima para o nível; até 3 itens de vocabulário; `rule_tag` vem de uma lista fechada (tempo verbal, preposição, falso cognato, tradução literal, registro, collocation e outros).

### 4.2 Diretrizes por nível

| Nível | Diretriz |
|---|---|
| Pré-A1 | Frases de 3 a 6 palavras, vocabulário básico. Acolhe respostas em português, traduz para inglês simples e pede repetição. Corrige **1 erro crítico** por vez, em português simples. |
| A1 | Frases diretas no presente e conectivos simples. Correção objetiva em português. |
| A2 | Passado e futuro, comparativos, superlativos e quantificadores. Aponta erros de passado e sugere expressões cotidianas naturais. |
| B1 | Opiniões, Present Perfect × Simple Past, modais, condicionais 0 e 1, passiva, phrasal verbs. Corrige traduções literais do português e preposições. |
| B2 | Trabalho e hipóteses: Past Perfect, condicionais 2 e 3, Reported Speech, Relative Clauses, conectivos formais. Exige naturalidade (collocations, phrasal verbs) mesmo com a gramática correta. |
| C1 | Registro executivo e acadêmico: inversões, Mixed Conditionals, subjuntivo. Explicações **100% em inglês**, focadas em nuance semântica e precisão lexical. |
| C2 | Par nativo culto: estilística, retórica, nuance. Critica micro-desvios de colocação, ritmo e naturalidade. |

### 4.3 Motor de ingestão (YouTube, NotebookLM, PDF, web)

Regra inegociável: **grounding estrito**. Só fatos presentes na fonte; cada exercício cita o trecho que o sustenta (`source_quote`). Só a linguagem é adaptada ao nível, nunca os fatos.

```json
{
  "lexical_assessment": { "estimated_source_cefr": "B1", "vocab_density_above_target_pct": 18,
                          "pre_study_note_pt": "Revise 'wake up' e 'get ready' antes." },
  "grounded_summary": "…",
  "lesson_payload": {
    "lesson_code": "A1-LIS-morning-routine", "title": "…", "objective": "…",
    "target_grammar": ["Simple Present"], "target_vocabulary": ["wake up"],
    "primary_skill": "LISTENING", "estimated_minutes": 8,
    "exercises": [ { "type": "multiple_choice", "prompt": "…", "options": ["…"], "answer": "…",
                     "explanation_pt": "…", "source_quote": "…" } ]
  },
  "flashcards": [ { "cefr_tag": "A1", "front_text": "wake up", "back_text": "acordar",
                    "example_sentence": "I wake up at six.", "ipa_phonetic": "/weɪk ʌp/" } ],
  "audio_overview_script": { "host_a_name": "Mia", "host_b_name": "Leo", "target_pace": "slow",
                             "dialogue_turns": [ { "speaker": "A", "text": "…" } ] }
}
```

Ritmo do debate: `slow` (Pré-A1/A1), `moderate` (A2/B1), `natural` (B2/C1), `fast` (C2). Os hosts discordam em pelo menos um ponto, sempre ancorados na fonte.

**Fontes:** links do YouTube são lidos pela legenda pública do vídeo; artigos da web são baixados e limpos no servidor. O NotebookLM não tem API pública: o aluno cola notas, resumos ou texto de PDF.

---

## 5. Banco de dados (Supabase / PostgreSQL)

Arquivo: `supabase/migrations/20261205000000_platform.sql` (idempotente, pode rodar mais de uma vez). Teste: `supabase/tests/rpc.check.mjs` (Postgres em memória via PGlite).

- **ENUMs:** `cefr_level` (PRE_A1…C2), `skill_domain`, `source_type`, `message_direction`, `media_kind`.
- **`set_updated_at()`** com trigger em todas as tabelas que têm `updated_at`.
- **Tabelas:** `users` (telefone E.164, fuso, nível atual, ofensiva), `cefr_modules` (matriz + marcos), `lessons`, `knowledge_sources`, `user_cefr_progress` (PK aluno+nível), `lesson_attempts`, `flashcards` (SM-2, único por aluno + `lower(front_text)`), `whatsapp_sessions` (uma aberta por aluno), `whatsapp_messages` (`provider_message_id` **único** para idempotência).
- **Seed:** os 7 módulos com todos os marcos e 4 lições iniciais do Pré-A1.
- **RLS:** aluno logado vê só o que é seu (`users.auth_user_id = auth.uid()`); módulos e lições publicadas são públicos; o n8n usa a `service_role`.

### `process_whatsapp_progress(...)` · uma transação por mensagem

1. Cria o aluno no primeiro contato e trava a linha (`FOR UPDATE`).
2. Abre ou reaproveita a sessão.
3. **Idempotência:** insere a mensagem INBOUND com `ON CONFLICT (provider_message_id) DO NOTHING`; se já existia, devolve `{"duplicate": true}` sem alterar nada.
4. Trava o progresso do nível atual (`FOR UPDATE`).
5. **Ofensiva** no fuso do aluno: mesmo dia mantém; dia seguinte soma 1; pulou um dia volta para 1; atualiza `longest_streak` e `last_study_date`.
6. **Médias móveis 85/15** de escrita (`p_accuracy_score`), clareza (`p_clarity_score`) e listening.
7. Soma minutos de fala; insere os novos flashcards (sem duplicar) e soma o vocabulário ativo.
8. Verifica os 5 marcos → `ready_for_final_exam` e status `EXAM_READY` (`exam_unlocked_now = true` na primeira vez).
9. Com os marcos e a nota mínima do exame → `PASSED`, **promove `users.current_cefr`** e abre o próximo módulo.
10. Grava a mensagem OUTBOUND e devolve um JSON com o progresso completo.

Testado: evento duplicado ignorado, expressão repetida (“Hello”/“hello”) não conta duas vezes, liberação do exame, promoção Pré-A1 → A1, ofensiva de 4 → 5 vindo de ontem, telefone inválido rejeitado.

---

## 6. Fluxo n8n · 10 nós

Arquivo para importar: `n8n/conversar-tutor.workflow.json` (gerado por `scripts/build-n8n.ts`).

| # | Nó | Função |
|---|---|---|
| 1 | Webhook POST `/webhook/conversar-tutor` | Recebe o evento do WhatsApp |
| 2 | Code · normalizar | Meta Cloud API ou Evolution API → `phone_e164`, `provider_message_id`, `media_kind` (TEXT/AUDIO), `raw_text`, dados do áudio |
| 3 | IF | Ignora `from_me = true`, telefone vazio e mídia não suportada |
| 4 | Postgres | Busca aluno, nível CEFR, módulo e progresso (devolve linha mesmo para aluno novo) |
| 5 | IF · é áudio? | Roteia: o ramo de áudio é transcrito e avaliado no nó 6 |
| 6 | Code · consolidar | Baixa o áudio, transcreve (endpoint compatível com OpenAI `/audio/transcriptions`, `verbose_json`), calcula a **clareza** pela confiança dos segmentos e monta o prompt com a diretriz do nível |
| 7 | LLM (HTTP → Gemini, endpoint compatível com OpenAI) | Executa o prompt com `response_format: json_object` |
| 8 | Code · parsear | Parse seguro com fallback, monta a mensagem final, extrai vocabulário e nota de acurácia |
| 9 | Postgres · RPC | `process_whatsapp_progress`: salva INBOUND e OUTBOUND, flashcards, ofensiva, médias, exame e promoção |
| 10 | HTTP Request | Envia a resposta; acrescenta aviso de **exame liberado** ou **subiu de nível** e a ofensiva; duplicatas não reenviam |

**Variáveis no n8n:** `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `LLM_API_KEY` (chave do Google AI Studio), `LLM_BASE_URL` (opcional), `TUTOR_MODEL` (opcional), `STT_API_KEY`, `STT_BASE_URL`, `STT_MODEL`. **Credencial:** Postgres do Supabase com a service role (id `SUPABASE_PG`).

---

## 7. Plano diário · Pré-A1 na rotina corrida (≈ 30 min)

| Quando | Tempo | Onde | O que fazer |
|---|---|---|---|
| Manhã | 5 min | WhatsApp | Responder à pílula do dia com uma frase curta (texto ou áudio). Travou? Escreva em português, peça ajuda e repita a versão em inglês do tutor. |
| Intervalo | 7 min | App · Estudar | Revisar os flashcards do dia e fazer um shadowing de uma frase curta (lento → natural → gravar). |
| Tarde | 8 min | YouTube + Hub | Um vídeo curto de tema familiar; gerar glossário e exercícios no hub. |
| Noite | 10 min | NotebookLM + Hub | Colar as frases, resumos e anotações do dia, fazer os exercícios e fechar a ofensiva. |

**Regra de consistência:** nos dias muito corridos, 3 a 5 minutos no WhatsApp bastam para não quebrar a ofensiva.

**Metas das primeiras semanas no Pré-A1:** 10 cartões novos por dia (o SRS ajusta pela retenção), 1 a 2 minutos de fala por dia. Nesse ritmo, os 30 minutos de speaking e as 350 palavras do Pré-A1 levam cerca de 5 a 6 semanas.

---

## 8. Design

- Minimalista: muito respiro, uma cor de destaque, cartões com borda discreta, tipografia Geist em hierarquia clara (eyebrow → título → texto).
- Tema claro e escuro de alto contraste (preferência do sistema + botão), sem piscar ao carregar.
- Parallax suave no Hero, na trilha CEFR e nos painéis de estudo com `transform: translate3d` + `will-change: transform`, um `requestAnimationFrame` por quadro, **desligado com `prefers-reduced-motion`**.
- Mobile: barra inferior com 4 abas; desktop: navegação no topo.
- Estados claros de carregamento (skeletons), vazio (“Tudo revisado por hoje”, “Nenhuma aula ainda”) e erro (mensagens em português).

---

## 9. Como rodar e configurar

```bash
npm install
cp .env.example .env.local   # AI_GATEWAY_API_KEY para a IA local
npm run dev
npm test                     # simulação do teste de nível
npx tsx scripts/build-n8n.ts # regenera o fluxo do n8n
```

Para ativar o banco: crie um projeto Supabase, rode as duas migrações em `supabase/migrations/`, importe o fluxo no n8n e configure as variáveis da seção 6.

## 10. Próximos passos

1. Login (Supabase Auth) e sincronização do `localStorage` com as tabelas.
2. Endpoint `/api/progress` para o app chamar a mesma RPC.
3. Áudio do debate com vozes neurais (ElevenLabs ou OpenAI TTS) no lugar da voz do navegador.
4. Banco de exames maior por nível (hoje 6 a 8 questões por exame).

---

## Professores nativos animados

Cada idioma tem pelo menos um professor (inglês e espanhol têm dois, para escolher o sotaque): Emma (Chicago) e Oliver (Londres), Lucía (Madri) e Mateo (Cidade do México), Camille (Paris), Giulia (Roma), Lukas (Berlim), Yuki (Tóquio), Min-jun (Seul) e Lin (Pequim). São personagens originais desenhados em SVG (`src/components/tutor/Character.tsx`), sem imagens: respiram, piscam, mexem a boca enquanto a voz toca, inclinam a cabeça quando ouvem e reagem a acertos e erros.

| Onde | O que o professor faz |
|---|---|
| `/professores` | Apresentação, voz de cada um e escolha por idioma (sincroniza entre aparelhos) |
| `/inicio` | Cumprimenta, diz o que revisar e qual aula vem a seguir |
| `/curso` e aulas | Explica cada uma das 5 etapas, comemora o fim da aula |
| Exercícios | Reage a cada resposta, fala a resposta certa e explica o erro |
| Fala e escrita | Repete devagar quando falta palavra; lê a correção e a versão natural |
| `/conversar` | Assume o papel no cenário escolhido; a IA responde como esse professor (`persona` no prompt) |

Dados dos professores: `src/lib/tutors.ts`. Voz: Web Speech API com o sotaque do professor (`en-US`, `en-GB`, `es-ES`, `es-MX`…), escolhendo voz masculina ou feminina quando o sistema oferece.

**Cobertura garantida:** toda unidade de todos os 8 idiomas tem cena animada e cenário de conversa. O teste `src/lib/content/__tests__/coverage.test.ts` falha se algum idioma ficar com uma unidade incompleta.

---

## Caderno de erros (`/erros`)

Cada resposta errada em exercícios e simulados, e cada correção da IA na conversa, na escrita e na fala livre, vira uma entrada do caderno (`src/lib/learn/mistakes.ts`).

- **Revisão espaçada:** o erro volta 1, 3 e 7 dias depois de cada acerto e é dominado no 4º acerto seguido. Errar de novo volta ao começo.
- **Treino:** erros de exercício repetem a mesma questão; correções da IA viram "reescreva do jeito certo" ou "monte a frase" com a frase do próprio aluno.
- **Padrões:** os erros são agrupados por assunto, com link para mais questões do banco quando o assunto existe lá.
- **Memória do professor:** a conversa envia até 5 erros recorrentes (`focus` em `/api/tutor`) para o professor puxar esses pontos.
- **Sincronização:** faz parte do perfil do idioma; ao juntar dois aparelhos vale a versão mais recente de cada erro. Limite de 250 entradas.
