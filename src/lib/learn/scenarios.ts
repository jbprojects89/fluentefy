/** Conversation scenarios (Open English style "live class" topics + Fluency career track). */
export const SCENARIOS = [
  { id: "free", group: "Dia a dia", label: "Conversa livre", scenario: "" },
  { id: "intro", group: "Dia a dia", label: "Apresentação", scenario: "meeting someone new at a party" },
  { id: "food", group: "Dia a dia", label: "Restaurante", scenario: "ordering food and paying at a restaurant" },
  { id: "travel", group: "Viagem", label: "Hotel e direções", scenario: "checking in at a hotel and asking for directions" },
  { id: "airport", group: "Viagem", label: "Aeroporto", scenario: "at the airport: check-in, security and a delayed flight" },
  { id: "shopping", group: "Dia a dia", label: "Compras", scenario: "buying clothes and asking for another size" },
  { id: "doctor", group: "Dia a dia", label: "Médico", scenario: "explaining symptoms to a doctor" },
  { id: "work", group: "Carreira", label: "Reunião diária", scenario: "daily stand-up meeting with an international team" },
  { id: "interview", group: "Carreira", label: "Entrevista de emprego", scenario: "job interview for a role in the learner's field" },
  { id: "meeting", group: "Carreira", label: "Negociação", scenario: "negotiating a deadline in a client meeting" },
  { id: "presentation", group: "Carreira", label: "Apresentação", scenario: "presenting quarterly results and answering questions" },
  { id: "smalltalk", group: "Carreira", label: "Small talk", scenario: "small talk with a colleague before a meeting" },
] as const;

export const OPENERS: Record<string, string> = {
  en: "Hi! I'm your Fluently tutor. What's your name? 😊",
  es: "¡Hola! Soy tu tutor de Fluently. ¿Cómo te llamas? 😊",
  fr: "Bonjour ! Je suis ton tuteur Fluently. Comment tu t'appelles ? 😊",
  it: "Ciao! Sono il tuo tutor di Fluently. Come ti chiami? 😊",
  de: "Hallo! Ich bin dein Fluently-Tutor. Wie heißt du? 😊",
  ja: "こんにちは！Fluentlyのチューターです。お名前は？😊 (konnichiwa! o-namae wa?)",
  ko: "안녕하세요! Fluently 튜터예요. 이름이 뭐예요? 😊 (ireumi mwoyeyo?)",
  zh: "你好！我是你的 Fluently 老师。你叫什么名字？😊 (nǐ jiào shénme míngzi?)",
};
