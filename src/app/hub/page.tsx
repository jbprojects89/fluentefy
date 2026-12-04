import type { Metadata } from "next";
import { Suspense } from "react";
import Hub from "./Hub";

export const metadata: Metadata = { title: "Hub de conteúdo · Fluente" };

export default function Page() {
  return (
    <Suspense>
      <Hub />
    </Suspense>
  );
}
