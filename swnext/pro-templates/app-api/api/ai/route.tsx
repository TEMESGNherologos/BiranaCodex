import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ token: "mock_ai_token_123" });
}

export async function POST() {
  return NextResponse.json({ token: "mock_ai_token_123" });
}