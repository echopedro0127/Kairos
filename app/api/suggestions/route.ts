import { NextResponse } from "next/server";

import { generateDailySuggestions } from "@/lib/ai/workflow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await generateDailySuggestions();
  return NextResponse.json(result);
}
