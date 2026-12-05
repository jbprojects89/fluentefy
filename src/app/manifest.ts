import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fluently: idiomas do zero à fluência",
    short_name: "Fluently",
    description: "Curso, flashcards, tutor de IA, vídeos de conversação e simulados em 8 idiomas.",
    id: "/inicio",
    start_url: "/inicio",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fafaf9",
    theme_color: "#5b3fe4",
    categories: ["education"],
    lang: "pt-BR",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Flashcards", url: "/flashcards" },
      { name: "Conversar com a IA", url: "/conversar" },
      { name: "Praticar", url: "/praticar" },
    ],
  };
}
