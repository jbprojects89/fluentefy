export const METHODS = [
  {
    id: "phonetics",
    title: "Fonética, sons e escuta ativa",
    summary: "Phonics para ligar letra e som, shadowing de frases curtas e listening em três velocidades.",
    how: [
      "Ouça a frase na velocidade lenta, depois natural.",
      "Repita junto (shadowing) imitando ritmo e entonação.",
      "Grave e compare: o app mede a correspondência e a clareza.",
    ],
    where: "/praticar/pronuncia",
  },
  {
    id: "vocabulary",
    title: "Vocabulário em blocos com SRS",
    summary: "Chunks, collocations e phrasal verbs revisados por repetição espaçada com retenção monitorada ≥ 85%.",
    how: [
      "Cada cartão é um bloco real ('make a decision'), nunca palavra solta.",
      "Revise todo dia; o intervalo cresce conforme você acerta.",
      "Se a retenção cair abaixo de 85%, o app encurta intervalos e reduz cartões novos.",
    ],
    where: "/flashcards",
  },
  {
    id: "grammar",
    title: "Gramática aplicada",
    summary: "Explicação objetiva e uso imediato em frases da sua vida, corrigidas na hora.",
    how: ["Uma regra por vez, com 2 exemplos reais.", "Você escreve 3 frases suas usando a regra.", "O tutor corrige: erro, motivo e versão natural."],
    where: "/conversar",
  },
  {
    id: "reading",
    title: "Leitura graduada",
    summary: "Textos no seu nível, da web ou próprios, com nota de pré-estudo e apoio progressivo.",
    how: ["O hub estima o nível do texto e a densidade de palavras acima do seu nível.", "Leia o resumo adaptado, depois o original.", "Responda os exercícios ancorados no texto."],
    where: "/hub",
  },
  {
    id: "writing",
    title: "Escrita guiada e livre",
    summary: "Correção detalhada da IA mostrando o erro, o motivo e a versão mais natural.",
    how: ["Comece guiado (completar, reescrever).", "Evolua para textos livres sobre sua rotina.", "Cada correção vira cartão de revisão."],
    where: "/conversar",
  },
  {
    id: "speaking",
    title: "Fala, roleplay e conversação",
    summary: "Cenários reais (apresentação, viagem, trabalho, entrevista, reunião) e micro-conversas no WhatsApp por texto e áudio.",
    how: ["Escolha um cenário e converse com o tutor.", "Responda por áudio para somar minutos de fala.", "No WhatsApp, responda à pílula do dia mesmo nos dias corridos."],
    where: "/conversar",
  },
  {
    id: "hub",
    title: "Hub híbrido: YouTube, NotebookLM e web",
    summary: "Transcrição, glossário, exercícios e um debate em áudio entre dois hosts, tudo ancorado na fonte.",
    how: ["Cole um link do YouTube, um artigo ou suas notas do NotebookLM.", "A IA gera lição, flashcards e roteiro de áudio sem inventar fatos.", "Ouça o debate na velocidade do seu nível."],
    where: "/hub",
  },
  {
    id: "assessment",
    title: "Avaliação quantitativa e certificação",
    summary: "Marcos objetivos por nível e exame final que promove você automaticamente.",
    how: ["Teste de nivelamento adaptativo no início.", "Painel com os 5 marcos do nível atual.", "Exame final liberado só quando todos os marcos forem atingidos."],
    where: "/trilha",
  },
] as const;

export const DAILY_PLAN = [
  { id: "srs", minutes: 7, when: "Manhã", where: "Flashcards", what: "Revise os cartões do dia. Errou? Ele volta em 10 minutos.", href: "/flashcards" },
  { id: "lesson", minutes: 8, when: "Intervalo", where: "Curso", what: "Uma lição curta: vocabulário, diálogo, exercícios e fala.", href: "/curso" },
  { id: "talk", minutes: 8, when: "Tarde", where: "Professor nativo", what: "Converse por texto ou voz. Seu professor corrige e explica cada erro.", href: "/conversar" },
  { id: "listen", minutes: 7, when: "Noite", where: "Vídeos e pronúncia", what: "Assista a uma cena de conversação e repita as falas em voz alta.", href: "/videos" },
] as const;

/** What each of the three reference schools offers, and where it lives in Fluently. */
export const COMBO = [
  {
    school: "Cultura Inglesa",
    color: "#e11d48",
    items: [
      { what: "Aulas interativas por unidade, com metodologia comunicativa", where: "/curso", label: "Curso" },
      { what: "Plataforma digital gamificada (XP, ofensiva, conquistas)", where: "/perfil", label: "Perfil" },
      { what: "Preparação para certificações internacionais", where: "/simulados", label: "Simulados" },
      { what: "Atividades culturais e conteúdo autêntico", where: "/biblioteca", label: "Biblioteca" },
    ],
  },
  {
    school: "Open English",
    color: "#2563eb",
    items: [
      { what: "Conversação ilimitada, 24h, em qualquer dispositivo", where: "/conversar", label: "Tutor de IA" },
      { what: "Tutora de IA que corrige e explica", where: "/conversar", label: "Tutor de IA" },
      { what: "8 níveis com exercícios interativos", where: "/trilha", label: "Trilha" },
      { what: "Aulas em vídeo com situações reais", where: "/videos", label: "Vídeos" },
    ],
  },
  {
    school: "Fluency Academy",
    color: "#7c3aed",
    items: [
      { what: "8 idiomas na mesma assinatura", where: "/idiomas", label: "Idiomas" },
      { what: "Sistema de memorização personalizado (repetição espaçada)", where: "/flashcards", label: "Flashcards" },
      { what: "Falar desde o primeiro dia", where: "/praticar/speaking", label: "Speaking" },
      { what: "Inglês para carreira: reuniões, entrevistas, e-mails", where: "/conversar", label: "Cenários de trabalho" },
    ],
  },
] as const;
