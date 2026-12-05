"use client";

import { useEffect, useState } from "react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** "Install the app" button (Android/desktop Chrome) with iPhone instructions as fallback. */
export function InstallApp() {
  const [evt, setEvt] = useState<BIP | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios] = useState(() => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent));
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIP); };
    window.addEventListener("beforeinstallprompt", on);
    const mq = window.matchMedia("(display-mode: standalone)");
    const sync = () => setInstalled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => { window.removeEventListener("beforeinstallprompt", on); mq.removeEventListener("change", sync); };
  }, []);
  if (installed) return <p className="text-sm text-good">✓ Você está usando o app instalado.</p>;
  if (evt) return <button className="btn-primary" onClick={async () => { await evt.prompt(); setEvt(null); }}>📲 Instalar o app Fluently</button>;
  return (
    <p className="text-sm text-muted">
      {ios ? "No iPhone: toque em Compartilhar ⬆️ e depois em “Adicionar à Tela de Início”." : "No Android: menu ⋮ → “Instalar app”. No computador: ícone de instalar na barra de endereço do Chrome ou Edge."}
    </p>
  );
}
