import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Practice from "./Practice";
import { PRACTICE_SKILLS } from "./skills";

export function generateStaticParams() {
  return PRACTICE_SKILLS.map((skill) => ({ skill }));
}

export async function generateMetadata({ params }: PageProps<"/praticar/[skill]">): Promise<Metadata> {
  const { skill } = await params;
  return { title: skill === "pronuncia" ? "Pronúncia" : skill.charAt(0).toUpperCase() + skill.slice(1) };
}

export default async function Page({ params }: PageProps<"/praticar/[skill]">) {
  const { skill } = await params;
  if (!(PRACTICE_SKILLS as readonly string[]).includes(skill)) notFound();
  return <Practice skill={skill as (typeof PRACTICE_SKILLS)[number]} />;
}
