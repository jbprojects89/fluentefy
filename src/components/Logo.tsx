import { useId } from "react";

/** Fluently brand: the conversation mark (two speech bubbles + sound wave) and the wordmark. */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366F1" />
          <stop offset="0.55" stopColor="#5B3FE4" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={`${id}co`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FDA4AF" />
          <stop offset="1" stopColor="#F43F5E" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${id}bg)`} />
      <path d="M300 104h84c33 0 60 27 60 60v40c0 33-27 60-60 60h-6l2 34-40-34h-40c-33 0-60-27-60-60v-40c0-33 27-60 60-60z" fill={`url(#${id}co)`} />
      <path d="M136 176h172c39.8 0 72 32.2 72 72v62c0 39.8-32.2 72-72 72H214l-62 50 8-50h-24c-39.8 0-72-32.2-72-72v-62c0-39.8 32.2-72 72-72z" fill="#fff" />
      <g fill="#5B3FE4">
        <rect x="150" y="256" width="22" height="46" rx="11" />
        <rect x="186" y="230" width="22" height="98" rx="11" />
        <rect x="222" y="210" width="22" height="138" rx="11" />
        <rect x="258" y="236" width="22" height="86" rx="11" />
        <rect x="294" y="258" width="22" height="42" rx="11" />
      </g>
    </svg>
  );
}

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-xl font-black tracking-tight">
        fluent<span className="text-grad">ly</span>
      </span>
    </span>
  );
}
