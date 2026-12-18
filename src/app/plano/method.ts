/**
 * "How to study" guide shown on the plan page. Organization ideas from Juliana
 * de Camargo's free YouTube lessons (credited on the page), plus learning and
 * habit research: spaced repetition, retrieval practice, implementation
 * intentions, growth mindset.
 */
export const METHOD: { icon: string; title: string; body: string; do: string[]; href?: string; cta?: string }[] = [
  {
    icon: "🏛️",
    title: "Os 4 pilares da fluência",
    body: "Vocabulário, gramática, pronúncia e fala limitam todas as outras habilidades. Sem palavras você não entende nada; sem a fonética você não reconhece a palavra quando ouve. Por isso o plano dá prioridade a eles, e escuta, leitura e escrita ganham espaço a partir do intermediário.",
    do: ["Vocabulário novo todo dia, mesmo nos dias curtos.", "Gramática quase todos os dias, um ponto de cada vez.", "Um dia de pronúncia por semana.", "Fala em voz alta todos os dias."],
  },
  {
    icon: "⏱️",
    title: "Os três tempos do seu dia",
    body: "Você tem mais tempo do que pensa. O foco total fica para o que exige concentração; o resto entra nos momentos que hoje vão para a rede social.",
    do: ["Foco total (sentado, sem celular): vocabulário novo e gramática.", "Mãos ocupadas (banho, louça, caminhada): falar sozinho.", "Mãos livres (fila, ônibus, café): revisar flashcards."],
  },
  {
    icon: "🧠",
    title: "Memória: repetição espaçada e recuperação",
    body: "Estudar “para a prova” faz esquecer tudo depois. Para o longo prazo, dois princípios não são negociáveis: revisar em intervalos crescentes e tentar lembrar antes de ver a resposta. Os flashcards fazem as duas coisas.",
    do: ["Crie poucos cartões por dia (3 a 8) e revise todos os dias.", "Tente lembrar de verdade antes de virar o cartão.", "Cartão é expressão com contexto, não palavra solta."],
    href: "/flashcards",
    cta: "Revisar flashcards",
  },
  {
    icon: "🧩",
    title: "Gramática ativa",
    body: "Ler a explicação e marcar X no exercício não basta. Você só aprende a regra quando cria frases suas com ela e as usa falando.",
    do: ["Siga um material em ordem (aqui, o Curso por módulos).", "Para cada regra, escreva e fale 3 frases sobre a sua vida.", "Não tenha pressa: alguns pontos levam vários dias."],
    href: "/biblioteca?aba=questoes&habilidade=grammar",
    cta: "Questões de gramática",
  },
  {
    icon: "👄",
    title: "Pronúncia é física",
    body: "O objetivo não é sotaque de nativo, é ser entendido com confiança. Pronúncia é posição de língua, lábios e mandíbula: dá para treinar como um exercício.",
    do: ["Estude um som por vez e compare com o português.", "Olhe a boca no espelho enquanto repete.", "Grave-se e compare com o nativo: o ouvido melhora junto."],
    href: "/gravacoes",
    cta: "Gravar minha pronúncia",
  },
  {
    icon: "🗣️",
    title: "Falar sozinho todo dia",
    body: "Sozinho você testa jeitos de dizer, trava, pensa e repete até sair, sem a pressão de alguém esperando. É desconfortável no começo, e é exatamente essa curva que destrava a fala.",
    do: ["5 minutos por dia, em voz alta.", "Descreva o que está fazendo, conte o dia, reclame do trânsito.", "Use de propósito as palavras e a regra da semana."],
    href: "/conversar",
    cta: "Depois, converse com o professor",
  },
  {
    icon: "🌱",
    title: "Mentalidade de crescimento",
    body: "Quem acredita que “não tem jeito para idiomas” desiste nas primeiras dificuldades. Errar é parte do processo, e a ansiedade de falar pode ser tratada como qualquer outra meta.",
    do: ["Troque “eu não sei” por “eu ainda não sei”.", "Comemore o progresso, não a perfeição.", "Se a ansiedade trava sua fala, coloque isso no plano também."],
  },
  {
    icon: "📓",
    title: "Meça para ajustar a rota",
    body: "Um diário com números (minutos, palavras novas, acerto nos cartões, gravações) mostra o que funciona. Uma vez por semana, olhe os números e decida o que manter e o que mudar.",
    do: ["Anote o dia em 1 minuto no diário.", "Faça a revisão da semana todo domingo.", "Uma vez por mês, compare suas gravações antigas com as novas."],
  },
  {
    icon: "🏠",
    title: "Idioma no seu ambiente",
    body: "Pequenas trocas aumentam o contato diário com o idioma sem custar tempo.",
    do: ["Nada de dublagem em português: áudio original, com legenda se precisar.", "Celular e apps no idioma que você estuda.", "Ensine o algoritmo: siga e assista criadores no idioma."],
  },
  {
    icon: "🔗",
    title: "Constância vence intensidade",
    body: "Hábitos se formam pela repetição no mesmo contexto. Prender o estudo a algo que você já faz e ter um plano mínimo para dias ruins mantém a sequência viva.",
    do: ["“Depois de X, eu faço Y”: use os gatilhos do seu plano.", "Dia corrido? Faça o mínimo: 5 minutos de flashcards e uma frase falada.", "Nunca falhe dois dias seguidos."],
  },
];

export const SOURCES = [
  { label: "Canal da Juliana de Camargo no YouTube", url: "https://www.youtube.com/@juliana.decamargo" },
  { label: "Rotina corrida? Plano de estudos para ser fluente (30 min por dia)", url: "https://www.youtube.com/watch?v=it8wpl_qykk" },
  { label: "Como começar a estudar um idioma (organize-se do jeito certo)", url: "https://www.youtube.com/watch?v=dOPp4kIRe5E" },
  { label: "Método CAIZ, o curso completo dela (pago)", url: "https://julianadecamargo.com/metodocaiz/" },
];
