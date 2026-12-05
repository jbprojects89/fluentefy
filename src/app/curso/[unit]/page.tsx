import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { THEMES } from "@/lib/content/types";
import Lesson from "./Lesson";

export function generateStaticParams() {
  return THEMES.map((t) => ({ unit: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/curso/[unit]">): Promise<Metadata> {
  const { unit } = await params;
  return { title: THEMES.find((t) => t.id === unit)?.label ?? "Lição" };
}

export default async function Page({ params }: PageProps<"/curso/[unit]">) {
  const { unit } = await params;
  const theme = THEMES.find((t) => t.id === unit);
  if (!theme) notFound();
  return <Lesson theme={theme.id} />;
}
