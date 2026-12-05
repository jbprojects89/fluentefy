import type { Metadata } from "next";
import Cards from "./Cards";

export const metadata: Metadata = { title: "Flashcards" };

export default function Page() {
  return <Cards />;
}
