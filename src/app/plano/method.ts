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

export type Strength = "strong" | "good" | "early";
export const STRENGTH: Record<Strength, string> = {
  strong: "Evidência forte",
  good: "Evidência boa",
  early: "Promissor, estudos pequenos",
};

/** Language-learning methods with published evidence. Every claim follows the linked study's abstract. */
export const EVIDENCE: { icon: string; title: string; strength: Strength; body: string; href: string; cta: string; source: { label: string; url: string } }[] = [
  {
    icon: "🎯", title: "Tentar lembrar antes de ver", strength: "strong",
    body: "Testar a si mesmo foi uma das duas técnicas com nota máxima entre dez avaliadas. Por isso o cartão pede a resposta antes, e o desafio dos 5 segundos esconde a frase.",
    href: "/flashcards", cta: "Revisar", source: { label: "Dunlosky e outros, 2013", url: "https://pubmed.ncbi.nlm.nih.gov/26173288/" },
  },
  {
    icon: "📆", title: "Espaçar as revisões", strength: "strong",
    body: "Em 48 experimentos com 3.411 alunos de idiomas, espaçar teve efeito de médio a grande, e intervalos maiores ganharam no longo prazo.",
    href: "/flashcards", cta: "Revisar", source: { label: "Kim e Webb, 2022", url: "https://onlinelibrary.wiley.com/doi/10.1111/lang.12479" },
  },
  {
    icon: "✍️", title: "Criar frases suas com a palavra nova", strength: "good",
    body: "Tarefas que exigem mais envolvimento, como escrever uma frase própria, ensinam mais vocabulário do que só encontrar a palavra num texto.",
    href: "/criar", cta: "Criar frases", source: { label: "Yanagisawa e Webb, 2021", url: "https://doi.org/10.1111/lang.12444" },
  },
  {
    icon: "🩹", title: "Receber correção e consertar sozinho", strength: "strong",
    body: "Em 15 estudos em sala de aula, a correção teve efeito duradouro, maior quando o aluno é levado a se corrigir do que quando só ouve a forma certa.",
    href: "/erros", cta: "Caderno de erros", source: { label: "Lyster e Saito, 2010", url: "https://eric.ed.gov/?id=EJ892626" },
  },
  {
    icon: "🧳", title: "Usar o idioma para resolver algo real", strength: "good",
    body: "Aprender por tarefas (pedir, combinar, resolver) superou o ensino tradicional. Uma revisão mais rigorosa dos mesmos estudos achou efeito menor que o original, mas ainda positivo.",
    href: "/conversar", cta: "Escolher situação", source: { label: "Xuan e outros, 2022", url: "https://doi.org/10.1177/13621688221131127" },
  },
  {
    icon: "👄", title: "Treinar pronúncia com retorno", strength: "strong",
    body: "Em 86 pesquisas, o treino de pronúncia teve efeito grande, maior quando dura mais tempo e quando o aluno recebe retorno.",
    href: "/gravacoes", cta: "Gravar", source: { label: "Lee, Jang e Plonsky, 2015", url: "https://eric.ed.gov/?id=EJ1067987" },
  },
  {
    icon: "🎬", title: "Vídeo com legenda no idioma", strength: "strong",
    body: "Legenda no idioma que você estuda, e não em português, teve efeito grande na compreensão e no vocabulário, em qualquer nível.",
    href: "/videos", cta: "Ver cenas", source: { label: "Montero Perez e outros, 2013", url: "https://www.sciencedirect.com/science/article/pii/S0346251X13001012" },
  },
  {
    icon: "📖", title: "Ler muito, e fácil", strength: "good",
    body: "Ler bastante no seu nível, por prazer, teve efeito médio em 34 estudos.",
    href: "/praticar/reading", cta: "Ler", source: { label: "Nakanishi, 2015", url: "https://eric.ed.gov/?id=EJ1052150" },
  },
  {
    icon: "🔁", title: "Contar a mesma história mais de uma vez", strength: "early",
    body: "Repetir a mesma fala aumenta a fluência. Como a pressa também repete os erros, aqui a correção vem antes de contar de novo.",
    href: "/criar", cta: "Contar 3 vezes", source: { label: "Boers, 2014", url: "https://eric.ed.gov/?id=EJ1047012" },
  },
  {
    icon: "🎧", title: "Shadowing: repetir junto com o áudio", strength: "early",
    body: "Ajuda a acompanhar fala rápida, e uma revisão recente indica ganho também na pronúncia.",
    href: "/praticar/speaking", cta: "Repetir junto", source: { label: "Whitworth, 2025", url: "https://www.tandfonline.com/doi/full/10.1080/29984475.2025.2546827" },
  },
];

export const LOW_VALUE =
  "reler e sublinhar. São os hábitos mais comuns e os que menos ajudam, segundo a mesma revisão de 2013. Imagem mental sozinha também ficou no grupo fraco, então aqui ela só acompanha a repetição e a fala.";

export const NATURAL = [
  { title: "Fale antes de estudar a regra", body: "Você falava português certo antes de aprender gramática na escola. No começo, repita frases inteiras; a explicação vem depois." },
  { title: "Idioma é música", body: "Repita com alegria, raiva, carinho e pressa. De tanto ouvir a forma certa, a errada passa a soar estranha." },
  { title: "Blocos, não palavras soltas", body: "Ligue cada frase a uma cena, uma pessoa ou um sentimento seu, sem traduzir palavra por palavra." },
  { title: "Desafio dos 5 segundos", body: "Diga a frase antes de ela aparecer. Não saiu? Ouça de novo e repita, sem pressa de passar para a próxima." },
  { title: "Siga a ordem", body: "O vocabulário é cumulativo. Pular lição parece ganhar tempo, mas abre buracos." },
  { title: "Um pouco todo dia", body: "De 40 minutos a 1 hora por dia é a sugestão da professora Sendi. Menos também conta, se for todo dia." },
];

export const SOURCES = [
  { label: "Canal ABC Fluent no YouTube (inglês)", url: "https://www.youtube.com/@ABCFluent" },
  { label: "ABC Fluent: como estudar inglês", url: "https://www.youtube.com/watch?v=tvyaEsXdOsU" },
  { label: "ABC Fluent: perguntas e respostas do nível 0", url: "https://www.youtube.com/watch?v=PAHdby3qRdE" },
  { label: "Canal da Juliana de Camargo no YouTube", url: "https://www.youtube.com/@juliana.decamargo" },
  { label: "Rotina corrida? Plano de estudos para ser fluente (30 min por dia)", url: "https://www.youtube.com/watch?v=it8wpl_qykk" },
  { label: "Se eu estivesse no inglês básico, faria isso por 90 dias (base do desafio)", url: "https://www.youtube.com/watch?v=7i_TRuOVhfU" },
  { label: "Como começar a estudar um idioma (organize-se do jeito certo)", url: "https://www.youtube.com/watch?v=dOPp4kIRe5E" },
  { label: "Método CAIZ, o curso completo dela (pago)", url: "https://julianadecamargo.com/metodocaiz/" },
];
