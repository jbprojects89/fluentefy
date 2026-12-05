import type { Metadata } from "next";
import Exams from "./Exams";

export const metadata: Metadata = { title: "Simulados" };

export default function Page() {
  return <Exams />;
}
