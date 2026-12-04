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
    where: "/estudar#pronuncia",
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
    where: "/estudar#revisao",
  },
  {
    id: "grammar",
    title: "Gramática aplicada",
    summary: "Explicação objetiva e uso imediato em frases da sua vida, corrigidas na hora.",
    how: ["Uma regra por vez, com 2 exemplos reais.", "Você escreve 3 frases suas usando a regra.", "O tutor corrige: erro, motivo e versão natural."],
    where: "/whatsapp",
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
    where: "/whatsapp",
  },
  {
    id: "speaking",
    title: "Fala, roleplay e conversação",
    summary: "Cenários reais (apresentação, viagem, trabalho, entrevista, reunião) e micro-conversas no WhatsApp por texto e áudio.",
    how: ["Escolha um cenário e converse com o tutor.", "Responda por áudio para somar minutos de fala.", "No WhatsApp, responda à pílula do dia mesmo nos dias corridos."],
    where: "/whatsapp",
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
  { id: "wa-morning", minutes: 5, when: "Manhã", where: "WhatsApp", what: "Responda à pílula do dia com uma frase curta em texto ou áudio. Travou? Peça ajuda e repita a versão do tutor.", href: "/whatsapp" },
  { id: "srs-break", minutes: 7, when: "Intervalo", where: "App", what: "Revise os flashcards do dia e faça um micro-exercício de pronúncia com shadowing de uma frase curta.", href: "/estudar#revisao" },
  { id: "yt-afternoon", minutes: 8, when: "Tarde", where: "YouTube", what: "Um vídeo curto de tema familiar com glossário e exercícios rápidos gerados no hub.", href: "/hub" },
  { id: "nb-night", minutes: 10, when: "Noite", where: "NotebookLM", what: "Consolide as frases, resumos e anotações do dia e feche a ofensiva.", href: "/hub?source=NOTEBOOKLM" },
] as const;
