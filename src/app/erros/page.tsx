import type { Metadata } from "next";
import Mistakes from "./Mistakes";

export const metadata: Metadata = { title: "Caderno de erros" };

export default function Page() {
  return <Mistakes />;
}
