import type { VercelRequest, VercelResponse } from "@vercel/node";
import OpenAI from "openai";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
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
    const { projectName, difficulty, edition, language } = req.body;

    if (!projectName || !difficulty || !edition || !language) {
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

    const prompt = `You are a Minecraft expert. Generate a detailed build guide for "${projectName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

Difficulty: ${difficulty}
${difficulty === "easy" ? "Focus on simple, beginner-friendly designs that are quick to build." : ""}
${difficulty === "medium" ? "Create a balanced design with moderate complexity and efficiency." : ""}
${difficulty === "hard" ? "Design an advanced, highly efficient build with complex mechanics." : ""}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "project name ${language === "de" ? "(in German)" : "(in English)"}",
  "category": "farm" or "house" or "redstone" or "other",
  "description": "brief description ${language === "de" ? "(in German)" : "(in English)"}",
  "materials": [{"id": "unique-id", "name": "item name ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "steps": [{"id": "step-id", "stepNumber": number, "title": "step title ${language === "de" ? "(in German)" : "(in English)"}", "description": "detailed instruction ${language === "de" ? "(in German)" : "(in English)"}", "tip": "helpful tip ${language === "de" ? "(in German)" : "(in English)"}"}],
  "estimatedTime": "time estimate ${language === "de" ? "(in German)" : "(in English)"}",
  "efficiency": "efficiency description if applicable ${language === "de" ? "(in German)" : "(in English)"}"
}

Important:
- For ${edition}, ensure all blocks and mechanics work in this edition
- Be specific about quantities and placement
- Include 5-10 detailed steps
- Keep it practical and buildable
- ${language === "de" ? "ALL TEXT MUST BE IN GERMAN, including item names like 'Eisen' instead of 'Iron', 'Stein' instead of 'Stone', etc." : "ALL TEXT MUST BE IN ENGLISH"}`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content || "";
    let jsonStr = content.trim();

    // Remove markdown code blocks if present
    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const projectData = JSON.parse(jsonStr);

    return res.status(200).json({
      success: true,
      project: {
        id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: projectData.name || projectName,
        category: projectData.category || "other",
        difficulty,
        edition,
        description: projectData.description || "",
        materials: projectData.materials || [],
        steps: projectData.steps || [],
        estimatedTime: projectData.estimatedTime,
        efficiency: projectData.efficiency,
        createdAt: Date.now(),
        isSaved: false,
      }
    });
  } catch (error) {
    console.error("Error generating project:", error);
    return res.status(500).json({
      error: "Failed to generate project",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
