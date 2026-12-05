/** Best-effort server-side fetch of a source's text. NotebookLM has no public API: paste notes instead. */
const UA = "Mozilla/5.0 (compatible; FluentlyBot/1.0)";

function decodeEntities(s: string) {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, " ");
}

import { youtubeId } from "./youtube-id";
export { youtubeId };


async function youtubeTranscript(url: string) {
  const id = youtubeId(url);
  if (!id) throw new Error("link do YouTube inválido");
  const html = await (await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, { headers: { "User-Agent": UA, "Accept-Language": "en" } })).text();
  const title = decodeEntities(html.match(/<title>(.*?)<\/title>/)?.[1]?.replace(/ - YouTube$/, "") ?? "");
  const tracksJson = html.match(/"captionTracks":(\[.*?\])/)?.[1];
  if (!tracksJson) throw new Error("o vídeo não tem legendas públicas");
  const tracks = JSON.parse(tracksJson) as { baseUrl: string; languageCode: string; kind?: string }[];
  const track = tracks.find((t) => t.languageCode.startsWith("en") && t.kind !== "asr") ?? tracks.find((t) => t.languageCode.startsWith("en")) ?? tracks[0];
  const xml = await (await fetch(track.baseUrl, { headers: { "User-Agent": UA } })).text();
  const text = [...xml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => decodeEntities(decodeEntities(m[1]))).join(" ");
  if (!text) throw new Error("legenda vazia");
  return { title, text };
}

async function webText(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const title = decodeEntities(html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1] ?? "");
  const body = html
    .replace(/<(script|style|nav|footer|header|aside|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|div|br)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decodeEntities(body).replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  return { title, text };
}

export async function fetchSourceText(type: string, url: string) {
  if (type === "YOUTUBE") return youtubeTranscript(url);
  if (type === "WEB") return webText(url);
  throw new Error("para NotebookLM e PDF, cole o texto");
}
