import type { LangCode } from "./types";

export type ResourceKind = "video" | "podcast" | "leitura" | "curso" | "pronuncia" | "dicionario" | "flashcards" | "noticias" | "exame";

export interface Resource {
  name: string;
  url: string;
  kind: ResourceKind;
  level: string; // e.g. "A1–B1"
  why: string; // Portuguese, one line
  free: boolean;
}

export const KIND_LABEL: Record<ResourceKind, string> = {
  video: "Vídeos",
  podcast: "Podcasts",
  leitura: "Leitura graduada",
  curso: "Cursos gratuitos",
  pronuncia: "Pronúncia",
  dicionario: "Dicionários",
  flashcards: "Flashcards e frases",
  noticias: "Notícias fáceis",
  exame: "Preparação para exames",
};

/** Free, reputable resources, picked by skill and level. Links go to the official sites. */
export const RESOURCES: Record<LangCode | "all", Resource[]> = {
  all: [
    { name: "Tatoeba", url: "https://tatoeba.org", kind: "flashcards", level: "A1–C2", why: "Milhões de frases reais traduzidas, com áudio, em dezenas de idiomas.", free: true },
    { name: "Anki", url: "https://apps.ankiweb.net", kind: "flashcards", level: "Todos", why: "O app de repetição espaçada mais usado do mundo, com baralhos prontos.", free: true },
    { name: "Forvo", url: "https://forvo.com", kind: "pronuncia", level: "Todos", why: "Pronúncia de palavras gravada por falantes nativos.", free: true },
    { name: "Wiktionary", url: "https://www.wiktionary.org", kind: "dicionario", level: "Todos", why: "Dicionário aberto com etimologia, conjugação e pronúncia.", free: true },
    { name: "Language Reactor", url: "https://www.languagereactor.com", kind: "video", level: "A2–C2", why: "Legendas duplas no YouTube e Netflix para aprender com séries.", free: true },
    { name: "LingQ (plano grátis)", url: "https://www.lingq.com", kind: "leitura", level: "A1–C2", why: "Leitura com áudio e marcação de palavras desconhecidas.", free: true },
  ],
  en: [
    { name: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish", kind: "curso", level: "A1–C1", why: "Cursos completos, gramática, vocabulário e o famoso 6 Minute English.", free: true },
    { name: "British Council LearnEnglish", url: "https://learnenglish.britishcouncil.org", kind: "curso", level: "A1–C1", why: "Exercícios de listening, reading, writing e gramática por nível.", free: true },
    { name: "VOA Learning English", url: "https://learningenglish.voanews.com", kind: "noticias", level: "A2–B2", why: "Notícias em inglês lento e claro, com transcrição.", free: true },
    { name: "News in Levels", url: "https://www.newsinlevels.com", kind: "noticias", level: "A1–B2", why: "A mesma notícia escrita em 3 níveis de dificuldade.", free: true },
    { name: "Breaking News English", url: "https://breakingnewsenglish.com", kind: "noticias", level: "A2–C1", why: "Notícias com dezenas de exercícios prontos.", free: true },
    { name: "Cambridge Write & Improve", url: "https://writeandimprove.com", kind: "exame", level: "A1–C2", why: "Correção automática de redações no padrão Cambridge.", free: true },
    { name: "Cambridge English: exames", url: "https://www.cambridgeenglish.org/exams-and-tests/", kind: "exame", level: "A2–C2", why: "Provas de exemplo oficiais (KET, PET, FCE, CAE, CPE).", free: true },
    { name: "YouGlish", url: "https://youglish.com", kind: "pronuncia", level: "A2–C2", why: "Ouça qualquer palavra em milhares de vídeos reais.", free: true },
    { name: "Rachel's English", url: "https://www.youtube.com/@rachelsenglish", kind: "pronuncia", level: "A2–C1", why: "Pronúncia americana explicada som por som.", free: true },
    { name: "English with Lucy", url: "https://www.youtube.com/@EnglishwithLucy", kind: "video", level: "A2–B2", why: "Gramática, vocabulário e pronúncia britânica.", free: true },
    { name: "TED Talks", url: "https://www.ted.com/talks", kind: "video", level: "B1–C2", why: "Palestras com transcrição e legendas em vários idiomas.", free: true },
    { name: "Project Gutenberg", url: "https://www.gutenberg.org", kind: "leitura", level: "B2–C2", why: "Mais de 70 mil livros clássicos gratuitos.", free: true },
    { name: "Cambridge Dictionary", url: "https://dictionary.cambridge.org", kind: "dicionario", level: "Todos", why: "Dicionário com nível CEFR, áudio UK/US e tradução para português.", free: true },
    { name: "Grammarly (grátis)", url: "https://www.grammarly.com", kind: "flashcards", level: "B1–C2", why: "Corretor de escrita em tempo real.", free: true },
  ],
  es: [
    { name: "Dreaming Spanish", url: "https://www.dreamingspanish.com", kind: "video", level: "A1–C1", why: "Milhares de vídeos de input compreensível por nível.", free: true },
    { name: "Easy Spanish", url: "https://www.youtube.com/@EasySpanish", kind: "video", level: "A2–B2", why: "Entrevistas reais na rua com legenda dupla.", free: true },
    { name: "Coffee Break Spanish", url: "https://coffeebreaklanguages.com/spanish/", kind: "podcast", level: "A1–B2", why: "Podcast guiado do zero, ótimo para o trajeto.", free: true },
    { name: "RAE: Diccionario", url: "https://dle.rae.es", kind: "dicionario", level: "Todos", why: "O dicionário oficial da língua espanhola.", free: true },
    { name: "Instituto Cervantes: DELE", url: "https://examenes.cervantes.es", kind: "exame", level: "A1–C2", why: "Modelos de prova oficiais do DELE e do SIELE.", free: true },
    { name: "SpanishDict", url: "https://www.spanishdict.com", kind: "dicionario", level: "Todos", why: "Dicionário, conjugador e exercícios de gramática.", free: true },
  ],
  fr: [
    { name: "TV5Monde Apprendre", url: "https://apprendre.tv5monde.com", kind: "curso", level: "A1–C1", why: "Vídeos com exercícios por nível, do canal francófono oficial.", free: true },
    { name: "RFI Français facile", url: "https://francaisfacile.rfi.fr", kind: "noticias", level: "A2–B2", why: "Notícias em francês fácil com áudio e exercícios.", free: true },
    { name: "Easy French", url: "https://www.youtube.com/@EasyFrench", kind: "video", level: "A2–B2", why: "Franceses falando na rua, com legenda dupla.", free: true },
    { name: "Coffee Break French", url: "https://coffeebreaklanguages.com/french/", kind: "podcast", level: "A1–B2", why: "Podcast guiado do zero.", free: true },
    { name: "France Éducation: DELF/DALF", url: "https://www.france-education-international.fr", kind: "exame", level: "A1–C2", why: "Exemplos oficiais de provas DELF e DALF.", free: true },
    { name: "WordReference FR", url: "https://www.wordreference.com/fren/", kind: "dicionario", level: "Todos", why: "Dicionário com fórum de dúvidas de nativos.", free: true },
  ],
  it: [
    { name: "Easy Italian", url: "https://www.youtube.com/@EasyItalian", kind: "video", level: "A2–B2", why: "Italianos falando na rua com legenda dupla.", free: true },
    { name: "Coffee Break Italian", url: "https://coffeebreaklanguages.com/italian/", kind: "podcast", level: "A1–B2", why: "Podcast guiado do zero.", free: true },
    { name: "RAI Italiano", url: "https://www.raiplay.it", kind: "video", level: "B1–C2", why: "Séries, documentários e notícias da TV pública italiana.", free: true },
    { name: "Treccani", url: "https://www.treccani.it/vocabolario/", kind: "dicionario", level: "Todos", why: "O dicionário de referência do italiano.", free: true },
    { name: "Università per Stranieri di Siena: CILS", url: "https://cils.unistrasi.it", kind: "exame", level: "A1–C2", why: "Provas de exemplo oficiais da certificação CILS.", free: true },
  ],
  de: [
    { name: "DW Learn German (Nicos Weg)", url: "https://learngerman.dw.com", kind: "curso", level: "A1–B1", why: "Curso completo em vídeo da Deutsche Welle, de graça.", free: true },
    { name: "Easy German", url: "https://www.youtube.com/@EasyGerman", kind: "video", level: "A2–B2", why: "Alemães falando na rua, com legenda dupla.", free: true },
    { name: "Nachrichtenleicht", url: "https://www.nachrichtenleicht.de", kind: "noticias", level: "A2–B1", why: "Notícias da semana em alemão simples.", free: true },
    { name: "Goethe-Institut: exemplos de prova", url: "https://www.goethe.de/de/spr/prf.html", kind: "exame", level: "A1–C2", why: "Modelos oficiais das provas Goethe-Zertifikat.", free: true },
    { name: "DWDS", url: "https://www.dwds.de", kind: "dicionario", level: "Todos", why: "Dicionário digital da língua alemã com exemplos reais.", free: true },
  ],
  ja: [
    { name: "NHK News Web Easy", url: "https://www3.nhk.or.jp/news/easy/", kind: "noticias", level: "A2–B1", why: "Notícias em japonês fácil, com furigana e áudio.", free: true },
    { name: "NHK World: Learn Japanese", url: "https://www3.nhk.or.jp/nhkworld/en/learnjapanese/", kind: "curso", level: "A1–A2", why: "Curso gratuito em episódios curtos de áudio e vídeo.", free: true },
    { name: "Tae Kim's Guide", url: "https://guidetojapanese.org/learn/", kind: "curso", level: "A1–B2", why: "Gramática japonesa explicada do jeito que se fala.", free: true },
    { name: "Jisho", url: "https://jisho.org", kind: "dicionario", level: "Todos", why: "Dicionário com kanji, exemplos e leitura.", free: true },
    { name: "JLPT oficial", url: "https://www.jlpt.jp/e/samples/", kind: "exame", level: "N5–N1", why: "Questões de exemplo oficiais do JLPT.", free: true },
  ],
  ko: [
    { name: "Talk To Me In Korean", url: "https://talktomeinkorean.com", kind: "curso", level: "A1–B2", why: "Lições em áudio e vídeo, muito material gratuito.", free: true },
    { name: "How to Study Korean", url: "https://www.howtostudykorean.com", kind: "curso", level: "A1–C1", why: "Curso escrito completo, unidade por unidade.", free: true },
    { name: "Naver Dictionary", url: "https://korean.dict.naver.com", kind: "dicionario", level: "Todos", why: "O dicionário mais usado pelos coreanos.", free: true },
    { name: "TOPIK oficial", url: "https://www.topik.go.kr", kind: "exame", level: "TOPIK 1–6", why: "Provas anteriores do TOPIK para download.", free: true },
  ],
  zh: [
    { name: "Mandarin Corner", url: "https://www.youtube.com/@MandarinCorner2", kind: "video", level: "A2–B2", why: "Vídeos com legenda em hanzi, pinyin e inglês.", free: true },
    { name: "Du Chinese (grátis parcial)", url: "https://www.duchinese.net", kind: "leitura", level: "A1–B2", why: "Histórias graduadas com áudio e pinyin.", free: true },
    { name: "Pleco", url: "https://www.pleco.com", kind: "dicionario", level: "Todos", why: "Dicionário de chinês com reconhecimento de caracteres.", free: true },
    { name: "Chinese Grammar Wiki", url: "https://resources.allsetlearning.com/chinese/grammar/", kind: "curso", level: "A1–C1", why: "Toda a gramática do mandarim organizada por nível HSK.", free: true },
    { name: "HSK oficial (Chinese Test)", url: "https://www.chinesetest.cn", kind: "exame", level: "HSK 1–9", why: "Informações e provas de exemplo do HSK.", free: true },
  ],
};
