/**
 * Spanish bank for Brazilian learners: the traps that come from Portuguese
 * (ser/estar, por/para, heterossemânticos), pronunciation (RR, J, LL, Z),
 * listening and speaking. First option is the right one.
 */
import { ask, dictation, hear, mc, pair, readAloud, respond, sayIt, sound, type Draft } from "./build";

const grammar: Draft[] = [
  mc("PRE_A1", "ser y estar", "Yo ___ brasileño.", ["soy", "estoy", "es"], "Nacionalidade e identidade: ser."),
  mc("A1", "ser y estar", "¿Dónde ___ el baño?", ["está", "es", "hay"], "Localização de algo definido: estar."),
  mc("A1", "ser y estar", "Hoy ___ muy cansada.", ["estoy", "soy", "tengo"], "Estado passageiro: estar."),
  mc("A1", "hay x está", "___ un banco cerca de aquí.", ["Hay", "Está", "Es"], "Existência (um/uns): hay."),
  mc("A1", "presente", "Nosotros ___ en Madrid.", ["vivimos", "vivemos", "viven"], "Vivir → vivimos (não 'vivemos', que é português)."),
  mc("A1", "gustar", "Me ___ los perros.", ["gustan", "gusta", "gusto"], "Gustar concorda com o que agrada: los perros → gustan."),
  mc("A1", "gustar", "A ella le ___ bailar.", ["gusta", "gustan", "gustas"], "Com verbo no infinitivo: gusta."),
  mc("A2", "artigos", "___ agua está fría.", ["El", "La", "Lo"], "Substantivo feminino que começa com A tônico usa 'el': el agua."),
  mc("A2", "artigos", "___ importante es estudiar todos los días.", ["Lo", "El", "La"], "Lo + adjetivo = 'o que é…' (o importante)."),
  mc("A2", "pretérito indefinido", "Ayer ___ al cine.", ["fui", "iba", "he ido"], "Ação pontual e terminada no passado (ayer): indefinido."),
  mc("A2", "pretérito indefinido", "Ellos ___ la cena anoche.", ["hicieron", "hacieron", "hizo"], "Hacer é irregular: hicieron."),
  mc("A2", "imperfecto", "Cuando era niño, ___ en la playa.", ["vivía", "viví", "vivo"], "Descrição e hábito no passado: imperfecto."),
  mc("B1", "pretérito perfecto", "Este año ___ mucho.", ["he trabajado", "trabajé", "trabajaba"], "Período ainda não terminado (este año): pretérito perfecto (na Espanha)."),
  mc("A2", "por y para", "Este regalo es ___ ti.", ["para", "por", "a"], "Destinatário: para."),
  mc("A2", "por y para", "Gracias ___ tu ayuda.", ["por", "para", "de"], "Motivo, causa: por."),
  mc("B1", "por y para", "Caminamos ___ el parque.", ["por", "para", "en"], "Através de, por dentro de: por."),
  mc("B1", "por y para", "Estudio ___ conseguir un trabajo mejor.", ["para", "por", "de"], "Finalidade: para."),
  mc("A2", "pronomes", "¿El libro? Ya ___ leí.", ["lo", "le", "la"], "Objeto direto masculino: lo."),
  mc("B1", "pronomes", "Se ___ di a María.", ["lo", "le", "la"], "Le + lo vira 'se lo'."),
  mc("A2", "muy x mucho", "Hace ___ calor.", ["mucho", "muy", "muchos"], "Mucho antes de substantivo (calor); muy antes de adjetivo."),
  mc("A2", "muy x mucho", "Es ___ inteligente.", ["muy", "mucho", "mucha"], "Muy + adjetivo."),
  mc("B1", "subjuntivo", "Quiero que ___ conmigo.", ["vengas", "vienes", "venir"], "Querer que + outra pessoa: subjuntivo."),
  mc("B1", "subjuntivo", "Cuando ___ a casa, te llamo.", ["llegue", "llego", "llegaré"], "Cuando + futuro: subjuntivo."),
  mc("B1", "subjuntivo", "Es importante que ___ temprano.", ["salgas", "sales", "salir"], "Expressão de valor + que: subjuntivo."),
  mc("B2", "subjuntivo", "Si ___ más dinero, viajaría.", ["tuviera", "tendría", "tengo"], "Hipótese irreal: si + imperfecto de subjuntivo."),
  mc("B2", "subjuntivo", "Ojalá ___ buen tiempo mañana.", ["haga", "hace", "hará"], "Ojalá + subjuntivo."),
  mc("B2", "condicional compuesto", "Si lo hubiera sabido, te lo ___.", ["habría dicho", "diría", "hubiera dicho a"], "Passado irreal: habría + particípio."),
  mc("C1", "estructuras", "Por mucho que ___, no lo entiendo.", ["lo intente", "lo intento", "intentaré"], "Por mucho que + subjuntivo (concessão)."),
];

const vocab: Draft[] = [
  ask("A2", "heterossemânticos", "O que significa “exquisito”?", ["delicioso, requintado", "esquisito", "exigente"], "Esquisito em espanhol = raro."),
  ask("A2", "heterossemânticos", "O que significa “embarazada”?", ["grávida", "envergonhada", "atrapalhada"], "Envergonhada = avergonzada."),
  ask("A2", "heterossemânticos", "O que significa “oficina”?", ["escritório", "oficina mecânica", "fábrica"], "Oficina mecânica = taller."),
  ask("A2", "heterossemânticos", "O que significa “polvo”?", ["pó, poeira", "polvo (animal)", "povo"], "O animal é pulpo."),
  ask("A2", "heterossemânticos", "O que significa “borracha”?", ["bêbada", "borracha de apagar", "borracharia"], "Borracha de apagar = goma."),
  ask("A2", "heterossemânticos", "O que significa “rato”?", ["um momento, pouco tempo", "rato (animal)", "risco"], "O animal é ratón. 'Un rato' = um tempinho."),
  ask("B1", "heterossemânticos", "O que significa “apellido”?", ["sobrenome", "apelido", "nome do meio"], "Apelido = apodo."),
  ask("B1", "heterossemânticos", "O que significa “cena”?", ["jantar", "cena de filme", "palco"], "Cena de filme = escena."),
  ask("B1", "heterossemânticos", "O que significa “largo”?", ["comprido", "largo", "lento"], "Largo (português) = ancho."),
  ask("B1", "heterossemânticos", "O que significa “contestar”?", ["responder", "contestar, discordar", "contar"], "Contestar el teléfono = atender."),
  mc("A2", "expressões", "Tengo ___ años.", ["treinta", "trinta", "trienta"], "Treinta, com E.", "vocab"),
  mc("B1", "expressões", "Me da ___ hablar en público.", ["vergüenza", "pena", "rabia"], "Me da vergüenza = tenho vergonha.", "vocab"),
];

const listening: Draft[] = [
  dictation("PRE_A1", "Mucho gusto.", "Muito prazer."),
  dictation("A1", "¿Cuánto cuesta?", "Quanto custa?"),
  dictation("A1", "Soy de Brasil.", "Sou do Brasil."),
  dictation("A2", "Ayer fui al mercado.", "Ontem fui ao mercado."),
  dictation("A2", "¿Me puedes ayudar, por favor?", "Pode me ajudar, por favor?"),
  dictation("B1", "Quiero que vengas a mi fiesta.", "Quero que você venha à minha festa."),
  dictation("B1", "Hace tres años que vivo aquí.", "Moro aqui há três anos."),
  dictation("B2", "Si tuviera tiempo, aprendería a tocar la guitarra.", "Se eu tivesse tempo, aprenderia a tocar violão."),
  hear("A1", "El tren sale a las nueve y media.", "A que horas sai o trem?", ["9h30", "9h15", "10h30"]),
  hear("A2", "Lo siento, hoy no puedo. ¿Quedamos mañana?", "O que a pessoa propõe?", ["Encontrar amanhã", "Encontrar hoje mais tarde", "Cancelar"], "Quedar = combinar de se encontrar."),
  hear("B1", "Se me olvidó el móvil en casa, por eso no te contesté.", "Por que a pessoa não respondeu?", ["Esqueceu o celular em casa", "Estava sem bateria", "Estava dormindo"]),
  hear("B2", "No es que no me guste la idea, pero necesitamos más tiempo.", "O que a pessoa pensa?", ["Gosta, mas precisa de mais tempo", "Não gosta da ideia", "Quer começar já"]),
];

const pronunciation: Draft[] = [
  pair("A1", "R x RR", "pero", "perro", "R simples (pero = mas) é um toque; RR (perro = cachorro) é vibrado."),
  pair("A1", "R x RR", "caro", "carro", "Caro: um toque. Carro: vibração múltipla."),
  pair("A2", "J espanhola", "jamón", "amón", "A J é uma aspiração forte no fundo da garganta."),
  pair("A2", "B x V", "vaca", "baca", "Em espanhol B e V soam iguais (/b/). Não morda o lábio no V."),
  sound("A1", "LL e Y", "llamar", "Como soa o LL de “llamar” na maioria dos países?", ["parecido com o 'j' de já ou um 'i' forte", "como o LH de 'calha'", "como L normal"], "Yeísmo: LL e Y soam iguais na maior parte do mundo hispânico."),
  sound("A1", "Ñ", "España", "O Ñ de “España” soa como…", ["NH de 'banha'", "N simples", "NI separado"], "Ñ = NH do português."),
  sound("A2", "Z e C", "zapato", "Na Espanha, o Z de “zapato” soa como…", ["o TH de 'think' (θ)", "Z de 'zebra'", "S de 'sapo'"], "Na Espanha Z e CE/CI soam /θ/; na América Latina, /s/. Nunca como o Z do português."),
  sound("A2", "vogais", "comer", "As vogais do espanhol são…", ["sempre fechadas e curtas", "abertas como 'é' e 'ó'", "nasais como 'ão'"], "Espanhol não tem é/ó abertos nem vogais nasais."),
  sound("A2", "D intervocálico", "cansado", "O D de “cansado” soa…", ["suave, quase um TH de 'this'", "como 'dj' de 'dia'", "mudo"], "Nunca 'cansadjo'. O D entre vogais é suave."),
  readAloud("A1", "frases para ler", "El perro de Rosa corre por la carretera.", "Treine o RR vibrado e o R simples."),
  readAloud("A1", "frases para ler", "Mucho gusto, me llamo Juan.", "LL de llamo, J aspirada de Juan."),
  readAloud("A2", "frases para ler", "La ciudad de Zaragoza es preciosa.", "Z e C antes de E/I."),
  readAloud("B1", "frases para ler", "Tres tristes tigres tragaban trigo en un trigal.", "Trava-língua do R simples."),
];

const speaking: Draft[] = [
  sayIt("PRE_A1", "espanhol", "Meu nome é Ana e sou do Brasil.", "Me llamo Ana y soy de Brasil."),
  sayIt("A1", "espanhol", "Onde fica o banheiro?", "¿Dónde está el baño?"),
  sayIt("A1", "espanhol", "Eu gosto muito de café.", "Me gusta mucho el café."),
  sayIt("A2", "espanhol", "Ontem eu jantei com a minha família.", "Ayer cené con mi familia."),
  sayIt("A2", "espanhol", "Pode falar mais devagar, por favor?", "¿Puede hablar más despacio, por favor?"),
  sayIt("B1", "espanhol", "Quero que você me ligue amanhã.", "Quiero que me llames mañana."),
  sayIt("B2", "espanhol", "Se eu tivesse sabido, teria vindo.", "Si lo hubiera sabido, habría venido."),
  respond("A1", "¿Cómo te llamas y de dónde eres?", "Me llamo Pedro y soy de Recife, en Brasil.", "Nome e origem numa frase completa."),
  respond("A1", "¿Qué haces los fines de semana?", "Los fines de semana descanso y salgo con mis amigos.", "Use o presente."),
  respond("A2", "¿Qué hiciste ayer?", "Ayer trabajé mucho y por la noche vi una película.", "Pretérito indefinido: trabajé, vi, fui."),
  respond("B1", "¿Qué harías si vivieras en otro país?", "Si viviera en otro país, aprendería el idioma y viajaría mucho.", "Si + imperfecto de subjuntivo, condicional.", 6),
  respond("B2", "¿Cuáles son las ventajas de aprender idiomas?", "Por un lado abre puertas en el trabajo, y por otro te permite conocer otras culturas.", "Use conectores: por un lado, por otro, además.", 8),
];

export const ES_BANK: Draft[] = [...grammar, ...vocab, ...listening, ...pronunciation, ...speaking];
