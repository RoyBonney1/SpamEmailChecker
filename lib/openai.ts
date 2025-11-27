import OpenAI from "openai";
import { verifyResults } from "./verifyresults";

export interface OpenAIEmailResult {
  isEmail: boolean;
  isScam?: boolean;
  confidence?: number;
  reasoning?: string;
  redFlags?: string[];
  legitimateIndicators?: string[];
}

export interface FinalGeminiResult {
  isEmail: boolean;
  isScam: boolean;
  confidence: number;
  finalReasoning: string;
  redFlags: string[];
  legitimateIndicators: string[];
  imageUrl: string;
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function analyzeEmail(
  imageUrl: string
): Promise<FinalGeminiResult> {
  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
First, determine if this image contains an email screenshot.
If NOT an email, return ONLY:
{"isEmail": false}

If it IS an email, return ONLY JSON:
{
  "isEmail": true,
  "isScam": true or false,
  "confidence": number,
  "reasoning": "string",
  "redFlags": [],
  "legitimateIndicators": []
}
              `,
            },
            {
              type: "image_url",
              image_url: { url: imageUrl },
            },
          ],
        },
      ],
      max_tokens: 1500,
      temperature: 0.2,
    });

    const content = res.choices[0].message.content || "";
    const jsonStr = content.match(/\{[\s\S]*\}/)?.[0];

    if (!jsonStr) throw new Error("NO_JSON");

    const openAiResult = JSON.parse(jsonStr) as OpenAIEmailResult;

    if (!openAiResult.isEmail) {
      throw new Error("NOT_EMAIL");
    }

    const finalResult = await verifyResults(openAiResult, imageUrl);

    return finalResult;
  } catch (err) {
    console.error("OpenAI API error:", err);
    throw err;
  }
}
