import type { Metadata } from "next";
import Account from "./Account";

export const metadata: Metadata = { title: "Conta e sincronização" };

export default function Page() {
  return <Account />;
}
