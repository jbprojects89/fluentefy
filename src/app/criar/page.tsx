import type { Metadata } from "next";
import Create from "./Create";

export const metadata: Metadata = { title: "Criar e falar" };

export default function Page() {
  return <Create />;
}
