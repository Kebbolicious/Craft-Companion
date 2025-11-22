import type { VercelRequest, VercelResponse } from "@vercel/node";
import OpenAI from "openai";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader("Access-Control-Allow-Headers", "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { potionName, edition, language } = req.body;

    if (!potionName || !edition || !language) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Server configuration error" });
    }

    const client = new OpenAI({ apiKey });

    const languageInstruction = language === "de"
      ? "IMPORTANT: Respond in German. All item names, descriptions, instructions, and tips must be in German language."
      : "IMPORTANT: Respond in English. All item names, descriptions, instructions, and tips must be in English language.";

    const prompt = `You are a Minecraft brewing expert. Provide the brewing recipe for "${potionName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "potion name ${language === "de" ? "(in German)" : "(in English)"}",
  "basePotion": "base potion name ${language === "de" ? "(in German)" : "(in English)"}",
  "ingredient": "ingredient name ${language === "de" ? "(in German)" : "(in English)"}",
  "materials": [{"id": "unique-id", "name": "material name ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "description": "brewing instruction ${language === "de" ? "(in German)" : "(in English)"}",
  "suggestions": ["similar potion 1", "similar potion 2"] or null,
  "whereToFind": "location info for ingredients ${language === "de" ? "(in German)" : "(in English)"}" or null,
  "brewingTime": "time estimate ${language === "de" ? "(in German)" : "(in English)"}",
  "effects": "potion effects ${language === "de" ? "(in German)" : "(in English)"}"
}

${language === "de" ? "ALL TEXT MUST BE IN GERMAN, including all item and ingredient names." : "ALL TEXT MUST BE IN ENGLISH"}`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content || "";
    let jsonStr = content.trim();

    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const brewingData = JSON.parse(jsonStr);

    return res.status(200).json({
      success: true,
      recipe: {
        id: `brewing-${Date.now()}`,
        name: brewingData.name || potionName,
        basePotion: brewingData.basePotion || "",
        ingredient: brewingData.ingredient || "",
        materials: brewingData.materials || [],
        description: brewingData.description || "",
        suggestions: brewingData.suggestions || null,
        whereToFind: brewingData.whereToFind || null,
        brewingTime: brewingData.brewingTime || null,
        effects: brewingData.effects || null,
      }
    });
  } catch (error) {
    console.error("Error getting brewing recipe:", error);
    return res.status(500).json({
      error: "Failed to get brewing recipe",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
