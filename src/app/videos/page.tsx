import type { Metadata } from "next";
import Videos from "./Videos";

export const metadata: Metadata = { title: "Vídeos" };

export default function Page() {
  return <Videos />;
}
