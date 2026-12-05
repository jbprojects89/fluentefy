import type { Metadata } from "next";
import Home from "./Home";

export const metadata: Metadata = { title: "Início" };

export default function Page() {
  return <Home />;
}
