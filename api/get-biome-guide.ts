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
    const { biomeName, edition, language } = req.body;

    if (!biomeName || !edition || !language) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Server configuration error" });
    }

    const client = new OpenAI({ apiKey });

    const languageInstruction = language === "de"
      ? "IMPORTANT: Respond in German. All descriptions must be in German language."
      : "IMPORTANT: Respond in English. All descriptions must be in English language.";

    const prompt = `You are a Minecraft biome expert. Provide detailed information about the "${biomeName}" biome in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "biomeName": "biome name ${language === "de" ? "(in German)" : "(in English)"}",
  "description": "detailed description ${language === "de" ? "(in German)" : "(in English)"}",
  "resources": ["list", "of", "unique", "resources"],
  "structures": ["list", "of", "structures"],
  "mobs": ["list", "of", "mobs"],
  "howToFind": "detailed guide on finding this biome ${language === "de" ? "(in German)" : "(in English)"}"
}`;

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

    const biomeData = JSON.parse(jsonStr);

    return res.status(200).json({
      success: true,
      guide: {
        id: `biome-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        biomeName: biomeData.biomeName || biomeName,
        description: biomeData.description || "",
        resources: biomeData.resources || [],
        structures: biomeData.structures || [],
        mobs: biomeData.mobs || [],
        howToFind: biomeData.howToFind || "",
      }
    });
  } catch (error) {
    console.error("Error getting biome guide:", error);
    return res.status(500).json({
      error: "Failed to get biome information",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
