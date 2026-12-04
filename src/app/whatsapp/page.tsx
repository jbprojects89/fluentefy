import type { Metadata } from "next";
import Simulator from "./Simulator";

export const metadata: Metadata = { title: "Conversar · Fluente" };

export default function Page() {
  return <Simulator />;
}
