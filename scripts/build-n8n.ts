/**
 * Generates n8n/whatsapp-tutor.workflow.json from the same prompts and
 * contracts the app uses.  Run:  npx tsx scripts/build-n8n.ts
 */
import { writeFileSync } from "node:fs";
import { z } from "zod";
import { TUTOR_LEVEL_GUIDELINES } from "../src/lib/ai/prompts";
import { TutorReply } from "../src/lib/ai/contracts";

const tutorJsonSchema = JSON.stringify(z.toJSONSchema(TutorReply));

const normalize = String.raw`// 2. Normalizes WhatsApp Cloud API (Meta) and Evolution API payloads.
const out = [];
for (const item of $input.all()) {
  const b = item.json.body ?? item.json;
  let n = null;
  // Meta WhatsApp Cloud API
  const msg = b?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (msg) {
    const contact = b.entry[0].changes[0].value.contacts?.[0];
    n = {
      phone_e164: msg.from ? '+' + String(msg.from).replace(/\D/g, '') : '',
      provider_message_id: msg.id,
      media_kind: msg.type === 'audio' ? 'AUDIO' : msg.type === 'text' ? 'TEXT' : 'OTHER',
      raw_text: msg.text?.body ?? '',
      audio: msg.audio ? { media_id: msg.audio.id, mime_type: msg.audio.mime_type, url: null, seconds: null } : null,
      from_me: false,
      full_name: contact?.profile?.name ?? null,
      provider: 'meta',
    };
  }
  // Evolution API (Baileys)
  if (!n && b?.data?.key) {
    const d = b.data;
    const jid = d.key.remoteJid ?? '';
    const audio = d.message?.audioMessage;
    n = {
      phone_e164: jid.includes('@s.whatsapp.net') ? '+' + jid.split('@')[0].replace(/\D/g, '') : '',
      provider_message_id: d.key.id,
      media_kind: audio ? 'AUDIO' : (d.message?.conversation || d.message?.extendedTextMessage) ? 'TEXT' : 'OTHER',
      raw_text: d.message?.conversation ?? d.message?.extendedTextMessage?.text ?? '',
      audio: audio ? { media_id: null, mime_type: audio.mimetype, url: d.message?.mediaUrl ?? audio.url ?? null, base64: d.message?.base64 ?? null, seconds: audio.seconds ?? null } : null,
      from_me: Boolean(d.key.fromMe),
      full_name: d.pushName ?? null,
      provider: 'evolution',
    };
  }
  out.push({ json: n ?? { phone_e164: '', from_me: true, ignored_reason: 'unsupported payload' } });
}
return out;`;

const consolidate = String.raw`// 6. Consolidates learner input, transcribes audio and injects the CEFR guideline.
const GUIDELINES = ${JSON.stringify(TUTOR_LEVEL_GUIDELINES, null, 2)};
const msg = $('2. Normalizar payload').first().json;
const ctx = $('4. Buscar aluno e progresso').first().json;
const level = ctx.current_cefr || 'PRE_A1';

let text = msg.raw_text || '';
let transcript = null, clarity = null, seconds = 0;

if (msg.media_kind === 'AUDIO') {
  // a) baixa o áudio (Meta precisa de 2 chamadas; Evolution já manda URL ou base64)
  let audioBuffer;
  if (msg.provider === 'meta') {
    const meta = await this.helpers.httpRequest({
      url: 'https://graph.facebook.com/v21.0/' + msg.audio.media_id,
      headers: { Authorization: 'Bearer ' + $env.WHATSAPP_TOKEN }, json: true,
    });
    audioBuffer = await this.helpers.httpRequest({
      url: meta.url, headers: { Authorization: 'Bearer ' + $env.WHATSAPP_TOKEN }, encoding: 'arraybuffer',
    });
  } else if (msg.audio.base64) {
    audioBuffer = Buffer.from(msg.audio.base64, 'base64');
  } else {
    audioBuffer = await this.helpers.httpRequest({ url: msg.audio.url, encoding: 'arraybuffer' });
  }
  // b) transcreve (endpoint compatível com OpenAI /audio/transcriptions, verbose_json traz confiança por segmento)
  const form = new FormData();
  form.append('file', new Blob([audioBuffer], { type: msg.audio.mime_type || 'audio/ogg' }), 'audio.ogg');
  form.append('model', $env.STT_MODEL || 'whisper-1');
  form.append('language', 'en');
  form.append('response_format', 'verbose_json');
  const stt = await this.helpers.httpRequest({
    method: 'POST', url: ($env.STT_BASE_URL || 'https://api.openai.com/v1') + '/audio/transcriptions',
    headers: { Authorization: 'Bearer ' + $env.STT_API_KEY }, body: form, json: true,
  });
  transcript = (stt.text || '').trim();
  text = transcript;
  seconds = Number(stt.duration || msg.audio.seconds || 0);
  // c) clareza fonética: média da probabilidade dos segmentos, penalizando trechos sem fala
  const segs = stt.segments || [];
  if (segs.length) {
    const avg = segs.reduce((a, s) => a + Math.exp(s.avg_logprob ?? -1) * (1 - (s.no_speech_prob ?? 0)), 0) / segs.length;
    clarity = Math.max(0, Math.min(100, Math.round(avg * 1000) / 10));
  }
}

const system = [
  'You are Fluente, a warm and demanding English tutor for Brazilian learners.',
  'The learner current CEFR level is ' + level + '. Level guideline: ' + GUIDELINES[level],
  'Channel: WhatsApp micro-conversation. Keep reply_message under 280 characters. Use *asterisks* for bold in whatsapp_feedback_block; no markdown headers.',
  'If the input is an audio transcript, ignore punctuation/capitalisation and evaluate grammar and word choice only.',
  'reply_message must be in English at the learner level and must end with a question or a hook.',
  'whatsapp_feedback_block must be an empty string when the message is great for the level.',
  'new_vocab_items: up to 3 useful chunks, collocations or phrasal verbs from this exchange.',
  'cefr_demonstrated: the level this single message demonstrates.',
  'Respond ONLY with a JSON object matching this JSON Schema: ' + ${JSON.stringify(tutorJsonSchema)},
].join('\n');

return [{ json: {
  ...msg, level, text, transcript, clarity_score: clarity, speaking_seconds: seconds,
  context: ctx, system,
  user_content: (msg.media_kind === 'AUDIO' ? '[audio transcript] ' : '') + (text || '(empty message)'),
} }];`;

const parse = String.raw`// 8. Parses the LLM JSON safely and builds the WhatsApp message.
const input = $('6. Consolidar entrada + diretriz CEFR').first().json;
const raw = $json.choices?.[0]?.message?.content ?? '';
let ai;
try {
  ai = JSON.parse(raw.replace(/^\s*\x60\x60\x60(?:json)?/i, '').replace(/\x60\x60\x60\s*$/, ''));
} catch (e) {
  ai = null;
}
const fallback = {
  reply_message: "Sorry, I didn't get that. Can you say it again in a short sentence?",
  whatsapp_feedback_block: '',
  correction_feedback: { has_errors: false, accuracy_score: null, errors: [], native_phrasing: '', cefr_demonstrated: input.level },
  new_vocab_items: [],
};
if (!ai || typeof ai.reply_message !== 'string') ai = fallback;

const acc = Number(ai.correction_feedback?.accuracy_score);
const accuracy = Number.isFinite(acc) ? Math.max(0, Math.min(100, acc)) : null;
const vocab = (Array.isArray(ai.new_vocab_items) ? ai.new_vocab_items : [])
  .filter(v => v && v.front_text && v.back_text).slice(0, 3);

let outbound = ai.reply_message.trim();
if (ai.whatsapp_feedback_block && ai.whatsapp_feedback_block.trim()) {
  outbound += '\n\n' + ai.whatsapp_feedback_block.trim();
}
if (vocab.length) {
  outbound += '\n\n📌 ' + vocab.map(v => '*' + v.front_text + '* = ' + v.back_text).join(' · ');
}

return [{ json: {
  phone_e164: input.phone_e164,
  provider_message_id: input.provider_message_id,
  media_kind: input.media_kind === 'AUDIO' ? 'AUDIO' : 'TEXT',
  inbound_text: input.raw_text || null,
  transcript: input.transcript,
  full_name: input.full_name,
  outbound_text: outbound,
  ai_payload: ai,
  accuracy_score: accuracy,
  clarity_score: input.clarity_score,
  speaking_seconds: input.speaking_seconds || 0,
  new_vocab: vocab,
} }];`;

const PG = { postgres: { id: "SUPABASE_PG", name: "Supabase Postgres (service role)" } };

const nodes = [
  {
    id: "n1", name: "1. Webhook WhatsApp", type: "n8n-nodes-base.webhook", typeVersion: 2, position: [0, 300],
    webhookId: "whatsapp-tutor",
    parameters: { httpMethod: "POST", path: "whatsapp-tutor", responseMode: "onReceived", options: {} },
  },
  {
    id: "n2", name: "2. Normalizar payload", type: "n8n-nodes-base.code", typeVersion: 2, position: [220, 300],
    parameters: { jsCode: normalize },
  },
  {
    id: "n3", name: "3. Ignorar from_me ou sem telefone", type: "n8n-nodes-base.if", typeVersion: 2, position: [440, 300],
    parameters: {
      conditions: {
        options: { caseSensitive: true, typeValidation: "loose" },
        combinator: "and",
        conditions: [
          { id: "c1", leftValue: "={{ $json.from_me }}", rightValue: false, operator: { type: "boolean", operation: "false", singleValue: true } },
          { id: "c2", leftValue: "={{ $json.phone_e164 }}", rightValue: "", operator: { type: "string", operation: "notEmpty", singleValue: true } },
          { id: "c3", leftValue: "={{ $json.media_kind }}", rightValue: "OTHER", operator: { type: "string", operation: "notEquals" } },
        ],
      },
      options: {},
    },
  },
  {
    id: "n4", name: "4. Buscar aluno e progresso", type: "n8n-nodes-base.postgres", typeVersion: 2.5, position: [660, 280],
    alwaysOutputData: true, credentials: PG,
    parameters: {
      operation: "executeQuery",
      query: `select p.phone as phone_e164,
       u.id as user_id,
       coalesce(u.current_cefr, 'PRE_A1')::text as current_cefr,
       coalesce(u.streak_days, 0) as streak_days,
       m.name as module_name, m.grammar_topics, m.themes,
       pr.active_words, pr.writing_accuracy, pr.listening_accuracy, pr.phonetic_clarity,
       pr.speaking_minutes, pr.ready_for_final_exam, pr.status
  from (select $1::text as phone) p
  left join public.users u on u.phone_e164 = p.phone
  left join public.cefr_modules m on m.level = coalesce(u.current_cefr, 'PRE_A1')
  left join public.user_cefr_progress pr on pr.user_id = u.id and pr.cefr = u.current_cefr;`,
      options: { queryReplacement: "={{ $json.phone_e164 }}" },
    },
  },
  {
    id: "n5", name: "5. É áudio?", type: "n8n-nodes-base.if", typeVersion: 2, position: [880, 280],
    parameters: {
      conditions: {
        options: { caseSensitive: true, typeValidation: "strict" },
        combinator: "and",
        conditions: [
          { id: "a1", leftValue: "={{ $('2. Normalizar payload').first().json.media_kind }}", rightValue: "AUDIO", operator: { type: "string", operation: "equals" } },
        ],
      },
      options: {},
    },
    notes: "true → nó 6 transcreve e mede a clareza fonética; false → nó 6 usa o texto direto.",
  },
  {
    id: "n6", name: "6. Consolidar entrada + diretriz CEFR", type: "n8n-nodes-base.code", typeVersion: 2, position: [1100, 280],
    parameters: { jsCode: consolidate },
  },
  {
    id: "n7", name: "7. LLM Tutor (AI Gateway)", type: "n8n-nodes-base.httpRequest", typeVersion: 4.2, position: [1320, 280],
    parameters: {
      method: "POST",
      url: "={{ $env.LLM_BASE_URL || 'https://ai-gateway.vercel.sh/v1' }}/chat/completions",
      sendHeaders: true,
      headerParameters: { parameters: [{ name: "Authorization", value: "=Bearer {{ $env.LLM_API_KEY }}" }] },
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ JSON.stringify({
  model: $env.TUTOR_MODEL || 'anthropic/claude-sonnet-5-5',
  temperature: 0.4,
  response_format: { type: 'json_object' },
  messages: [
    { role: 'system', content: $json.system },
    { role: 'user', content: $json.user_content }
  ]
}) }}`,
      options: { timeout: 60000 },
    },
  },
  {
    id: "n8", name: "8. Parsear JSON e montar mensagem", type: "n8n-nodes-base.code", typeVersion: 2, position: [1540, 280],
    parameters: { jsCode: parse },
  },
  {
    id: "n9", name: "9. Salvar mensagens, flashcards e progresso", type: "n8n-nodes-base.postgres", typeVersion: 2.5, position: [1760, 280],
    credentials: PG,
    parameters: {
      operation: "executeQuery",
      query: `select public.process_whatsapp_progress(
  p_phone               => $1::text,
  p_provider_message_id => $2::text,
  p_media_kind          => $3::public.media_kind,
  p_inbound_text        => nullif($4, ''),
  p_transcript          => nullif($5, ''),
  p_outbound_text       => $6::text,
  p_ai_payload          => $7::jsonb,
  p_accuracy_score      => nullif($8, '')::numeric,
  p_clarity_score       => nullif($9, '')::numeric,
  p_speaking_seconds    => coalesce(nullif($10, '')::numeric, 0),
  p_new_vocab           => $11::jsonb,
  p_full_name           => nullif($12, '')
) as result;`,
      options: {
        queryReplacement:
          "={{ [$json.phone_e164, $json.provider_message_id, $json.media_kind, $json.inbound_text ?? '', $json.transcript ?? '', $json.outbound_text, JSON.stringify($json.ai_payload), $json.accuracy_score ?? '', $json.clarity_score ?? '', $json.speaking_seconds ?? '', JSON.stringify($json.new_vocab), $json.full_name ?? ''] }}",
      },
    },
    notes: "Tudo numa transação: INBOUND + OUTBOUND em whatsapp_messages, flashcards, streak, médias 85/15, exame e promoção.",
  },
  {
    id: "n10", name: "10. Enviar resposta no WhatsApp", type: "n8n-nodes-base.httpRequest", typeVersion: 4.2, position: [1980, 280],
    parameters: {
      method: "POST",
      url: "=https://graph.facebook.com/v21.0/{{ $env.WHATSAPP_PHONE_NUMBER_ID }}/messages",
      sendHeaders: true,
      headerParameters: { parameters: [{ name: "Authorization", value: "=Bearer {{ $env.WHATSAPP_TOKEN }}" }] },
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ (() => {
  const r = $json.result;
  if (r.duplicate) return JSON.stringify({ skip: true });
  const msg = $('8. Parsear JSON e montar mensagem').first().json;
  let text = msg.outbound_text;
  if (r.exam_unlocked_now) text += '\\n\\n🎯 *Exame final do ' + r.current_cefr + ' liberado!* Abra o app para fazer.';
  if (r.promoted) text += '\\n\\n🏆 *Parabéns! Você subiu para o ' + r.current_cefr + '.* Novo módulo desbloqueado.';
  text += '\\n\\n🔥 ' + r.streak_days + (r.streak_days === 1 ? ' dia' : ' dias') + ' de ofensiva';
  return JSON.stringify({ messaging_product: 'whatsapp', to: msg.phone_e164.replace('+', ''), type: 'text', text: { preview_url: false, body: text } });
})() }}`,
      options: {},
    },
    notes: "Para Evolution API troque a URL por {EVOLUTION_URL}/message/sendText/{instance} e o corpo por { number, text }. Duplicatas (result.duplicate) não reenviam nada.",
  },
];

const connections = {
  "1. Webhook WhatsApp": { main: [[{ node: "2. Normalizar payload", type: "main", index: 0 }]] },
  "2. Normalizar payload": { main: [[{ node: "3. Ignorar from_me ou sem telefone", type: "main", index: 0 }]] },
  "3. Ignorar from_me ou sem telefone": { main: [[{ node: "4. Buscar aluno e progresso", type: "main", index: 0 }], []] },
  "4. Buscar aluno e progresso": { main: [[{ node: "5. É áudio?", type: "main", index: 0 }]] },
  "5. É áudio?": {
    main: [
      [{ node: "6. Consolidar entrada + diretriz CEFR", type: "main", index: 0 }],
      [{ node: "6. Consolidar entrada + diretriz CEFR", type: "main", index: 0 }],
    ],
  },
  "6. Consolidar entrada + diretriz CEFR": { main: [[{ node: "7. LLM Tutor (AI Gateway)", type: "main", index: 0 }]] },
  "7. LLM Tutor (AI Gateway)": { main: [[{ node: "8. Parsear JSON e montar mensagem", type: "main", index: 0 }]] },
  "8. Parsear JSON e montar mensagem": { main: [[{ node: "9. Salvar mensagens, flashcards e progresso", type: "main", index: 0 }]] },
  "9. Salvar mensagens, flashcards e progresso": { main: [[{ node: "10. Enviar resposta no WhatsApp", type: "main", index: 0 }]] },
};

const workflow = {
  name: "Fluente · WhatsApp Tutor",
  nodes,
  connections,
  settings: { executionOrder: "v1" },
  pinData: {},
  meta: { templateCredsSetupCompleted: false },
};

writeFileSync(new URL("../n8n/whatsapp-tutor.workflow.json", import.meta.url), JSON.stringify(workflow, null, 2) + "\n");
console.log(`n8n workflow written with ${nodes.length} nodes`);
