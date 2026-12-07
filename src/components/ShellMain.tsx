"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogoMark } from "./Logo";
import { startSync, useSync } from "@/lib/sync/engine";

/** Pages open without an account: the public landing and the sign-in screens. */
export const isPublicPath = (p: string) => p === "/" || p === "/entrar" || p.startsWith("/entrar/");

/**
 * Offsets the page for the desktop sidebar and the mobile tab bar, registers the offline service worker,
 * starts account sync and sends signed-out visitors of app pages to the sign-in screen.
 */
export function ShellMain({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const sync = useSync();
  const open = isPublicPath(path);
  const mustSignIn = !open && sync.status === "signed-out";
  useEffect(() => {
    startSync();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  useEffect(() => {
    if (mustSignIn) router.replace(`/entrar?next=${encodeURIComponent(path)}`);
  }, [mustSignIn, path, router]);

  // App pages wait until we know whether the learner is signed in.
  if (!open && (sync.status === "checking" || mustSignIn)) {
    return (
      <div className="grid min-h-dvh flex-1 place-items-center lg:pl-64" aria-busy="true">
        <div className="animate-pulse"><LogoMark size={56} /></div>
      </div>
    );
  }
  return <div className={`flex min-h-dvh flex-1 flex-col ${open ? "" : "pb-20 lg:pb-0 lg:pl-64"}`}>{children}</div>;
}
