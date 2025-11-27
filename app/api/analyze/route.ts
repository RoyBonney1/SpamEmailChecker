import { NextResponse } from "next/server";
import { analyzeEmail } from "@/lib/openai";

export async function POST(req: Request) {
  try {
    const { imageUrl } = await req.json();

    if (!imageUrl) {
      return NextResponse.json({ error: "Missing image URL" }, { status: 400 });
    }

    const result = await analyzeEmail(imageUrl);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Analyze API error:", error);

    if (error.message === "NOT_EMAIL") {
      return NextResponse.json({ error: "NOT_EMAIL" }, { status: 400 });
    }

    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
