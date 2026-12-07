/**
 * Local side of sync: which localStorage keys are synced, when each was last
 * changed on this device, and a signal for the sync engine to push changes.
 */
const META_KEY = "fluently-sync.meta.v1";

/** Keys synced to the account: preferences, one profile per language, placement results. */
export function isSyncedKey(key: string): boolean {
  return key === "fluently.prefs.v1" || /^fluently\.learner\.[a-z]{2}\.v2$/.test(key) || /^fluente\.placement\.[a-z]{2}$/.test(key);
}

type Meta = Record<string, number>;

export function readMeta(): Meta {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? "{}") as Meta;
  } catch {
    return {};
  }
}

export function writeMeta(meta: Meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    /* ignore */
  }
}

const changeListeners = new Set<() => void>();

/** Called by the stores after every local write of a synced key. */
export function markChanged(key: string) {
  if (typeof window === "undefined" || !isSyncedKey(key)) return;
  writeMeta({ ...readMeta(), [key]: Date.now() });
  changeListeners.forEach((l) => l());
}

export function onLocalChange(l: () => void): () => void {
  changeListeners.add(l);
  return () => changeListeners.delete(l);
}

/** Every synced key present on this device with its value and change time. */
export function localDocs(): Record<string, { data: unknown; at: number }> {
  const meta = readMeta();
  const out: Record<string, { data: unknown; at: number }> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !isSyncedKey(key)) continue;
    try {
      out[key] = { data: JSON.parse(localStorage.getItem(key)!), at: meta[key] ?? 0 };
    } catch {
      /* skip corrupt */
    }
  }
  return out;
}
