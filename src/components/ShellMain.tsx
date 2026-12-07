"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { startSync } from "@/lib/sync/engine";

/** Offsets the page for the desktop sidebar and the mobile tab bar; registers the offline service worker and starts account sync. */
export function ShellMain({ children }: { children: React.ReactNode }) {
  const landing = usePathname() === "/";
  useEffect(() => {
    startSync();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return <div className={`flex min-h-dvh flex-1 flex-col ${landing ? "" : "pb-20 lg:pb-0 lg:pl-64"}`}>{children}</div>;
}
