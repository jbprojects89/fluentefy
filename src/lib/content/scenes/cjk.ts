import { lines } from "../helpers";
import type { Dialogue } from "../types";

/** Short scenes for Japanese, Korean and Mandarin, with romanization on every line. */

export const JA_SCENES: Dialogue[] = [
  {
    id: "ja-s-greetings", title: "おはようございます (Bom dia)", level: "PRE_A1", theme: "greetings", setting: "Na frente do prédio, de manhã.",
    speakers: { A: "たなかさん", B: "あなた" },
    lines: lines([
      ["A", "おはようございます。", "Bom dia.", "ohayō gozaimasu"],
      ["B", "おはようございます。お元気ですか。", "Bom dia. Como vai?", "ohayō gozaimasu. o-genki desu ka"],
      ["A", "はい、元気です。いってらっしゃい。", "Sim, vou bem. Bom trabalho (vá e volte bem).", "hai, genki desu. itterasshai"],
      ["B", "いってきます！", "Já vou (volto logo)!", "ittekimasu"],
    ]),
  },
  {
    id: "ja-s-numbers", title: "何時ですか (Que horas são?)", level: "PRE_A1", theme: "numbers", setting: "Na estação, esperando o trem.",
    speakers: { A: "あなた", B: "えきいん" },
    lines: lines([
      ["A", "すみません、いま何時ですか。", "Com licença, que horas são agora?", "sumimasen, ima nan-ji desu ka"],
      ["B", "三時十五分です。", "São três e quinze.", "san-ji jūgo-fun desu"],
      ["A", "電車は何時ですか。", "A que horas é o trem?", "densha wa nan-ji desu ka"],
      ["B", "三時半です。", "Às três e meia.", "san-ji han desu"],
      ["A", "ありがとうございます。", "Muito obrigado.", "arigatō gozaimasu"],
    ]),
  },
  {
    id: "ja-s-travel", title: "駅はどこですか (Onde fica a estação?)", level: "A1", theme: "travel", setting: "Uma rua de Quioto.",
    speakers: { A: "あなた", B: "おばあさん" },
    lines: lines([
      ["A", "すみません、駅はどこですか。", "Com licença, onde fica a estação?", "sumimasen, eki wa doko desu ka"],
      ["B", "まっすぐ行って、右です。", "Vá em frente e é à direita.", "massugu itte, migi desu"],
      ["A", "遠いですか。", "É longe?", "tōi desu ka"],
      ["B", "いいえ、歩いて五分です。", "Não, são cinco minutos a pé.", "iie, aruite go-fun desu"],
      ["A", "ありがとうございます。", "Muito obrigado.", "arigatō gozaimasu"],
    ]),
  },
  {
    id: "ja-s-shopping", title: "おみせで (Na loja)", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Osaka.",
    speakers: { A: "てんいん", B: "あなた" },
    lines: lines([
      ["A", "いらっしゃいませ。", "Seja bem-vindo.", "irasshaimase"],
      ["B", "このシャツのMサイズはありますか。", "Tem esta camisa no tamanho M?", "kono shatsu no emu saizu wa arimasu ka"],
      ["A", "はい、こちらです。", "Sim, aqui está.", "hai, kochira desu"],
      ["B", "いくらですか。", "Quanto custa?", "ikura desu ka"],
      ["A", "三千円です。", "São três mil ienes.", "sanzen en desu"],
      ["B", "これをください。", "Vou levar esta, por favor.", "kore o kudasai"],
    ]),
  },
  {
    id: "ja-s-routine", title: "まいにち (Todos os dias)", level: "A1", theme: "routine", setting: "Conversa com uma colega de classe.",
    speakers: { A: "ゆき", B: "あなた" },
    lines: lines([
      ["A", "毎朝何時に起きますか。", "A que horas você acorda toda manhã?", "maiasa nan-ji ni okimasu ka"],
      ["B", "六時に起きます。", "Acordo às seis.", "roku-ji ni okimasu"],
      ["A", "夜は何をしますか。", "O que você faz à noite?", "yoru wa nani o shimasu ka"],
      ["B", "晩ごはんを食べて、テレビを見ます。", "Janto e assisto à TV.", "bangohan o tabete, terebi o mimasu"],
    ]),
  },
  {
    id: "ja-s-work", title: "かいぎ (Reunião)", level: "A2", theme: "work", setting: "Reunião rápida no escritório.",
    speakers: { A: "ぶちょう", B: "あなた" },
    lines: lines([
      ["A", "プロジェクトはどうですか。", "Como está o projeto?", "purojekuto wa dō desu ka"],
      ["B", "昨日、最初の部分が終わりました。", "Ontem terminamos a primeira parte.", "kinō, saisho no bubun ga owarimashita"],
      ["A", "いいですね。問題はありますか。", "Que bom. Há algum problema?", "ii desu ne. mondai wa arimasu ka"],
      ["B", "テストにもう少し時間が必要です。", "Precisamos de um pouco mais de tempo para os testes.", "tesuto ni mō sukoshi jikan ga hitsuyō desu"],
      ["A", "わかりました。金曜日に話しましょう。", "Entendi. Vamos conversar na sexta.", "wakarimashita. kin'yōbi ni hanashimashō"],
    ]),
  },
  {
    id: "ja-s-health", title: "びょういんで (No hospital)", level: "A2", theme: "health", setting: "Uma clínica em Tóquio.",
    speakers: { A: "いしゃ", B: "あなた" },
    lines: lines([
      ["A", "どうしましたか。", "O que aconteceu?", "dō shimashita ka"],
      ["B", "頭が痛いです。のども痛いです。", "Estou com dor de cabeça. A garganta também dói.", "atama ga itai desu. nodo mo itai desu"],
      ["A", "いつからですか。", "Desde quando?", "itsu kara desu ka"],
      ["B", "昨日からです。", "Desde ontem.", "kinō kara desu"],
      ["A", "かぜですね。たくさん休んでください。", "É um resfriado. Descanse bastante.", "kaze desu ne. takusan yasunde kudasai"],
    ]),
  },
  {
    id: "ja-s-social", title: "えいが (O filme)", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "けん", B: "あなた" },
    lines: lines([
      ["A", "映画はどうでしたか。", "Como foi o filme?", "eiga wa dō deshita ka"],
      ["B", "とてもおもしろかったです。", "Foi muito interessante.", "totemo omoshirokatta desu"],
      ["A", "ぼくはちょっと長いと思いました。", "Eu achei um pouco longo.", "boku wa chotto nagai to omoimashita"],
      ["B", "そうですね。でも、最後はよかったです。", "É verdade. Mas o final foi bom.", "sō desu ne. demo, saigo wa yokatta desu"],
    ]),
  },
];

export const KO_SCENES: Dialogue[] = [
  {
    id: "ko-s-greetings", title: "안녕하세요 (Olá)", level: "PRE_A1", theme: "greetings", setting: "No elevador do prédio.",
    speakers: { A: "이웃", B: "나" },
    lines: lines([
      ["A", "안녕하세요!", "Olá!", "annyeonghaseyo"],
      ["B", "안녕하세요. 잘 지내셨어요?", "Olá. Como tem passado?", "annyeonghaseyo. jal jinaesyeosseoyo?"],
      ["A", "네, 잘 지냈어요. 좋은 하루 보내세요!", "Sim, tudo bem. Tenha um bom dia!", "ne, jal jinaesseoyo. joeun haru bonaeseyo"],
      ["B", "감사합니다. 안녕히 가세요!", "Obrigado. Tchau (vá em paz)!", "gamsahamnida. annyeonghi gaseyo"],
    ]),
  },
  {
    id: "ko-s-intro", title: "자기소개 (Apresentação)", level: "PRE_A1", theme: "intro", setting: "Primeiro dia no curso de coreano.",
    speakers: { A: "민준", B: "나" },
    lines: lines([
      ["A", "안녕하세요. 저는 민준이에요.", "Olá. Eu sou o Min-jun.", "annyeonghaseyo. jeoneun minjun-ieyo"],
      ["B", "안녕하세요. 저는 마리아예요.", "Olá. Eu sou a Maria.", "annyeonghaseyo. jeoneun maria-yeyo"],
      ["A", "어느 나라 사람이에요?", "De que país você é?", "eoneu nara saram-ieyo?"],
      ["B", "브라질 사람이에요.", "Sou brasileira.", "beurajil saram-ieyo"],
      ["A", "만나서 반가워요!", "Prazer em conhecer!", "mannaseo bangawoyo"],
    ]),
  },
  {
    id: "ko-s-numbers", title: "몇 시예요? (Que horas são?)", level: "PRE_A1", theme: "numbers", setting: "Ligação entre amigos.",
    speakers: { A: "지우", B: "나" },
    lines: lines([
      ["A", "내일 몇 시에 만나요?", "A que horas a gente se encontra amanhã?", "naeil myeot sie mannayo?"],
      ["B", "일곱 시 반에 만나요.", "Vamos nos encontrar às sete e meia.", "ilgop si bane mannayo"],
      ["A", "좋아요. 전화번호가 뭐예요?", "Ótimo. Qual é o seu telefone?", "joayo. jeonhwabeonhoga mwoyeyo?"],
      ["B", "공일공, 일이삼사, 오육칠팔이에요.", "É 010, 1234, 5678.", "gong-il-gong, il-i-sam-sa, o-yuk-chil-pal-ieyo"],
    ]),
  },
  {
    id: "ko-s-travel", title: "역이 어디예요? (Onde fica a estação?)", level: "A1", theme: "travel", setting: "Uma rua de Busan.",
    speakers: { A: "나", B: "아저씨" },
    lines: lines([
      ["A", "실례합니다. 지하철역이 어디예요?", "Com licença. Onde fica a estação de metrô?", "sillyehamnida. jihacheollyeogi eodiyeyo?"],
      ["B", "쭉 가서 왼쪽으로 가세요.", "Siga em frente e vire à esquerda.", "jjuk gaseo oenjjogeuro gaseyo"],
      ["A", "멀어요?", "É longe?", "meoreoyo?"],
      ["B", "아니요, 걸어서 오 분이에요.", "Não, são cinco minutos a pé.", "aniyo, georeoseo o bun-ieyo"],
      ["A", "감사합니다!", "Obrigado!", "gamsahamnida"],
    ]),
  },
  {
    id: "ko-s-shopping", title: "가게에서 (Na loja)", level: "A1", theme: "shopping", setting: "Uma loja de roupas em Seul.",
    speakers: { A: "점원", B: "나" },
    lines: lines([
      ["A", "어서 오세요!", "Seja bem-vindo!", "eoseo oseyo"],
      ["B", "이 셔츠 M 사이즈 있어요?", "Tem esta camisa no tamanho M?", "i syeocheu em saijeu isseoyo?"],
      ["A", "네, 여기 있어요.", "Sim, aqui está.", "ne, yeogi isseoyo"],
      ["B", "얼마예요?", "Quanto custa?", "eolmayeyo?"],
      ["A", "삼만 원이에요.", "São trinta mil wons.", "samman won-ieyo"],
      ["B", "이거 주세요.", "Vou levar esta, por favor.", "igeo juseyo"],
    ]),
  },
  {
    id: "ko-s-routine", title: "하루 일과 (Minha rotina)", level: "A1", theme: "routine", setting: "Conversa com um colega.",
    speakers: { A: "서연", B: "나" },
    lines: lines([
      ["A", "보통 몇 시에 일어나요?", "Normalmente a que horas você acorda?", "botong myeot sie ireonayo?"],
      ["B", "여섯 시에 일어나요.", "Acordo às seis.", "yeoseot sie ireonayo"],
      ["A", "저녁에는 뭐 해요?", "O que você faz à noite?", "jeonyeogeneun mwo haeyo?"],
      ["B", "저녁을 먹고 드라마를 봐요.", "Janto e assisto a dramas.", "jeonyeogeul meokgo deuramareul bwayo"],
    ]),
  },
  {
    id: "ko-s-work", title: "회의 (Reunião)", level: "A2", theme: "work", setting: "Reunião rápida da equipe.",
    speakers: { A: "팀장님", B: "나" },
    lines: lines([
      ["A", "프로젝트는 어떻게 되고 있어요?", "Como está indo o projeto?", "peurojekteuneun eotteoke doego isseoyo?"],
      ["B", "어제 첫 번째 부분을 끝냈어요.", "Ontem terminamos a primeira parte.", "eoje cheot beonjjae bubuneul kkeunnaesseoyo"],
      ["A", "좋아요. 문제가 있어요?", "Ótimo. Há algum problema?", "joayo. munjega isseoyo?"],
      ["B", "테스트에 시간이 조금 더 필요해요.", "Precisamos de um pouco mais de tempo para os testes.", "teseuteue sigani jogeum deo piryohaeyo"],
    ]),
  },
  {
    id: "ko-s-health", title: "병원에서 (No hospital)", level: "A2", theme: "health", setting: "Uma clínica em Seul.",
    speakers: { A: "의사", B: "나" },
    lines: lines([
      ["A", "어디가 아파요?", "Onde está doendo?", "eodiga apayo?"],
      ["B", "머리가 아프고 목도 아파요.", "Estou com dor de cabeça e a garganta também dói.", "meoriga apeugo mokdo apayo"],
      ["A", "언제부터 아팠어요?", "Desde quando está doendo?", "eonjebuteo apasseoyo?"],
      ["B", "어제부터요.", "Desde ontem.", "eojebuteoyo"],
      ["A", "감기예요. 푹 쉬세요.", "É um resfriado. Descanse bem.", "gamgiyeyo. puk swiseyo"],
    ]),
  },
  {
    id: "ko-s-social", title: "영화 어땠어요? (Como foi o filme?)", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "하은", B: "나" },
    lines: lines([
      ["A", "영화 어땠어요?", "Como foi o filme?", "yeonghwa eottaesseoyo?"],
      ["B", "정말 재미있었어요!", "Foi muito divertido!", "jeongmal jaemiisseosseoyo"],
      ["A", "저는 좀 길다고 생각했어요.", "Eu achei um pouco longo.", "jeoneun jom gildago saenggakaesseoyo"],
      ["B", "맞아요. 그래도 마지막이 좋았어요.", "É verdade. Mesmo assim, o final foi bom.", "majayo. geuraedo majimagi joasseoyo"],
    ]),
  },
];

export const ZH_SCENES: Dialogue[] = [
  {
    id: "zh-s-greetings", title: "早上好 (Bom dia)", level: "PRE_A1", theme: "greetings", setting: "No portão do prédio, de manhã.",
    speakers: { A: "王阿姨", B: "我" },
    lines: lines([
      ["A", "早上好！", "Bom dia!", "zǎoshang hǎo"],
      ["B", "王阿姨，早上好！您好吗？", "Bom dia, tia Wang! A senhora está bem?", "Wáng āyí, zǎoshang hǎo! nín hǎo ma?"],
      ["A", "我很好，谢谢。你呢？", "Estou bem, obrigada. E você?", "wǒ hěn hǎo, xièxie. nǐ ne?"],
      ["B", "我也很好。再见！", "Também estou bem. Tchau!", "wǒ yě hěn hǎo. zàijiàn"],
    ]),
  },
  {
    id: "zh-s-intro", title: "自我介绍 (Apresentação)", level: "PRE_A1", theme: "intro", setting: "Primeiro dia na aula de mandarim.",
    speakers: { A: "林老师", B: "我" },
    lines: lines([
      ["A", "你好！我姓林。你叫什么名字？", "Olá! Meu sobrenome é Lin. Como você se chama?", "nǐ hǎo! wǒ xìng Lín. nǐ jiào shénme míngzi?"],
      ["B", "我叫卡洛斯。", "Eu me chamo Carlos.", "wǒ jiào Kǎluòsī"],
      ["A", "你是哪国人？", "De que país você é?", "nǐ shì nǎ guó rén?"],
      ["B", "我是巴西人。", "Sou brasileiro.", "wǒ shì Bāxī rén"],
      ["A", "认识你很高兴！", "Muito prazer em te conhecer!", "rènshi nǐ hěn gāoxìng"],
    ]),
  },
  {
    id: "zh-s-numbers", title: "几点？ (Que horas?)", level: "PRE_A1", theme: "numbers", setting: "Mensagem de voz entre amigos.",
    speakers: { A: "小李", B: "我" },
    lines: lines([
      ["A", "我们明天几点见？", "A que horas a gente se vê amanhã?", "wǒmen míngtiān jǐ diǎn jiàn?"],
      ["B", "七点半，好吗？", "Às sete e meia, pode ser?", "qī diǎn bàn, hǎo ma?"],
      ["A", "好。你的电话号码是多少？", "Pode. Qual é o seu número de telefone?", "hǎo. nǐ de diànhuà hàomǎ shì duōshao?"],
      ["B", "一三八，一二三四，五六七八。", "138, 1234, 5678.", "yāo sān bā, yāo èr sān sì, wǔ liù qī bā"],
    ]),
  },
  {
    id: "zh-s-travel", title: "地铁站在哪儿？ (Onde fica o metrô?)", level: "A1", theme: "travel", setting: "Uma rua de Xangai.",
    speakers: { A: "我", B: "大叔" },
    lines: lines([
      ["A", "请问，地铁站在哪儿？", "Com licença, onde fica a estação de metrô?", "qǐngwèn, dìtiě zhàn zài nǎr?"],
      ["B", "一直走，然后往右拐。", "Siga em frente e depois vire à direita.", "yìzhí zǒu, ránhòu wǎng yòu guǎi"],
      ["A", "远吗？", "É longe?", "yuǎn ma?"],
      ["B", "不远，走路五分钟。", "Não é longe, cinco minutos a pé.", "bù yuǎn, zǒulù wǔ fēnzhōng"],
      ["A", "谢谢！", "Obrigado!", "xièxie"],
    ]),
  },
  {
    id: "zh-s-shopping", title: "买衣服 (Comprando roupa)", level: "A1", theme: "shopping", setting: "Uma loja em Pequim.",
    speakers: { A: "店员", B: "我" },
    lines: lines([
      ["A", "欢迎光临！", "Seja bem-vindo!", "huānyíng guānglín"],
      ["B", "这件衬衫有中号的吗？", "Tem esta camisa no tamanho médio?", "zhè jiàn chènshān yǒu zhōnghào de ma?"],
      ["A", "有，给您。", "Tem, aqui está.", "yǒu, gěi nín"],
      ["B", "多少钱？", "Quanto custa?", "duōshao qián?"],
      ["A", "一百五十块。", "Cento e cinquenta yuans.", "yìbǎi wǔshí kuài"],
      ["B", "好，我买这件。", "Certo, vou levar esta.", "hǎo, wǒ mǎi zhè jiàn"],
    ]),
  },
  {
    id: "zh-s-routine", title: "我的一天 (Meu dia)", level: "A1", theme: "routine", setting: "Conversa com uma colega.",
    speakers: { A: "小张", B: "我" },
    lines: lines([
      ["A", "你每天几点起床？", "A que horas você se levanta todo dia?", "nǐ měitiān jǐ diǎn qǐchuáng?"],
      ["B", "我六点起床。", "Eu me levanto às seis.", "wǒ liù diǎn qǐchuáng"],
      ["A", "晚上你做什么？", "O que você faz à noite?", "wǎnshang nǐ zuò shénme?"],
      ["B", "我做饭，然后看电视。", "Eu cozinho e depois vejo TV.", "wǒ zuò fàn, ránhòu kàn diànshì"],
    ]),
  },
  {
    id: "zh-s-work", title: "开会 (Reunião)", level: "A2", theme: "work", setting: "Reunião rápida da equipe.",
    speakers: { A: "经理", B: "我" },
    lines: lines([
      ["A", "项目怎么样了？", "Como está o projeto?", "xiàngmù zěnmeyàng le?"],
      ["B", "昨天我们做完了第一部分。", "Ontem terminamos a primeira parte.", "zuótiān wǒmen zuòwán le dì-yī bùfen"],
      ["A", "很好。有问题吗？", "Muito bem. Há algum problema?", "hěn hǎo. yǒu wèntí ma?"],
      ["B", "测试还需要一点时间。", "Os testes ainda precisam de um pouco de tempo.", "cèshì hái xūyào yìdiǎn shíjiān"],
    ]),
  },
  {
    id: "zh-s-health", title: "看医生 (No médico)", level: "A2", theme: "health", setting: "Uma clínica em Cantão.",
    speakers: { A: "医生", B: "我" },
    lines: lines([
      ["A", "你哪儿不舒服？", "O que você está sentindo?", "nǐ nǎr bù shūfu?"],
      ["B", "我头疼，嗓子也疼。", "Estou com dor de cabeça e de garganta.", "wǒ tóu téng, sǎngzi yě téng"],
      ["A", "从什么时候开始的？", "Desde quando?", "cóng shénme shíhou kāishǐ de?"],
      ["B", "从昨天开始的。", "Desde ontem.", "cóng zuótiān kāishǐ de"],
      ["A", "你感冒了。多喝水，好好休息。", "Você pegou um resfriado. Beba bastante água e descanse.", "nǐ gǎnmào le. duō hē shuǐ, hǎohǎo xiūxi"],
    ]),
  },
  {
    id: "zh-s-social", title: "电影怎么样？ (E o filme?)", level: "A2", theme: "social", setting: "Saindo do cinema.",
    speakers: { A: "小美", B: "我" },
    lines: lines([
      ["A", "你觉得这个电影怎么样？", "O que você achou deste filme?", "nǐ juéde zhège diànyǐng zěnmeyàng?"],
      ["B", "我觉得很有意思！", "Achei muito interessante!", "wǒ juéde hěn yǒu yìsi"],
      ["A", "我觉得有点儿长。", "Eu achei um pouco longo.", "wǒ juéde yǒudiǎnr cháng"],
      ["B", "对，可是结尾很好。", "É, mas o final foi bom.", "duì, kěshì jiéwěi hěn hǎo"],
    ]),
  },
];
