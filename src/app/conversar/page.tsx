import type { Metadata } from "next";
import { Suspense } from "react";
import Simulator from "./Simulator";

export const metadata: Metadata = { title: "Tutor de IA" };

export default function Page() {
  return (
    <Suspense>
      <Simulator />
    </Suspense>
  );
}
