/** Free-speaking prompts (in Portuguese, answered in the language being studied), by level band. */
export const FREE_TOPICS: Record<"basic" | "mid" | "high", string[]> = {
  basic: [
    "Apresente-se: nome, cidade, trabalho e o que gosta de fazer.",
    "Descreva sua rotina de um dia normal, do café ao jantar.",
    "Fale da sua família ou das pessoas com quem você mora.",
    "Descreva o lugar onde você está agora.",
    "O que você comeu hoje? Do que mais gosta de comer?",
    "O que você vai fazer no fim de semana?",
  ],
  mid: [
    "Conte como foi seu último fim de semana, com detalhes.",
    "Fale de uma viagem que marcou você.",
    "Explique o que você faz no trabalho para alguém de fora da área.",
    "Qual é a sua série ou filme favorito, e por quê?",
    "Conte um problema que você resolveu recentemente.",
    "Se pudesse morar em outro país, qual seria e por quê?",
  ],
  high: [
    "Trabalho remoto: vantagens e desvantagens, na sua opinião.",
    "Defenda uma opinião impopular que você tem.",
    "Apresente um projeto seu como se fosse numa reunião.",
    "Como a inteligência artificial está mudando a sua área?",
    "Conte um erro que você cometeu e o que aprendeu com ele.",
    "Explique um assunto que você domina como se desse uma aula.",
  ],
};
