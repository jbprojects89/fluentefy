import type { Metadata } from "next";
import Languages from "./Languages";

export const metadata: Metadata = { title: "Idiomas" };

export default function Page() {
  return <Languages />;
}
