-- ════════════════════════════════════════════════════════════════════════
-- Fluente · plataforma de inglês Pré-A1 → C2
-- Schema completo: tipos, tabelas, RLS, seed da matriz CEFR e a RPC
-- process_whatsapp_progress (chamada pelo n8n com a service_role key).
-- ════════════════════════════════════════════════════════════════════════


-- ───────────── Tipos ─────────────
do $$ begin
  create type public.cefr_level as enum ('PRE_A1','A1','A2','B1','B2','C1','C2');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.skill_domain as enum
    ('PHONETICS','VOCABULARY','GRAMMAR','READING','LISTENING','WRITING','SPEAKING','ASSESSMENT');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.source_type as enum ('YOUTUBE','NOTEBOOKLM','WEB','PDF','INTERNAL');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.message_direction as enum ('INBOUND','OUTBOUND');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_kind as enum ('TEXT','AUDIO','IMAGE','OTHER');
exception when duplicate_object then null; end $$;

-- ───────────── updated_at automático ─────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ───────────── Tabelas ─────────────
create table if not exists public.users (
  id                 uuid primary key default gen_random_uuid(),
  auth_user_id       uuid unique,                       -- auth.users.id quando o aluno tem login no app
  full_name          text,
  phone_e164         text unique check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  timezone           text not null default 'America/Sao_Paulo',
  native_language    text not null default 'pt-BR',
  target_language    text not null default 'en',
  current_cefr       public.cefr_level not null default 'PRE_A1',
  daily_goal_minutes smallint not null default 30 check (daily_goal_minutes between 5 and 240),
  streak_days        integer not null default 0,
  longest_streak     integer not null default 0,
  last_study_date    date,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.cefr_modules (
  level                 public.cefr_level primary key,
  position              smallint not null unique,
  name                  text not null,
  tagline               text not null,
  grammar_topics        text[] not null,
  themes                text[] not null,
  min_active_words      integer not null,
  min_writing_pct       numeric(5,2) not null,
  min_listening_pct     numeric(5,2) not null,
  min_speaking_minutes  integer not null,
  min_clarity_pct       numeric(5,2) not null,
  min_exam_pct          numeric(5,2) not null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists public.knowledge_sources (
  id                              uuid primary key default gen_random_uuid(),
  user_id                         uuid references public.users (id) on delete cascade, -- null = conteúdo global
  source_type                     public.source_type not null,
  url                             text,
  title                           text not null,
  raw_text                        text,            -- transcrição do YouTube, texto do PDF ou anotações
  target_cefr                     public.cefr_level not null,
  estimated_source_cefr           public.cefr_level,
  vocab_density_above_target_pct  numeric(5,2),
  pre_study_note_pt               text,
  grounded_summary                text,
  audio_overview_script           jsonb,
  ingestion_payload               jsonb,          -- saída completa do motor de ingestão
  created_at                      timestamptz not null default now(),
  updated_at                      timestamptz not null default now()
);

create table if not exists public.lessons (
  id                 uuid primary key default gen_random_uuid(),
  lesson_code        text not null unique,
  cefr               public.cefr_level not null references public.cefr_modules (level),
  title              text not null,
  objective          text not null,
  primary_skill      public.skill_domain not null,
  target_grammar     text[] not null default '{}',
  target_vocabulary  text[] not null default '{}',
  estimated_minutes  smallint not null default 7 check (estimated_minutes between 1 and 90),
  exercises          jsonb not null default '[]'::jsonb,
  source_id          uuid references public.knowledge_sources (id) on delete set null,
  is_published       boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.user_cefr_progress (
  user_id               uuid not null references public.users (id) on delete cascade,
  cefr                  public.cefr_level not null references public.cefr_modules (level),
  status                text not null default 'IN_PROGRESS'
                        check (status in ('LOCKED','IN_PROGRESS','EXAM_READY','PASSED')),
  active_words          integer not null default 0,
  writing_accuracy      numeric(5,2),              -- média móvel ponderada (85/15)
  listening_accuracy    numeric(5,2),
  phonetic_clarity      numeric(5,2),
  speaking_minutes      numeric(10,2) not null default 0,
  interactions          integer not null default 0,
  ready_for_final_exam  boolean not null default false,
  final_exam_score      numeric(5,2),
  final_exam_passed_at  timestamptz,
  started_at            timestamptz not null default now(),
  completed_at          timestamptz,
  updated_at            timestamptz not null default now(),
  primary key (user_id, cefr)
);

create table if not exists public.lesson_attempts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.users (id) on delete cascade,
  lesson_id         uuid references public.lessons (id) on delete set null,
  cefr              public.cefr_level not null,
  skill             public.skill_domain not null,
  score_pct         numeric(5,2) not null check (score_pct between 0 and 100),
  duration_seconds  integer not null default 0,
  answers           jsonb not null default '[]'::jsonb,
  is_final_exam     boolean not null default false,
  created_at        timestamptz not null default now()
);

create table if not exists public.flashcards (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.users (id) on delete cascade,
  cefr              public.cefr_level not null,
  front_text        text not null,
  back_text         text not null,
  example_sentence  text,
  ipa_phonetic      text,
  origin            text not null default 'MANUAL'
                    check (origin in ('WHATSAPP','LESSON','INGEST','MANUAL')),
  source_id         uuid references public.knowledge_sources (id) on delete set null,
  -- SRS (SM-2 adaptado)
  ease_factor       numeric(4,2) not null default 2.50,
  interval_days     integer not null default 0,
  repetitions       integer not null default 0,
  lapses            integer not null default 0,
  reviews           integer not null default 0,
  correct_reviews   integer not null default 0,
  due_at            timestamptz not null default now(),
  last_reviewed_at  timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.whatsapp_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.users (id) on delete cascade,
  phone_e164       text not null,
  is_open          boolean not null default true,
  message_count    integer not null default 0,
  context          jsonb not null default '{}'::jsonb,   -- últimos turnos, tema da pílula do dia
  started_at       timestamptz not null default now(),
  last_message_at  timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists public.whatsapp_messages (
  id                      uuid primary key default gen_random_uuid(),
  session_id              uuid not null references public.whatsapp_sessions (id) on delete cascade,
  user_id                 uuid not null references public.users (id) on delete cascade,
  provider_message_id     text unique,                    -- idempotência: o mesmo evento nunca é processado 2x
  direction               public.message_direction not null,
  media_kind              public.media_kind not null default 'TEXT',
  body                    text,
  transcript              text,
  audio_duration_seconds  numeric(8,2),
  accuracy_score          numeric(5,2),
  clarity_score           numeric(5,2),
  ai_payload              jsonb,
  created_at              timestamptz not null default now()
);

-- ───────────── Índices ─────────────
create unique index if not exists flashcards_user_front_uq on public.flashcards (user_id, lower(front_text));
create index if not exists flashcards_due_idx           on public.flashcards (user_id, due_at);
create index if not exists lessons_cefr_idx             on public.lessons (cefr, primary_skill) where is_published;
create index if not exists lesson_attempts_user_idx     on public.lesson_attempts (user_id, created_at desc);
create index if not exists knowledge_sources_user_idx   on public.knowledge_sources (user_id, created_at desc);
create unique index if not exists whatsapp_sessions_open_uq on public.whatsapp_sessions (user_id) where is_open;
create index if not exists whatsapp_messages_session_idx on public.whatsapp_messages (session_id, created_at);

-- ───────────── Triggers updated_at ─────────────
do $$
declare t text;
begin
  foreach t in array array['users','cefr_modules','knowledge_sources','lessons','user_cefr_progress','flashcards','whatsapp_sessions']
  loop
    execute format('drop trigger if exists trg_%1$s_updated_at on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated_at before update on public.%1$s
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ───────────── Seed: matriz Pré-A1 → C2 ─────────────
insert into public.cefr_modules
  (level, position, name, tagline, grammar_topics, themes,
   min_active_words, min_writing_pct, min_listening_pct, min_speaking_minutes, min_clarity_pct, min_exam_pct)
values
  ('PRE_A1', 0, 'Zero absoluto', 'Os sons, as palavras e as frases que você usa todo dia.',
   array['Alfabeto e fonética','Pronomes pessoais','To Be no presente','Artigos a, an, the','Plurais','This / That','Números, horas e datas','Perguntas com What, Where, Who'],
   array['Apresentar-se','Família','Casa','Comida','Horários'], 350, 0, 75, 30, 80, 80),
  ('A1', 1, 'Iniciante', 'Rotina, lugares e o que você sabe fazer.',
   array['Simple Present','Present Continuous','There is / There are','Preposições in, on, at','Modal Can','Possessivos e ''s'],
   array['Rotina','Cidade','Compras','Trabalho simples','Tempo livre'], 800, 75, 75, 120, 80, 80),
  ('A2', 2, 'Básico', 'Contar o que aconteceu e combinar o que vai acontecer.',
   array['Simple Past regular e irregular','Past Continuous','Conectivos','Going to e Will','Comparativos e superlativos','Some, any, much, many'],
   array['Viagens','Experiências','Planos','Saúde','Restaurante'], 1500, 78, 78, 300, 82, 80),
  ('B1', 3, 'Intermediário', 'Opinar, resolver imprevistos e se virar sozinho.',
   array['Present Perfect vs Simple Past','Must, have to, should','Condicionais 0 e 1','Voz passiva básica','Phrasal verbs essenciais'],
   array['Opiniões','Trabalho','Problemas e soluções','Notícias','Tecnologia'], 3000, 80, 75, 720, 83, 82),
  ('B2', 4, 'Intermediário avançado', 'Reuniões, hipóteses e conversas sem travar.',
   array['Past Perfect','Futuros contínuo e perfeito','Condicionais 2 e 3','Reported Speech','Relative Clauses','Conectivos formais'],
   array['Reuniões','Entrevistas','Negociação','Ciência','Cultura'], 5000, 82, 80, 1500, 85, 85),
  ('C1', 5, 'Avançado', 'Precisão, registro e nuance no trabalho e na academia.',
   array['Inversões enfáticas','Mixed Conditionals','Subjuntivo','Collocations','Expressões idiomáticas','Nuances de registro'],
   array['Apresentações executivas','Artigos acadêmicos','Liderança','Debate','Mídia'], 8500, 88, 90, 2700, 88, 85),
  ('C2', 6, 'Proficiente', 'Estilo, retórica e domínio de nativo culto.',
   array['Estilística','Retórica','Figuras de linguagem','Precisão gramatical absoluta','Regionalismos, gírias e jargões','Argumentação persuasiva'],
   array['Literatura','Discurso público','Humor e ironia','Jargão técnico','Persuasão'], 12000, 93, 92, 4200, 92, 88)
on conflict (level) do update set
  position = excluded.position, name = excluded.name, tagline = excluded.tagline,
  grammar_topics = excluded.grammar_topics, themes = excluded.themes,
  min_active_words = excluded.min_active_words, min_writing_pct = excluded.min_writing_pct,
  min_listening_pct = excluded.min_listening_pct, min_speaking_minutes = excluded.min_speaking_minutes,
  min_clarity_pct = excluded.min_clarity_pct, min_exam_pct = excluded.min_exam_pct;

-- Lições iniciais (uma por frente no Pré-A1; o motor de ingestão gera as demais)
insert into public.lessons (lesson_code, cefr, title, objective, primary_skill, target_grammar, target_vocabulary, estimated_minutes, exercises)
values
  ('PRE_A1-PHON-01', 'PRE_A1', 'Os sons do alfabeto', 'Soletrar o próprio nome e entender soletrações.', 'PHONETICS',
   array['Alfabeto e fonética'], array['spell','letter','name'], 7,
   '[{"type":"shadowing","prompt":"My name is Ana. A-N-A."},{"type":"dictation","audio_text":"B-R-A-Z-I-L","answer":"BRAZIL"}]'),
  ('PRE_A1-GRAM-01', 'PRE_A1', 'I am, you are', 'Apresentar-se com o verbo To Be.', 'GRAMMAR',
   array['To Be no presente','Pronomes pessoais'], array['I am','you are','from'], 7,
   '[{"type":"gap_fill","prompt":"I ___ from Brazil.","answer":"am"},{"type":"gap_fill","prompt":"She ___ a nurse.","answer":"is"}]'),
  ('PRE_A1-VOC-01', 'PRE_A1', 'Números e horas', 'Dizer e entender horários do dia a dia.', 'VOCABULARY',
   array['Números, horas e datas'], array['o''clock','half past','quarter to'], 7,
   '[{"type":"listening_choice","audio_text":"It is half past seven.","options":["7:30","7:15","6:30"],"answer":0}]'),
  ('PRE_A1-SPK-01', 'PRE_A1', 'Where are you from?', 'Responder às 3 perguntas mais comuns ao conhecer alguém.', 'SPEAKING',
   array['Perguntas com What, Where, Who'], array['What is your name?','Where are you from?','Who is this?'], 5,
   '[{"type":"roleplay","scenario":"Primeiro dia no curso","turns":3}]')
on conflict (lesson_code) do nothing;

-- ───────────── RPC: progresso vindo do WhatsApp ─────────────
-- Chamada pelo n8n (nó 9) uma vez por mensagem recebida. Tudo numa transação:
--   1. idempotência por provider_message_id
--   2. bloqueio FOR UPDATE do aluno e do progresso do nível atual
--   3. streak_days / last_study_date no fuso do aluno
--   4. média móvel 85% histórico + 15% nova interação (escrita e pronúncia)
--   5. soma de minutos de fala e vocabulário ativo (flashcards novos)
--   6. ready_for_final_exam e promoção automática + desbloqueio do próximo módulo
create or replace function public.process_whatsapp_progress(
  p_phone                text,
  p_provider_message_id  text,
  p_media_kind           public.media_kind default 'TEXT',
  p_inbound_text         text default null,
  p_transcript           text default null,
  p_outbound_text        text default null,
  p_ai_payload           jsonb default null,
  p_accuracy_score       numeric default null,   -- 0..100, acurácia da escrita/fala na interação
  p_clarity_score        numeric default null,   -- 0..100, clareza fonética (só áudio)
  p_listening_score      numeric default null,   -- 0..100, quando a interação mediu compreensão
  p_speaking_seconds     numeric default 0,
  p_new_vocab            jsonb default '[]'::jsonb,  -- [{front_text, back_text, example_sentence, ipa_phonetic?}]
  p_final_exam_score     numeric default null,
  p_full_name            text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user        public.users%rowtype;
  v_prog        public.user_cefr_progress%rowtype;
  v_mod         public.cefr_modules%rowtype;
  v_session_id  uuid;
  v_inbound_id  uuid;
  v_today       date;
  v_prev_cefr   public.cefr_level;
  v_next_cefr   public.cefr_level;
  v_new_words   integer := 0;
  v_ready       boolean;
  v_unlocked    boolean := false;
  v_promoted    boolean := false;
begin
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception 'invalid phone %', p_phone using errcode = '22023';
  end if;

  -- 1. aluno (cria no primeiro contato) com bloqueio de linha
  insert into public.users (phone_e164, full_name)
  values (p_phone, p_full_name)
  on conflict (phone_e164) do nothing;

  select * into v_user from public.users where phone_e164 = p_phone for update;
  v_prev_cefr := v_user.current_cefr;

  -- 2. sessão aberta
  select id into v_session_id from public.whatsapp_sessions
   where user_id = v_user.id and is_open for update;
  if v_session_id is null then
    insert into public.whatsapp_sessions (user_id, phone_e164) values (v_user.id, p_phone)
    returning id into v_session_id;
  end if;

  -- 3. idempotência: evento repetido do provedor não altera nada
  insert into public.whatsapp_messages
    (session_id, user_id, provider_message_id, direction, media_kind, body, transcript,
     audio_duration_seconds, accuracy_score, clarity_score)
  values
    (v_session_id, v_user.id, p_provider_message_id, 'INBOUND', p_media_kind, p_inbound_text, p_transcript,
     case when p_media_kind = 'AUDIO' then p_speaking_seconds end, p_accuracy_score, p_clarity_score)
  on conflict (provider_message_id) do nothing
  returning id into v_inbound_id;

  if v_inbound_id is null then
    return jsonb_build_object('duplicate', true, 'user_id', v_user.id, 'current_cefr', v_user.current_cefr);
  end if;

  -- 4. progresso do nível atual com bloqueio
  insert into public.user_cefr_progress (user_id, cefr) values (v_user.id, v_user.current_cefr)
  on conflict (user_id, cefr) do nothing;
  select * into v_prog from public.user_cefr_progress
   where user_id = v_user.id and cefr = v_user.current_cefr for update;
  select * into v_mod from public.cefr_modules where level = v_user.current_cefr;

  -- 5. streak no fuso do aluno
  v_today := (now() at time zone v_user.timezone)::date;
  if v_user.last_study_date is distinct from v_today then
    if v_user.last_study_date = v_today - 1 then
      v_user.streak_days := v_user.streak_days + 1;
    else
      v_user.streak_days := 1;
    end if;
    v_user.last_study_date := v_today;
    v_user.longest_streak := greatest(v_user.longest_streak, v_user.streak_days);
  end if;

  -- 6. médias móveis ponderadas (primeira medição entra direto)
  if p_accuracy_score is not null then
    v_prog.writing_accuracy := round(coalesce(v_prog.writing_accuracy * 0.85 + p_accuracy_score * 0.15, p_accuracy_score), 2);
  end if;
  if p_clarity_score is not null then
    v_prog.phonetic_clarity := round(coalesce(v_prog.phonetic_clarity * 0.85 + p_clarity_score * 0.15, p_clarity_score), 2);
  end if;
  if p_listening_score is not null then
    v_prog.listening_accuracy := round(coalesce(v_prog.listening_accuracy * 0.85 + p_listening_score * 0.15, p_listening_score), 2);
  end if;

  -- 7. minutos de fala e vocabulário ativo
  v_prog.speaking_minutes := v_prog.speaking_minutes + coalesce(p_speaking_seconds, 0) / 60.0;

  with ins as (
    insert into public.flashcards (user_id, cefr, front_text, back_text, example_sentence, ipa_phonetic, origin)
    select v_user.id, v_user.current_cefr, trim(v->>'front_text'), trim(v->>'back_text'),
           nullif(v->>'example_sentence', ''), nullif(v->>'ipa_phonetic', ''), 'WHATSAPP'
      from jsonb_array_elements(coalesce(p_new_vocab, '[]'::jsonb)) as v
     where coalesce(trim(v->>'front_text'), '') <> '' and coalesce(trim(v->>'back_text'), '') <> ''
    on conflict (user_id, lower(front_text)) do nothing
    returning 1
  )
  select count(*) into v_new_words from ins;
  v_prog.active_words := v_prog.active_words + v_new_words;
  v_prog.interactions := v_prog.interactions + 1;

  if p_final_exam_score is not null then
    v_prog.final_exam_score := greatest(coalesce(v_prog.final_exam_score, 0), p_final_exam_score);
  end if;

  -- 8. marcos quantitativos
  v_ready := v_prog.active_words              >= v_mod.min_active_words
         and coalesce(v_prog.writing_accuracy, 0)   >= v_mod.min_writing_pct
         and coalesce(v_prog.listening_accuracy, 0) >= v_mod.min_listening_pct
         and v_prog.speaking_minutes          >= v_mod.min_speaking_minutes
         and coalesce(v_prog.phonetic_clarity, 0)   >= v_mod.min_clarity_pct;

  if v_ready and not v_prog.ready_for_final_exam then
    v_unlocked := true;
  end if;
  v_prog.ready_for_final_exam := v_ready;
  if v_ready and v_prog.status = 'IN_PROGRESS' then
    v_prog.status := 'EXAM_READY';
  end if;

  -- 9. promoção automática
  if v_ready and coalesce(v_prog.final_exam_score, 0) >= v_mod.min_exam_pct and v_prog.status <> 'PASSED' then
    v_prog.status := 'PASSED';
    v_prog.final_exam_passed_at := now();
    v_prog.completed_at := now();
    select level into v_next_cefr from public.cefr_modules where position = v_mod.position + 1;
    if v_next_cefr is not null then
      v_user.current_cefr := v_next_cefr;
      insert into public.user_cefr_progress (user_id, cefr, status)
      values (v_user.id, v_next_cefr, 'IN_PROGRESS')
      on conflict (user_id, cefr) do update set status = 'IN_PROGRESS'
        where public.user_cefr_progress.status = 'LOCKED';
    end if;
    v_promoted := true;
  end if;

  update public.user_cefr_progress set
    status = v_prog.status, active_words = v_prog.active_words,
    writing_accuracy = v_prog.writing_accuracy, listening_accuracy = v_prog.listening_accuracy,
    phonetic_clarity = v_prog.phonetic_clarity, speaking_minutes = v_prog.speaking_minutes,
    interactions = v_prog.interactions, ready_for_final_exam = v_prog.ready_for_final_exam,
    final_exam_score = v_prog.final_exam_score, final_exam_passed_at = v_prog.final_exam_passed_at,
    completed_at = v_prog.completed_at
  where user_id = v_user.id and cefr = v_prev_cefr;

  update public.users set
    streak_days = v_user.streak_days, longest_streak = v_user.longest_streak,
    last_study_date = v_user.last_study_date, current_cefr = v_user.current_cefr,
    full_name = coalesce(full_name, p_full_name)
  where id = v_user.id;

  -- 10. resposta do tutor
  if p_outbound_text is not null then
    insert into public.whatsapp_messages (session_id, user_id, provider_message_id, direction, media_kind, body, ai_payload)
    values (v_session_id, v_user.id, null, 'OUTBOUND', 'TEXT', p_outbound_text, p_ai_payload);
  end if;

  update public.whatsapp_sessions set
    message_count = message_count + case when p_outbound_text is null then 1 else 2 end,
    last_message_at = now()
  where id = v_session_id;

  return jsonb_build_object(
    'duplicate', false,
    'user_id', v_user.id,
    'previous_cefr', v_prev_cefr,
    'current_cefr', v_user.current_cefr,
    'streak_days', v_user.streak_days,
    'new_words', v_new_words,
    'exam_unlocked_now', v_unlocked,
    'promoted', v_promoted,
    'progress', jsonb_build_object(
      'active_words', v_prog.active_words, 'min_active_words', v_mod.min_active_words,
      'writing_accuracy', v_prog.writing_accuracy, 'min_writing_pct', v_mod.min_writing_pct,
      'listening_accuracy', v_prog.listening_accuracy, 'min_listening_pct', v_mod.min_listening_pct,
      'phonetic_clarity', v_prog.phonetic_clarity, 'min_clarity_pct', v_mod.min_clarity_pct,
      'speaking_minutes', round(v_prog.speaking_minutes, 1), 'min_speaking_minutes', v_mod.min_speaking_minutes,
      'final_exam_score', v_prog.final_exam_score, 'min_exam_pct', v_mod.min_exam_pct,
      'ready_for_final_exam', v_prog.ready_for_final_exam, 'status', v_prog.status
    )
  );
end;
$$;

revoke all on function public.process_whatsapp_progress from public, anon, authenticated;

-- ───────────── RLS ─────────────
-- O n8n usa a service_role (ignora RLS). O app usa o login do aluno.
alter table public.users              enable row level security;
alter table public.cefr_modules       enable row level security;
alter table public.knowledge_sources  enable row level security;
alter table public.lessons            enable row level security;
alter table public.user_cefr_progress enable row level security;
alter table public.lesson_attempts    enable row level security;
alter table public.flashcards         enable row level security;
alter table public.whatsapp_sessions  enable row level security;
alter table public.whatsapp_messages  enable row level security;

create or replace function public.current_app_user_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.users where auth_user_id = (select auth.uid())
$$;

drop policy if exists "modules readable" on public.cefr_modules;
create policy "modules readable" on public.cefr_modules for select using (true);

drop policy if exists "published lessons readable" on public.lessons;
create policy "published lessons readable" on public.lessons for select using (is_published);

drop policy if exists "own profile" on public.users;
create policy "own profile" on public.users for all to authenticated
  using (auth_user_id = (select auth.uid())) with check (auth_user_id = (select auth.uid()));

drop policy if exists "own or global sources" on public.knowledge_sources;
create policy "own or global sources" on public.knowledge_sources for select to authenticated
  using (user_id is null or user_id = public.current_app_user_id());
drop policy if exists "own sources write" on public.knowledge_sources;
create policy "own sources write" on public.knowledge_sources for insert to authenticated
  with check (user_id = public.current_app_user_id());

do $$
declare t text;
begin
  foreach t in array array['user_cefr_progress','lesson_attempts','flashcards','whatsapp_sessions','whatsapp_messages']
  loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
                    using (user_id = public.current_app_user_id())
                    with check (user_id = public.current_app_user_id())', t);
  end loop;
end $$;
