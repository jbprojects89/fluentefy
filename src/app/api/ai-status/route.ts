import { connection } from "next/server";
import { aiConfigured } from "@/lib/ai/model";

export async function GET() {
  await connection(); // evaluate env at request time
  return Response.json({ configured: aiConfigured() });
}
