import type { Metadata } from "next";
import RecordingsPage from "./Recordings";

export const metadata: Metadata = { title: "Gravações de pronúncia" };

export default function Page() {
  return <RecordingsPage />;
}
