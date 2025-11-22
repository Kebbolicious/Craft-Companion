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
    const { itemName, edition, language } = req.body;

    if (!itemName || !edition || !language) {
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

    const prompt = `You are a Minecraft crafting expert. Provide the crafting recipe for "${itemName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

IMPORTANT: If the item name is unclear or doesn't match a known Minecraft item exactly, try to find the closest matching item. For example:
- "sticky pistons" → "Sticky Piston"
- "iron tools" → suggest "Iron Pickaxe" or "Iron Sword"
- Misspellings or partial names should match to the most likely item

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "item name ${language === "de" ? "(in German)" : "(in English)"}",
  "materials": [{"id": "unique-id", "name": "material name ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "pattern": [["item or null", "item or null", "item or null"], ["item or null", "item or null", "item or null"], ["item or null", "item or null", "item or null"]],
  "description": "brief crafting instruction ${language === "de" ? "(in German)" : "(in English)"}",
  "suggestions": ["similar item 1", "similar item 2", "similar item 3"] or null,
  "whereToFind": "detailed location info ${language === "de" ? "(in German)" : "(in English)"}" or null
}

The pattern represents a 3x3 crafting grid. Use null for empty slots.
If this is not a craftable item, set pattern to null and explain in description.
If the search query was ambiguous or you are not 100% sure this is the right item, include 2-4 alternative suggestions in the suggestions array.

IMPORTANT: For items that cannot be crafted and must be found/obtained in the world, provide detailed "whereToFind" information:
- For naturally occurring items (ores, plants, etc.): Specify biomes, dimensions, Y-levels, and generation conditions
- For mob drops: Specify which mobs drop it and drop rates
- For structure loot: Specify which structures contain it (villages, temples, etc.)
- For trading: Specify which villagers offer it
- Examples: "Nether Wart", "Diamond Ore", "Saddle", "Elytra", "Music Discs", "Ancient Debris"
- Make whereToFind information detailed and practical for the player

${language === "de" ? "ALL TEXT MUST BE IN GERMAN, including all material names like 'Holzbretter' instead of 'Wooden Planks', 'Eisenbarren' instead of 'Iron Ingot', etc." : "ALL TEXT MUST BE IN ENGLISH"}`;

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

    const recipeData = JSON.parse(jsonStr);

    return res.status(200).json({
      success: true,
      recipe: {
        id: `recipe-${Date.now()}`,
        name: recipeData.name || itemName,
        materials: recipeData.materials || [],
        pattern: recipeData.pattern,
        description: recipeData.description || "",
        suggestions: recipeData.suggestions || null,
        whereToFind: recipeData.whereToFind || null,
      }
    });
  } catch (error) {
    console.error("Error getting crafting recipe:", error);
    return res.status(500).json({
      error: "Failed to get crafting recipe",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
