import type { Metadata } from "next";
import Teachers from "./Teachers";

export const metadata: Metadata = { title: "Professores" };

export default function Page() {
  return <Teachers />;
}
