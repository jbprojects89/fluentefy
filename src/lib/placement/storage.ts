import { getSupabase } from "@/lib/supabase";
import { markChanged } from "@/lib/sync/local";
import type { Lang, PlacementResult, Response } from "./types";

const KEY = (lang: Lang) => `fluente.placement.${lang}`;

export function loadLocal(lang: Lang): PlacementResult | null {
  try {
    const raw = localStorage.getItem(KEY(lang));
    return raw ? (JSON.parse(raw) as PlacementResult) : null;
  } catch {
    return null;
  }
}

/** Saves on the device, and in Supabase when configured. Returns where it was saved. */
export async function saveResult(result: PlacementResult, responses: Response[]): Promise<"cloud" | "local"> {
  localStorage.setItem(KEY(result.lang), JSON.stringify(result));
  markChanged(KEY(result.lang));
  const supabase = getSupabase();
  if (!supabase) return "local";
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
    }
    const { error } = await supabase.from("placement_results").insert({
      lang: result.lang,
      level: result.level,
      theta: result.theta,
      se: result.se,
      by_skill: result.bySkill,
      writing: result.writing ?? null,
      responses,
    });
    if (error) throw error;
    return "cloud";
  } catch (err) {
    console.warn("Supabase save failed, kept local copy", err);
    return "local";
  }
}
