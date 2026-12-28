"use client";

import type { Look } from "@/lib/tutors";

export type Mood = "idle" | "happy" | "concerned" | "thinking" | "listening" | "cheer";

/**
 * A simple flat, animated character. No image files: everything is SVG so it
 * scales, works offline and themes well. Animations live in globals.css:
 * breathing (idle), blinking, a talking mouth, head bob, thinking dots and
 * listening waves. `mouth` (0..1) lets the caller open the mouth with the words.
 */
export function Character({
  look,
  mood = "idle",
  talking = false,
  mouth,
  size = 120,
  label,
}: {
  look: Look;
  mood?: Mood;
  talking?: boolean;
  mouth?: number;
  size?: number;
  label?: string;
}) {
  const open = talking ? 2 + 5 * (mouth ?? 0.6) : 0;
  const brow = mood === "concerned" ? { l: "M40 44 L52 47", r: "M80 44 L68 47" } : mood === "happy" || mood === "cheer" ? { l: "M40 43 Q46 39 52 42", r: "M68 42 Q74 39 80 43" } : { l: "M40 45 L52 44", r: "M68 44 L80 45" };
  const eyeY = mood === "thinking" ? 52 : 55;
  const eyeX = mood === "thinking" ? 2 : 0;
  return (
    <svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`tutor ${talking ? "tutor-talking" : ""} ${mood === "cheer" ? "tutor-cheer" : ""} ${mood === "listening" ? "tutor-listening" : ""}`}
    >
      <ellipse cx="60" cy="136" rx="36" ry="4" fill="black" opacity="0.08" />
      <g className="tutor-body">
        {/* torso */}
        <path d="M18 140c0-30 18-46 42-46s42 16 42 46z" fill={look.shirt} />
        <path d="M48 94l12 12 12-12" fill="none" stroke={look.accent} strokeWidth="3" strokeLinejoin="round" opacity="0.9" />
        <rect x="53" y="82" width="14" height="14" rx="5" fill={look.skin} />
        <g className="tutor-head">
          {/* hair behind the head */}
          {look.hairStyle === "long" && <path d="M26 56c0-26 14-40 34-40s34 14 34 40v34c-8 4-16 4-20 0V62H46v28c-4 4-12 4-20 0z" fill={look.hair} />}
          {look.hairStyle === "bob" && <path d="M26 58c0-26 14-40 34-40s34 14 34 40v18c-6 3-12 3-16 0H42c-4 3-10 3-16 0z" fill={look.hair} />}
          {look.hairStyle === "bun" && <circle cx="60" cy="16" r="11" fill={look.hair} />}
          {/* ears */}
          <circle cx="29" cy="58" r="6" fill={look.skin} />
          <circle cx="91" cy="58" r="6" fill={look.skin} />
          {/* face */}
          <ellipse cx="60" cy="56" rx="31" ry="33" fill={look.skin} />
          {/* hair on top */}
          {look.hairStyle === "short" && <path d="M29 52c0-22 13-34 31-34s31 12 31 34c-6-9-16-14-31-14s-25 5-31 14z" fill={look.hair} />}
          {look.hairStyle === "spiky" && <path d="M29 50l4-18 7 8 6-14 7 10 7-14 7 14 7-10 6 14 7-8 4 18c-8-8-18-11-31-11s-23 3-31 11z" fill={look.hair} />}
          {look.hairStyle === "curly" && (
            <g fill={look.hair}>
              {[32, 42, 52, 62, 72, 82, 88].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 28 : 34} r="10" />)}
              <circle cx="30" cy="44" r="7" />
              <circle cx="90" cy="44" r="7" />
            </g>
          )}
          {(look.hairStyle === "long" || look.hairStyle === "bob" || look.hairStyle === "bun") && <path d="M29 54c2-22 14-34 31-34s29 12 31 34c-10-10-20-14-31-14-8 6-20 10-31 14z" fill={look.hair} />}
          {/* brows */}
          <path d={brow.l} stroke="#3a2a20" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d={brow.r} stroke="#3a2a20" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* eyes */}
          <g className="tutor-eyes">
            {mood === "happy" || mood === "cheer" ? (
              <>
                <path d={`M41 ${eyeY} Q46 ${eyeY - 5} 51 ${eyeY}`} stroke="#1f2937" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <path d={`M69 ${eyeY} Q74 ${eyeY - 5} 79 ${eyeY}`} stroke="#1f2937" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={46 + eyeX} cy={eyeY} r="3.6" fill="#1f2937" />
                <circle cx={74 + eyeX} cy={eyeY} r="3.6" fill="#1f2937" />
                <circle cx={47 + eyeX} cy={eyeY - 1.2} r="1.1" fill="white" />
                <circle cx={75 + eyeX} cy={eyeY - 1.2} r="1.1" fill="white" />
              </>
            )}
          </g>
          {look.glasses && (
            <g fill="none" stroke="#1f2937" strokeWidth="2">
              <circle cx="46" cy="55" r="8.5" />
              <circle cx="74" cy="55" r="8.5" />
              <path d="M54.5 55h11" />
            </g>
          )}
          {/* cheeks */}
          <circle cx="38" cy="66" r="4.5" fill="#f87171" opacity={mood === "happy" || mood === "cheer" ? 0.35 : 0.18} />
          <circle cx="82" cy="66" r="4.5" fill="#f87171" opacity={mood === "happy" || mood === "cheer" ? 0.35 : 0.18} />
          {look.beard && <path d="M34 66c4 18 14 24 26 24s22-6 26-24c-6 8-14 10-26 10s-20-2-26-10z" fill={look.hair} opacity="0.85" />}
          {/* mouth */}
          {talking ? (
            <ellipse className="tutor-mouth" cx="60" cy="73" rx="7" ry={open} fill="#7f1d1d" />
          ) : mood === "concerned" ? (
            <path d="M52 76 Q60 71 68 76" stroke="#7f1d1d" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          ) : mood === "thinking" ? (
            <path d="M54 74 L66 72" stroke="#7f1d1d" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          ) : mood === "happy" || mood === "cheer" ? (
            <path d="M49 70 Q60 84 71 70 Z" fill="#7f1d1d" />
          ) : (
            <path d="M51 71 Q60 79 69 71" stroke="#7f1d1d" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
      {mood === "thinking" && (
        <g fill="currentColor" className="tutor-dots" opacity="0.55">
          <circle cx="98" cy="24" r="3" />
          <circle cx="106" cy="16" r="4" />
          <circle cx="114" cy="6" r="5" />
        </g>
      )}
      {mood === "listening" && (
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="tutor-waves" opacity="0.6">
          <path d="M100 48q6 10 0 20" />
          <path d="M106 42q10 16 0 32" />
        </g>
      )}
    </svg>
  );
}
