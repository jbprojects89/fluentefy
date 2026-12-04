import type { Cefr } from "@/lib/curriculum";

type Seed = { front: string; back: string; example: string; ipa?: string };

/** Starter chunks per level: real-life blocks, never isolated words. */
export const STARTER_DECK: Record<Cefr, Seed[]> = {
  PRE_A1: [
    { front: "Hi, I'm…", back: "Oi, eu sou…", example: "Hi, I'm Ana. Nice to meet you.", ipa: "/haɪ aɪm/" },
    { front: "Nice to meet you", back: "Prazer em conhecer", example: "Nice to meet you too!", ipa: "/naɪs tə miːt juː/" },
    { front: "Where are you from?", back: "De onde você é?", example: "Where are you from? — I'm from Brazil.", ipa: "/wɛr ɑr juː frʌm/" },
    { front: "I'm from Brazil", back: "Eu sou do Brasil", example: "I'm from Brazil, from São Paulo.", ipa: "/aɪm frʌm brəˈzɪl/" },
    { front: "What's your name?", back: "Qual é o seu nome?", example: "What's your name? — My name is João." },
    { front: "How are you?", back: "Como você está?", example: "How are you? — I'm fine, thanks." },
    { front: "I'm fine, thanks", back: "Estou bem, obrigado", example: "I'm fine, thanks. And you?" },
    { front: "Excuse me", back: "Com licença / Desculpe", example: "Excuse me, where is the bathroom?" },
    { front: "Where is the…?", back: "Onde fica o/a…?", example: "Where is the bus stop?" },
    { front: "How much is it?", back: "Quanto custa?", example: "How much is it? — It's five dollars." },
    { front: "What time is it?", back: "Que horas são?", example: "What time is it? — It's seven o'clock." },
    { front: "It's half past seven", back: "São sete e meia", example: "Hurry! It's half past seven." },
    { front: "This is my…", back: "Este/Esta é meu/minha…", example: "This is my sister, Carla." },
    { front: "I have a…", back: "Eu tenho um/uma…", example: "I have a dog and a cat." },
    { front: "I don't understand", back: "Eu não entendo", example: "Sorry, I don't understand. Can you repeat?" },
    { front: "Can you repeat, please?", back: "Pode repetir, por favor?", example: "Can you repeat, please? Slowly." },
    { front: "Thank you very much", back: "Muito obrigado", example: "Thank you very much for your help." },
    { front: "You're welcome", back: "De nada", example: "Thanks! — You're welcome." },
    { front: "See you tomorrow", back: "Até amanhã", example: "Bye, see you tomorrow!" },
    { front: "I'm hungry", back: "Estou com fome", example: "I'm hungry. Let's eat!" },
    { front: "a cup of coffee", back: "uma xícara de café", example: "A cup of coffee, please." },
    { front: "Who is that?", back: "Quem é aquele/aquela?", example: "Who is that? — That's my boss." },
    { front: "an apple / a banana", back: "uma maçã / uma banana (a vs an)", example: "I eat an apple and a banana every day." },
    { front: "two children", back: "duas crianças (plural irregular)", example: "She has two children." },
  ],
  A1: [
    { front: "I usually wake up at…", back: "Eu normalmente acordo às…", example: "I usually wake up at 6:30." },
    { front: "I'm working from home today", back: "Estou trabalhando de casa hoje", example: "I'm working from home today, call me anytime." },
    { front: "There is a… near here", back: "Tem um/uma… aqui perto", example: "There is a pharmacy near here." },
    { front: "on Monday / at 9 / in May", back: "na segunda / às 9 / em maio", example: "The meeting is on Monday at 9." },
    { front: "Can I have…?", back: "Pode me ver… / Eu poderia ter…?", example: "Can I have the bill, please?" },
    { front: "my brother's car", back: "o carro do meu irmão", example: "I'm driving my brother's car." },
  ],
  A2: [
    { front: "I went to… last weekend", back: "Fui a… no fim de semana passado", example: "I went to the beach last weekend." },
    { front: "I was cooking when…", back: "Eu estava cozinhando quando…", example: "I was cooking when you called." },
    { front: "I'm going to…", back: "Vou… (plano)", example: "I'm going to visit my parents on Sunday." },
    { front: "much cheaper than", back: "muito mais barato que", example: "The train is much cheaper than the plane." },
    { front: "How much / How many", back: "Quanto (incontável) / Quantos (contável)", example: "How much water? How many people?" },
  ],
  B1: [
    { front: "I've been working here for…", back: "Trabalho aqui há…", example: "I've been working here for two years." },
    { front: "You should…", back: "Você deveria…", example: "You should talk to your manager." },
    { front: "If it rains, we'll…", back: "Se chover, vamos…", example: "If it rains, we'll stay home." },
    { front: "to figure out", back: "descobrir, entender", example: "I need to figure out what went wrong." },
    { front: "to run out of", back: "ficar sem", example: "We ran out of coffee." },
  ],
  B2: [
    { front: "By the time I got there…", back: "Quando cheguei lá, (já)…", example: "By the time I got there, the meeting had started." },
    { front: "If I had known…", back: "Se eu soubesse (no passado)…", example: "If I had known, I would have called." },
    { front: "to bring up an issue", back: "levantar uma questão", example: "I'd like to bring up an issue about the deadline." },
    { front: "to meet a deadline", back: "cumprir um prazo", example: "We need to meet the deadline on Friday." },
  ],
  C1: [
    { front: "Not only… but also", back: "Não só… mas também (inversão)", example: "Not only did she finish early, but she also helped others." },
    { front: "to be on the fence", back: "estar indeciso", example: "I'm still on the fence about the offer." },
    { front: "It is essential that he be…", back: "É essencial que ele seja… (subjuntivo)", example: "It is essential that he be informed." },
  ],
  C2: [
    { front: "to beg the question", back: "suscitar a questão (ou petição de princípio)", example: "Which begs the question: who benefits?" },
    { front: "a double-edged sword", back: "faca de dois gumes", example: "Remote work is a double-edged sword." },
    { front: "to split hairs", back: "ser preciosista", example: "Let's not split hairs over wording." },
  ],
};

/** Short phrases for shadowing (listen → repeat → compare). */
export const SHADOWING: Record<Cefr, string[]> = {
  PRE_A1: ["Hi, I'm from Brazil.", "This is my family.", "What time is it?", "I'd like a coffee, please.", "Where is the bathroom?"],
  A1: ["I usually take the bus to work.", "There's a nice café on my street.", "I can't swim, but I can cook."],
  A2: ["I went to the cinema last night.", "It's much bigger than my old flat.", "I'm going to call her tomorrow."],
  B1: ["I've never been to London.", "You shouldn't worry about it.", "If you heat ice, it melts."],
  B2: ["If I had left earlier, I wouldn't have missed it.", "She said she would send the report."],
  C1: ["Rarely have I seen such commitment.", "Had I known, I would be there now."],
  C2: ["It goes without saying that nuance matters.", "Her argument, while elegant, rests on shaky ground."],
};

/** Daily WhatsApp pill: short real-life prompt per level. */
export const DAILY_PILL: Record<Cefr, string[]> = {
  PRE_A1: ["Hi! What's your name? 😊", "Good morning! What do you drink in the morning: coffee or tea?", "Where are you from?", "What time is it now?"],
  A1: ["What do you usually do on Saturdays?", "What are you doing right now?", "Is there a park near your house?"],
  A2: ["What did you do last weekend?", "What are you going to eat tonight?", "Which is better: summer or winter? Why?"],
  B1: ["Have you ever lost something important? What happened?", "What should a new employee do on the first day?"],
  B2: ["If you could change one thing at work, what would it be?", "What had you done before you started this job?"],
  C1: ["How would you persuade a skeptical board to fund a new idea?", "Is remote work here to stay? Argue one side."],
  C2: ["Critique a common saying you think is wrong.", "Describe your city in a way a novelist would."],
};

export const SCENARIOS = [
  { id: "intro", label: "Apresentação", scenario: "meeting someone new at a party" },
  { id: "travel", label: "Viagem", scenario: "checking in at a hotel and asking for directions" },
  { id: "food", label: "Restaurante", scenario: "ordering food and paying at a restaurant" },
  { id: "work", label: "Trabalho", scenario: "daily stand-up meeting with an international team" },
  { id: "interview", label: "Entrevista", scenario: "job interview for a role in your field" },
  { id: "meeting", label: "Reunião", scenario: "negotiating a deadline in a client meeting" },
] as const;
