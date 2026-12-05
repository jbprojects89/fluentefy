import type { Metadata } from "next";
import Course from "./Course";

export const metadata: Metadata = { title: "Curso" };

export default function Page() {
  return <Course />;
}
