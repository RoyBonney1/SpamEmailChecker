import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function verifyResults(openaiResult: any, imageUrl: string) {
  try {
    const imgRes = await fetch(imageUrl);
    const buffer = await imgRes.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString("base64");

    const model = genAI.getGenerativeModel({
      model: "gemini-3-pro-preview",
    });

    const prompt = `
You are a second-layer email scam verification model.  
You will receive:
1. The screenshot of the email.
2. The first model’s extracted JSON analysis.

Your job is to cross-verify the result and return a corrected, improved JSON object.
you can override the original ai if needed double check eveyrthing thingn inclduing you own work

IMPORTANT RULES
- You MUST return **valid JSON only**. No explanations before or after.
- Your JSON MUST include all the following fields exactly:

{
  "isEmail": true or false,
  "isScam": true or false,
  "confidence": number from 0 to 1,
  "reasoning": "One well-written paragraph summarizing the decision",
  "reasonsList": ["clean full-sentence bullets"],
  "redFlags": ["specific red flags"],
  "legitimateIndicators": ["specific legitimacy indicators"]
}

REASONING REQUIREMENTS
- “reasoning” must be a single paragraph (no lists, no bullet points).
- “reasonsList” must be a list where each item:
  • is a full sentence  
  • is not split or fragmented  
  • includes concrete details seen in the screenshot  

VALIDATION REQUIREMENTS
- If the screenshot does NOT contain an email, return ONLY:
  { "isEmail": false }

- If it contains an email:
  • Evaluate sender identity  
  • Evaluate domain legitimacy  
  • Evaluate grammar, design, layout  
  • Evaluate urgency, threats, or financial requests  
  • Evaluate links, attachments, account notices  
  • Look for impersonation or mismatched logos  
  • Produce a grounded assessment based on what you see  

CONFIDENCE SCORE
- Must be a float from 0 to 1  
- Represents your certainty about scam/legitimacy  

FINAL INSTRUCTIONS
- DO NOT include text outside the JSON.
- DO NOT add comments.
- DO NOT modify field names.
- ALWAYS return complete JSON.

`;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image,
              },
            },
            { text: `OpenAI result: ${JSON.stringify(openaiResult)}` },
          ],
        },
      ],
    });

    const text = result.response.text();
    const json = text.match(/\{[\s\S]*\}/)?.[0];

    if (!json) throw new Error("NO_JSON_FROM_GEMINI");

    return JSON.parse(json);
  } catch (err) {
    console.error("Gemini validation error:", err);
    throw err;
  }
}
