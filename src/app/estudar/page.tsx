import type { Metadata } from "next";
import Study from "./Study";

export const metadata: Metadata = { title: "Estudar · Fluente" };

export default function Page() {
  return <Study />;
}
