import type { Metadata } from "next";
import StudyPlan from "./StudyPlan";

export const metadata: Metadata = { title: "Plano de estudos" };

export default function Page() {
  return <StudyPlan />;
}
