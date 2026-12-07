import type { Metadata } from "next";
import NewPassword from "./NewPassword";

export const metadata: Metadata = { title: "Nova senha" };

export default function Page() {
  return <NewPassword />;
}
