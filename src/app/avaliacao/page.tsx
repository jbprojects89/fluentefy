import type { Metadata } from "next";
import PlacementTest from "./PlacementTest";

export const metadata: Metadata = { title: "Avaliação de nível · Fluente" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6 sm:py-10">
      <PlacementTest />
    </main>
  );
}
