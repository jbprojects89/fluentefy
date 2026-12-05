"use client";

import Link from "next/link";
import { SKILL_KEYS, type LearnerState } from "@/lib/learn/store";

const HREF: Record<string, string> = { listening: "/praticar/listening", speaking: "/praticar/speaking", pronunciation: "/praticar/pronuncia", reading: "/praticar/reading", writing: "/praticar/writing" };

/** The five skills, each with its moving-average score and a link to train it. */
export function SkillBars({ s }: { s: LearnerState }) {
  return (
    <section className="card" aria-labelledby="hab">
      <div className="flex items-baseline justify-between">
        <h2 id="hab" className="font-semibold">Suas 5 habilidades</h2>
        <Link href="/praticar" className="text-sm text-accent">Treinar →</Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {SKILL_KEYS.map((k) => {
          const v = s.skills[k.key];
          return (
            <li key={k.key}>
              <Link href={HREF[k.key]} className="block rounded-xl p-2 hover:bg-bg">
                <div className="flex justify-between text-sm">
                  <span>{k.icon} {k.label}</span>
                  <span className="text-muted">{v == null ? "sem medição" : `${Math.round(v)}%`}</span>
                </div>
                <div className="bar mt-1.5"><span style={{ width: `${v ?? 0}%` }} /></div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
