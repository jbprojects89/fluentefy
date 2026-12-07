"use client";

/**
 * Keeps this device and the signed-in account in step.
 * - Every local change is pushed a few seconds later (or when the connection returns).
 * - On sign-in, on opening the app and every minute while it is open, the account is pulled.
 * - When only one side changed a document since the last sync, that side wins as-is
 *   (so deletes and resets survive). When both changed, the two are merged.
 */
import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { reloadFromStorage } from "@/lib/learn/store";
import { isSyncedKey, localDocs, onLocalChange, readMeta, writeMeta } from "./local";
import { mergeDoc } from "./merge";

export type SyncStatus = "checking" | "off" | "signed-out" | "syncing" | "synced" | "offline" | "error";
export interface SyncState {
  status: SyncStatus;
  email: string | null;
  lastSyncAt: number | null;
  error?: string;
}

const SYNCED_KEY = "fluently-sync.synced.v1"; // key -> changed_at agreed at the last sync
const TABLE = "sync_docs";

/** "checking" until the saved session has been read; "off" when this site has no accounts. */
let state: SyncState = { status: "checking", email: null, lastSyncAt: null };
const listeners = new Set<() => void>();
function set(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useSync(): SyncState {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => state,
  );
}

const realUser = (s: Session | null) => (s && !s.user.is_anonymous ? s : null);

function readSynced(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SYNCED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

let session: Session | null = null;
let running: Promise<void> | null = null;
let again = false;

export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = run().finally(() => {
    running = null;
    if (again) {
      again = false;
      void syncNow();
    }
  });
  return running;
}

async function run() {
  const sb = getSupabase();
  if (!sb || !session) return;
  if (!navigator.onLine) return set({ status: "offline" });
  set({ status: "syncing", error: undefined });
  try {
    const { data: rows, error } = await sb.from(TABLE).select("key, data, changed_at");
    if (error) throw error;
    const remote = new Map((rows ?? []).filter((r) => isSyncedKey(r.key)).map((r) => [r.key as string, { data: r.data as unknown, at: Number(r.changed_at) }]));
    const local = localDocs();
    const synced = readSynced();
    const meta = readMeta();
    const toPush: { user_id: string; key: string; data: unknown; changed_at: number }[] = [];
    let wroteLocal = false;

    for (const key of new Set([...Object.keys(local), ...remote.keys()])) {
      const L = local[key];
      const R = remote.get(key);
      const base = synced[key] ?? -1;
      let result: { data: unknown; at: number } | null = null;
      let push = false;
      let pull = false;
      if (L && !R) [result, push] = [L, true];
      else if (!L && R) [result, pull] = [R, true];
      else if (L && R) {
        if (L.at === R.at) result = L;
        else if (L.at <= base) [result, pull] = [R, true]; // only the account changed
        else if (R.at <= base) [result, push] = [L, true]; // only this device changed
        else [result, push, pull] = [{ data: mergeDoc(key, L, R), at: Date.now() }, true, true];
      }
      if (!result) continue;
      if (pull) {
        localStorage.setItem(key, JSON.stringify(result.data));
        meta[key] = result.at;
        wroteLocal = true;
      }
      if (push) toPush.push({ user_id: session.user.id, key, data: result.data, changed_at: result.at });
      synced[key] = result.at;
    }

    if (toPush.length) {
      const { error: upErr } = await sb.from(TABLE).upsert(toPush, { onConflict: "user_id,key" });
      if (upErr) throw upErr;
    }
    writeMeta(meta);
    localStorage.setItem(SYNCED_KEY, JSON.stringify(synced));
    if (wroteLocal) reloadFromStorage();
    set({ status: "synced", lastSyncAt: Date.now() });
  } catch (err) {
    console.warn("sync failed", err);
    set({ status: navigator.onLine ? "error" : "offline", error: String((err as Error)?.message ?? err) });
  }
}

let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Starts the engine once per page load (called from the app shell). */
export function startSync() {
  if (started || typeof window === "undefined") return;
  started = true;
  const sb = getSupabase();
  if (!sb) return set({ status: "off" });

  const apply = (s: Session | null) => {
    const real = realUser(s);
    const changedUser = real?.user.id !== session?.user.id;
    session = real;
    if (!real) return set({ status: "signed-out", email: null });
    set({ email: real.user.email ?? null });
    if (changedUser) void syncNow();
  };
  void sb.auth.getSession().then(({ data }) => apply(data.session));
  sb.auth.onAuthStateChange((_e, s) => apply(s));

  onLocalChange(() => {
    if (!session) return;
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), 2500);
  });
  window.addEventListener("online", () => void syncNow());
  window.addEventListener("offline", () => session && set({ status: "offline" }));
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && void syncNow());
  setInterval(() => document.visibilityState === "visible" && void syncNow(), 60_000);
}

export async function signOut() {
  await getSupabase()?.auth.signOut();
  localStorage.removeItem(SYNCED_KEY);
}
