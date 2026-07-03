import { NextResponse } from "next/server";
import { ollamaHealth } from "@/lib/ollama/client";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let baseUrl = "http://localhost:11434";
  try {
    const body = (await req.json()) as { baseUrl?: string };
    if (body.baseUrl?.trim()) baseUrl = body.baseUrl.trim();
  } catch {
    /* Standard-URL verwenden */
  }
  const health = await ollamaHealth(baseUrl);
  return NextResponse.json(health);
}
