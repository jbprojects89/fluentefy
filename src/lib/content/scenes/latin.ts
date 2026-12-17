import { lines } from "../helpers";
import type { Dialogue } from "../types";

/**
 * Scenes that complete the course: with these, every unit (theme) of every
 * language has a conversation scene. A test in content/__tests__ guards it.
 */

export const EN_SCENES: Dialogue[] = [
  {
    id: "en-s-greetings", title: "Bom dia, vizinha", level: "PRE_A1", theme: "greetings", setting: "No corredor do prédio, de manhã.",
    speakers: { A: "Mrs. Brown", B: "Você" },
    lines: lines([
      ["A", "Good morning! How are you?", "Bom dia! Como vai?"],
      ["B", "Good morning! I'm fine, thanks. And you?", "Bom dia! Estou bem, obrigado. E a senhora?"],
      ["A", "I'm great, thank you. Have a nice day!", "Estou ótima, obrigada. Tenha um bom dia!"],
      ["B", "Thanks, you too. See you later!", "Obrigado, igualmente. Até mais!"],
    ]),
  },
  {
    id: "en-s-numbers", title: "Que horas a gente se encontra?", level: "PRE_A1", theme: "numbers", setting: "Mensagem de voz entre amigos.",
    speakers: { A: "Jake", B: "Você" },
    lines: lines([
      ["A", "What time is the movie?", "Que horas é o filme?"],
      ["B", "It's at seven thirty.", "É às sete e meia."],
      ["A", "Great. What's your phone number?", "Ótimo. Qual é o seu número de telefone?"],
      ["B", "It's five five, nine eight, two three, four one.", "É cinco cinco, nove oito, dois três, quatro um."],
      ["A", "Perfect. See you at seven fifteen!", "Perfeito. Te vejo às sete e quinze!"],
    ]),
  },
  {
    id: "en-s-shopping", title: "Outro tamanho, por favor", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Toronto.",
    speakers: { A: "Assistant", B: "Você" },
    lines: lines([
      ["A", "Hi! Can I help you?", "Oi! Posso ajudar?"],
      ["B", "Yes, please. Do you have this shirt in a medium?", "Sim, por favor. Vocês têm esta camisa no tamanho M?"],
      ["A", "Sure, here you go. The fitting room is over there.", "Claro, aqui está. O provador fica ali."],
      ["B", "It fits! How much is it?", "Serviu! Quanto custa?"],
      ["A", "It's twenty-five dollars. Cash or card?", "São vinte e cinco dólares. Dinheiro ou cartão?"],
      ["B", "Card, please.", "Cartão, por favor."],
    ]),
  },
  {
    id: "en-s-routine", title: "Como é o seu dia?", level: "A1", theme: "routine", setting: "Intervalo do café no trabalho.",
    speakers: { A: "Mia", B: "Você" },
    lines: lines([
      ["A", "You look tired! What time do you wake up?", "Você parece cansado! Que horas você acorda?"],
      ["B", "I usually wake up at six. I go to the gym before work.", "Eu geralmente acordo às seis. Vou à academia antes do trabalho."],
      ["A", "Wow! And what do you do in the evening?", "Nossa! E o que você faz à noite?"],
      ["B", "I cook dinner and watch a series. I go to bed at eleven.", "Eu faço o jantar e assisto a uma série. Vou dormir às onze."],
      ["A", "Maybe you need more sleep!", "Talvez você precise dormir mais!"],
    ]),
  },
  {
    id: "en-s-health", title: "Na consulta", level: "A2", theme: "health", setting: "Um consultório médico em Sydney.",
    speakers: { A: "Doctor", B: "Você" },
    lines: lines([
      ["A", "Hello. What seems to be the problem?", "Olá. Qual parece ser o problema?"],
      ["B", "I have a headache and a sore throat.", "Estou com dor de cabeça e dor de garganta."],
      ["A", "How long have you felt like this?", "Há quanto tempo você está assim?"],
      ["B", "Since yesterday. I also had a fever last night.", "Desde ontem. Também tive febre ontem à noite."],
      ["A", "It's probably a cold. Drink lots of water and get some rest.", "Provavelmente é um resfriado. Beba bastante água e descanse."],
    ]),
  },
  {
    id: "en-s-social", title: "Você viu a série?", level: "A2", theme: "social", setting: "Mensagens entre amigos no sábado.",
    speakers: { A: "Chris", B: "Você" },
    lines: lines([
      ["A", "Have you seen the new season yet?", "Você já viu a nova temporada?"],
      ["B", "Yes! I watched it last weekend. I loved it.", "Sim! Assisti no fim de semana passado. Amei."],
      ["A", "Really? I think the first season was better.", "Sério? Eu acho que a primeira temporada era melhor."],
      ["B", "I disagree. The story is more exciting now.", "Eu discordo. A história está mais emocionante agora."],
      ["A", "Fair enough. Let's watch the finale together!", "Justo. Vamos assistir ao final juntos!"],
    ]),
  },
];

export const ES_SCENES: Dialogue[] = [
  {
    id: "es-s-greetings", title: "Buenos días", level: "PRE_A1", theme: "greetings", setting: "Na padaria do bairro, em Madri.",
    speakers: { A: "Carmen", B: "Tú" },
    lines: lines([
      ["A", "¡Buenos días! ¿Qué tal?", "Bom dia! Tudo bem?"],
      ["B", "Muy bien, gracias. ¿Y usted?", "Muito bem, obrigado. E a senhora?"],
      ["A", "Bien, bien. ¡Hasta luego!", "Bem, bem. Até logo!"],
      ["B", "¡Hasta luego, que tenga un buen día!", "Até logo, tenha um bom dia!"],
    ]),
  },
  {
    id: "es-s-numbers", title: "¿A qué hora quedamos?", level: "PRE_A1", theme: "numbers", setting: "Ligação entre amigos.",
    speakers: { A: "Pablo", B: "Tú" },
    lines: lines([
      ["A", "¿A qué hora quedamos mañana?", "A que horas a gente se encontra amanhã?"],
      ["B", "A las ocho y media, ¿vale?", "Às oito e meia, pode ser?"],
      ["A", "Vale. ¿Cuál es tu número de teléfono?", "Pode. Qual é o seu número de telefone?"],
      ["B", "Es el seis, uno, dos, cuatro, cinco, siete, ocho, nueve, tres.", "É seis, um, dois, quatro, cinco, sete, oito, nove, três."],
      ["A", "Perfecto. ¡Hasta mañana!", "Perfeito. Até amanhã!"],
    ]),
  },
  {
    id: "es-s-travel", title: "¿Dónde está el museo?", level: "A1", theme: "travel", setting: "Uma rua de Sevilha.",
    speakers: { A: "Tú", B: "Señor" },
    lines: lines([
      ["A", "Perdone, ¿dónde está el museo?", "Com licença, onde fica o museu?"],
      ["B", "Siga todo recto y gire a la izquierda en la plaza.", "Siga em frente e vire à esquerda na praça."],
      ["A", "¿Está lejos?", "Fica longe?"],
      ["B", "No, está a cinco minutos andando.", "Não, fica a cinco minutos a pé."],
      ["A", "¡Muchas gracias!", "Muito obrigado!"],
      ["B", "De nada. ¡Buen viaje!", "De nada. Boa viagem!"],
    ]),
  },
  {
    id: "es-s-shopping", title: "En la tienda", level: "A1", theme: "shopping", setting: "Uma loja de roupas na Cidade do México.",
    speakers: { A: "Dependienta", B: "Tú" },
    lines: lines([
      ["A", "Hola, ¿le puedo ayudar?", "Olá, posso ajudar?"],
      ["B", "Sí, ¿tiene esta camisa en talla mediana?", "Sim, tem esta camisa no tamanho médio?"],
      ["A", "Sí, aquí tiene. Los probadores están al fondo.", "Sim, aqui está. Os provadores ficam no fundo."],
      ["B", "Me queda bien. ¿Cuánto cuesta?", "Ficou bem. Quanto custa?"],
      ["A", "Cuesta trescientos pesos.", "Custa trezentos pesos."],
      ["B", "Perfecto, me la llevo.", "Perfeito, vou levar."],
    ]),
  },
  {
    id: "es-s-routine", title: "Mi rutina", level: "A1", theme: "routine", setting: "Conversa no intervalo da aula.",
    speakers: { A: "Lucía", B: "Tú" },
    lines: lines([
      ["A", "¿A qué hora te levantas?", "A que horas você se levanta?"],
      ["B", "Me levanto a las siete y desayuno café con tostadas.", "Eu me levanto às sete e tomo café com torradas."],
      ["A", "¿Y por la tarde?", "E à tarde?"],
      ["B", "Trabajo hasta las seis y luego voy al gimnasio.", "Trabalho até as seis e depois vou à academia."],
      ["A", "¡Qué disciplina!", "Que disciplina!"],
    ]),
  },
  {
    id: "es-s-health", title: "En el médico", level: "A2", theme: "health", setting: "Um centro de saúde em Barcelona.",
    speakers: { A: "Médica", B: "Tú" },
    lines: lines([
      ["A", "Buenas tardes. ¿Qué le pasa?", "Boa tarde. O que o senhor tem?"],
      ["B", "Me duele la cabeza y tengo tos.", "Estou com dor de cabeça e com tosse."],
      ["A", "¿Desde cuándo?", "Desde quando?"],
      ["B", "Desde ayer. Anoche tuve fiebre.", "Desde ontem. Ontem à noite tive febre."],
      ["A", "Es un resfriado. Beba mucha agua y descanse.", "É um resfriado. Beba bastante água e descanse."],
    ]),
  },
  {
    id: "es-s-social", title: "¿Qué te pareció?", level: "A2", theme: "social", setting: "Saindo do cinema com uma amiga.",
    speakers: { A: "Sofía", B: "Tú" },
    lines: lines([
      ["A", "¿Qué te pareció la película?", "O que você achou do filme?"],
      ["B", "Me encantó. Los actores son buenísimos.", "Adorei. Os atores são ótimos."],
      ["A", "Pues a mí me pareció un poco larga.", "Pois eu achei um pouco longo."],
      ["B", "Tienes razón, pero el final fue increíble.", "Você tem razão, mas o final foi incrível."],
      ["A", "Eso sí. ¿Tomamos algo?", "Isso sim. Vamos tomar alguma coisa?"],
    ]),
  },
];

export const FR_SCENES: Dialogue[] = [
  {
    id: "fr-s-greetings", title: "Bonjour, madame", level: "PRE_A1", theme: "greetings", setting: "Na entrada do prédio, em Lyon.",
    speakers: { A: "Mme Martin", B: "Toi" },
    lines: lines([
      ["A", "Bonjour ! Comment allez-vous ?", "Bom dia! Como vai o senhor?"],
      ["B", "Très bien, merci. Et vous ?", "Muito bem, obrigado. E a senhora?"],
      ["A", "Ça va bien, merci. Bonne journée !", "Vou bem, obrigada. Bom dia!"],
      ["B", "Merci, à vous aussi. Au revoir !", "Obrigado, para a senhora também. Tchau!"],
    ]),
  },
  {
    id: "fr-s-numbers", title: "On se voit à quelle heure ?", level: "PRE_A1", theme: "numbers", setting: "Ligação entre amigos.",
    speakers: { A: "Hugo", B: "Toi" },
    lines: lines([
      ["A", "On se voit à quelle heure ?", "A que horas a gente se vê?"],
      ["B", "À dix-huit heures trente, ça va ?", "Às dezoito e trinta, pode ser?"],
      ["A", "D'accord. C'est quoi ton numéro ?", "Combinado. Qual é o seu número?"],
      ["B", "C'est le zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit.", "É zero seis, doze, trinta e quatro, cinquenta e seis, setenta e oito."],
      ["A", "Parfait, à ce soir !", "Perfeito, até a noite!"],
    ]),
  },
  {
    id: "fr-s-shopping", title: "Au magasin", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Paris.",
    speakers: { A: "Vendeuse", B: "Toi" },
    lines: lines([
      ["A", "Bonjour, je peux vous aider ?", "Bom dia, posso ajudar?"],
      ["B", "Oui, vous avez ce pull en taille M ?", "Sim, vocês têm este suéter no tamanho M?"],
      ["A", "Oui, voilà. La cabine est au fond.", "Sim, aqui está. O provador fica no fundo."],
      ["B", "Il me va bien. Il coûte combien ?", "Ficou bem. Quanto custa?"],
      ["A", "Quarante euros.", "Quarenta euros."],
      ["B", "Je le prends. Je peux payer par carte ?", "Vou levar. Posso pagar com cartão?"],
    ]),
  },
  {
    id: "fr-s-routine", title: "Ta journée", level: "A1", theme: "routine", setting: "Café com uma colega.",
    speakers: { A: "Léa", B: "Toi" },
    lines: lines([
      ["A", "Tu te lèves à quelle heure ?", "A que horas você se levanta?"],
      ["B", "Je me lève à sept heures et je prends le métro.", "Eu me levanto às sete e pego o metrô."],
      ["A", "Et le soir, qu'est-ce que tu fais ?", "E à noite, o que você faz?"],
      ["B", "Je fais la cuisine et je lis un peu.", "Eu cozinho e leio um pouco."],
      ["A", "C'est une bonne routine !", "É uma boa rotina!"],
    ]),
  },
  {
    id: "fr-s-work", title: "La réunion d'équipe", level: "A2", theme: "work", setting: "Reunião por vídeo com a equipe.",
    speakers: { A: "Manager", B: "Toi" },
    lines: lines([
      ["A", "Bonjour à tous. Où en est le projet ?", "Bom dia a todos. Em que pé está o projeto?"],
      ["B", "On a fini la première partie hier.", "Terminamos a primeira parte ontem."],
      ["A", "Très bien. Il y a des problèmes ?", "Muito bem. Há algum problema?"],
      ["B", "Oui, on a besoin d'un peu plus de temps pour les tests.", "Sim, precisamos de um pouco mais de tempo para os testes."],
      ["A", "D'accord, on en reparle vendredi.", "Certo, voltamos a falar na sexta."],
    ]),
  },
  {
    id: "fr-s-health", title: "Chez le médecin", level: "A2", theme: "health", setting: "Um consultório em Marselha.",
    speakers: { A: "Médecin", B: "Toi" },
    lines: lines([
      ["A", "Bonjour. Qu'est-ce qui ne va pas ?", "Bom dia. O que está acontecendo?"],
      ["B", "J'ai mal à la tête et à la gorge.", "Estou com dor de cabeça e de garganta."],
      ["A", "Depuis quand ?", "Desde quando?"],
      ["B", "Depuis hier. J'ai eu de la fièvre cette nuit.", "Desde ontem. Tive febre esta noite."],
      ["A", "C'est un rhume. Buvez beaucoup d'eau et reposez-vous.", "É um resfriado. Beba bastante água e descanse."],
    ]),
  },
  {
    id: "fr-s-social", title: "Tu as aimé le film ?", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "Chloé", B: "Toi" },
    lines: lines([
      ["A", "Alors, tu as aimé le film ?", "E aí, você gostou do filme?"],
      ["B", "Oui, j'ai adoré ! L'histoire est géniale.", "Sim, adorei! A história é genial."],
      ["A", "Moi, je l'ai trouvé un peu long.", "Eu achei um pouco longo."],
      ["B", "C'est vrai, mais la fin est super.", "É verdade, mas o final é ótimo."],
      ["A", "On va boire un verre ?", "Vamos tomar alguma coisa?"],
    ]),
  },
];

export const IT_SCENES: Dialogue[] = [
  {
    id: "it-s-greetings", title: "Buongiorno!", level: "PRE_A1", theme: "greetings", setting: "No bar da esquina, em Roma.",
    speakers: { A: "Signora Rossi", B: "Tu" },
    lines: lines([
      ["A", "Buongiorno! Come sta?", "Bom dia! Como vai o senhor?"],
      ["B", "Bene, grazie. E Lei?", "Bem, obrigado. E a senhora?"],
      ["A", "Benissimo, grazie. Buona giornata!", "Muito bem, obrigada. Bom dia!"],
      ["B", "Altrettanto! Arrivederci!", "Igualmente! Até logo!"],
    ]),
  },
  {
    id: "it-s-numbers", title: "A che ora ci vediamo?", level: "PRE_A1", theme: "numbers", setting: "Ligação entre amigos.",
    speakers: { A: "Marco", B: "Tu" },
    lines: lines([
      ["A", "A che ora ci vediamo domani?", "A que horas a gente se vê amanhã?"],
      ["B", "Alle otto e mezza, va bene?", "Às oito e meia, pode ser?"],
      ["A", "Va bene. Qual è il tuo numero?", "Pode. Qual é o seu número?"],
      ["B", "È tre, quattro, sette, due, cinque, nove, uno, otto.", "É três, quatro, sete, dois, cinco, nove, um, oito."],
      ["A", "Perfetto, a domani!", "Perfeito, até amanhã!"],
    ]),
  },
  {
    id: "it-s-travel", title: "Dov'è la stazione?", level: "A1", theme: "travel", setting: "Uma rua de Florença.",
    speakers: { A: "Tu", B: "Passante" },
    lines: lines([
      ["A", "Scusi, dov'è la stazione?", "Com licença, onde fica a estação?"],
      ["B", "Vada sempre dritto e giri a destra al semaforo.", "Siga em frente e vire à direita no semáforo."],
      ["A", "È lontana?", "É longe?"],
      ["B", "No, sono dieci minuti a piedi.", "Não, são dez minutos a pé."],
      ["A", "Grazie mille!", "Muito obrigado!"],
    ]),
  },
  {
    id: "it-s-shopping", title: "In negozio", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Milão.",
    speakers: { A: "Commessa", B: "Tu" },
    lines: lines([
      ["A", "Buongiorno, posso aiutarla?", "Bom dia, posso ajudar?"],
      ["B", "Sì, avete questa camicia in taglia media?", "Sim, vocês têm esta camisa no tamanho médio?"],
      ["A", "Certo, ecco. Il camerino è lì.", "Claro, aqui está. O provador é ali."],
      ["B", "Mi sta bene. Quanto costa?", "Ficou bem. Quanto custa?"],
      ["A", "Costa trenta euro.", "Custa trinta euros."],
      ["B", "La prendo, grazie.", "Vou levar, obrigado."],
    ]),
  },
  {
    id: "it-s-routine", title: "La mia giornata", level: "A1", theme: "routine", setting: "Conversa no intervalo.",
    speakers: { A: "Giulia", B: "Tu" },
    lines: lines([
      ["A", "A che ora ti svegli?", "A que horas você acorda?"],
      ["B", "Mi sveglio alle sette e faccio colazione al bar.", "Eu acordo às sete e tomo café da manhã no bar."],
      ["A", "E la sera cosa fai?", "E à noite, o que você faz?"],
      ["B", "Cucino e guardo una serie.", "Cozinho e assisto a uma série."],
      ["A", "Che bella vita!", "Que vida boa!"],
    ]),
  },
  {
    id: "it-s-work", title: "La riunione", level: "A2", theme: "work", setting: "Reunião por vídeo com a equipe.",
    speakers: { A: "Responsabile", B: "Tu" },
    lines: lines([
      ["A", "Buongiorno a tutti. Come va il progetto?", "Bom dia a todos. Como vai o projeto?"],
      ["B", "Abbiamo finito la prima parte ieri.", "Terminamos a primeira parte ontem."],
      ["A", "Ottimo. Ci sono problemi?", "Ótimo. Há problemas?"],
      ["B", "Sì, ci serve un po' più di tempo per i test.", "Sim, precisamos de um pouco mais de tempo para os testes."],
      ["A", "D'accordo, ne parliamo venerdì.", "Certo, falamos sobre isso na sexta."],
    ]),
  },
  {
    id: "it-s-health", title: "Dal medico", level: "A2", theme: "health", setting: "Um consultório em Nápoles.",
    speakers: { A: "Medico", B: "Tu" },
    lines: lines([
      ["A", "Buongiorno. Che cosa si sente?", "Bom dia. O que o senhor está sentindo?"],
      ["B", "Ho mal di testa e mal di gola.", "Estou com dor de cabeça e dor de garganta."],
      ["A", "Da quando?", "Desde quando?"],
      ["B", "Da ieri. Stanotte ho avuto la febbre.", "Desde ontem. Esta noite tive febre."],
      ["A", "È un raffreddore. Beva molta acqua e si riposi.", "É um resfriado. Beba bastante água e descanse."],
    ]),
  },
  {
    id: "it-s-social", title: "Ti è piaciuto?", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "Sara", B: "Tu" },
    lines: lines([
      ["A", "Allora, ti è piaciuto il film?", "E aí, você gostou do filme?"],
      ["B", "Sì, moltissimo! La storia è bellissima.", "Sim, muito! A história é linda."],
      ["A", "Secondo me è un po' lungo.", "Na minha opinião é um pouco longo."],
      ["B", "Hai ragione, ma il finale è fantastico.", "Você tem razão, mas o final é fantástico."],
      ["A", "Andiamo a prendere un gelato?", "Vamos tomar um sorvete?"],
    ]),
  },
];

export const DE_SCENES: Dialogue[] = [
  {
    id: "de-s-greetings", title: "Guten Morgen!", level: "PRE_A1", theme: "greetings", setting: "Na escada do prédio, em Berlim.",
    speakers: { A: "Frau Müller", B: "Du" },
    lines: lines([
      ["A", "Guten Morgen! Wie geht es Ihnen?", "Bom dia! Como vai o senhor?"],
      ["B", "Gut, danke. Und Ihnen?", "Bem, obrigado. E a senhora?"],
      ["A", "Sehr gut, danke. Schönen Tag noch!", "Muito bem, obrigada. Tenha um bom dia!"],
      ["B", "Danke, gleichfalls. Tschüss!", "Obrigado, igualmente. Tchau!"],
    ]),
  },
  {
    id: "de-s-numbers", title: "Um wie viel Uhr?", level: "PRE_A1", theme: "numbers", setting: "Ligação entre amigos.",
    speakers: { A: "Jonas", B: "Du" },
    lines: lines([
      ["A", "Um wie viel Uhr treffen wir uns?", "A que horas a gente se encontra?"],
      ["B", "Um halb acht. Passt das?", "Às sete e meia. Pode ser?"],
      ["A", "Ja, das passt. Wie ist deine Nummer?", "Sim, pode. Qual é o seu número?"],
      ["B", "Null, eins, sieben, zwei, vier, sechs, acht, drei.", "Zero, um, sete, dois, quatro, seis, oito, três."],
      ["A", "Super, bis später!", "Ótimo, até mais tarde!"],
    ]),
  },
  {
    id: "de-s-travel", title: "Wo ist der Bahnhof?", level: "A1", theme: "travel", setting: "Uma rua de Munique.",
    speakers: { A: "Du", B: "Passant" },
    lines: lines([
      ["A", "Entschuldigung, wo ist der Bahnhof?", "Com licença, onde fica a estação?"],
      ["B", "Gehen Sie geradeaus und dann links.", "Siga em frente e depois à esquerda."],
      ["A", "Ist das weit?", "É longe?"],
      ["B", "Nein, nur fünf Minuten zu Fuß.", "Não, só cinco minutos a pé."],
      ["A", "Vielen Dank!", "Muito obrigado!"],
    ]),
  },
  {
    id: "de-s-shopping", title: "Im Geschäft", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Hamburgo.",
    speakers: { A: "Verkäuferin", B: "Du" },
    lines: lines([
      ["A", "Hallo, kann ich Ihnen helfen?", "Olá, posso ajudar?"],
      ["B", "Ja, haben Sie dieses Hemd in Größe M?", "Sim, vocês têm esta camisa no tamanho M?"],
      ["A", "Ja, hier bitte. Die Umkleide ist dort hinten.", "Sim, aqui está. O provador fica lá no fundo."],
      ["B", "Es passt. Was kostet es?", "Serviu. Quanto custa?"],
      ["A", "Es kostet dreißig Euro.", "Custa trinta euros."],
      ["B", "Ich nehme es.", "Vou levar."],
    ]),
  },
  {
    id: "de-s-routine", title: "Mein Tag", level: "A1", theme: "routine", setting: "Pausa para o café no trabalho.",
    speakers: { A: "Anna", B: "Du" },
    lines: lines([
      ["A", "Wann stehst du auf?", "Quando você se levanta?"],
      ["B", "Ich stehe um sechs Uhr auf und fahre mit dem Fahrrad zur Arbeit.", "Eu me levanto às seis e vou de bicicleta para o trabalho."],
      ["A", "Und was machst du am Abend?", "E o que você faz à noite?"],
      ["B", "Ich koche und lese ein Buch.", "Eu cozinho e leio um livro."],
      ["A", "Das klingt entspannt!", "Parece tranquilo!"],
    ]),
  },
  {
    id: "de-s-work", title: "Das Team-Meeting", level: "A2", theme: "work", setting: "Reunião por vídeo com a equipe.",
    speakers: { A: "Chefin", B: "Du" },
    lines: lines([
      ["A", "Guten Morgen zusammen. Wie läuft das Projekt?", "Bom dia a todos. Como vai o projeto?"],
      ["B", "Wir haben gestern den ersten Teil fertig gemacht.", "Terminamos a primeira parte ontem."],
      ["A", "Sehr gut. Gibt es Probleme?", "Muito bem. Há problemas?"],
      ["B", "Ja, wir brauchen etwas mehr Zeit für die Tests.", "Sim, precisamos de um pouco mais de tempo para os testes."],
      ["A", "Okay, wir sprechen am Freitag darüber.", "Certo, falamos sobre isso na sexta."],
    ]),
  },
  {
    id: "de-s-health", title: "Beim Arzt", level: "A2", theme: "health", setting: "Um consultório em Colônia.",
    speakers: { A: "Ärztin", B: "Du" },
    lines: lines([
      ["A", "Guten Tag. Was fehlt Ihnen?", "Boa tarde. O que o senhor tem?"],
      ["B", "Ich habe Kopfschmerzen und Halsschmerzen.", "Estou com dor de cabeça e dor de garganta."],
      ["A", "Seit wann?", "Desde quando?"],
      ["B", "Seit gestern. Heute Nacht hatte ich Fieber.", "Desde ontem. Esta noite tive febre."],
      ["A", "Das ist eine Erkältung. Trinken Sie viel Wasser und ruhen Sie sich aus.", "É um resfriado. Beba bastante água e descanse."],
    ]),
  },
  {
    id: "de-s-social", title: "Wie fandest du den Film?", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "Lena", B: "Du" },
    lines: lines([
      ["A", "Wie fandest du den Film?", "O que você achou do filme?"],
      ["B", "Ich fand ihn super! Die Geschichte ist toll.", "Achei ótimo! A história é muito boa."],
      ["A", "Ich finde, er war ein bisschen zu lang.", "Eu acho que foi um pouco longo demais."],
      ["B", "Stimmt, aber das Ende war fantastisch.", "É verdade, mas o final foi fantástico."],
      ["A", "Gehen wir noch etwas trinken?", "Vamos tomar alguma coisa?"],
    ]),
  },
];
