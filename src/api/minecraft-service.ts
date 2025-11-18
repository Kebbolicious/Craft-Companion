import { getOpenAIChatResponse } from "./chat-service";
import { Project, Difficulty, MinecraftEdition, CraftingRecipe } from "../types/minecraft";

export const generateProjectInfo = async (
  projectName: string,
  difficulty: Difficulty,
  edition: MinecraftEdition
): Promise<Project> => {
  const prompt = `You are a Minecraft expert. Generate a detailed build guide for "${projectName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

Difficulty: ${difficulty}
${difficulty === "easy" ? "Focus on simple, beginner-friendly designs that are quick to build." : ""}
${difficulty === "medium" ? "Create a balanced design with moderate complexity and efficiency." : ""}
${difficulty === "hard" ? "Design an advanced, highly efficient build with complex mechanics." : ""}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "project name",
  "category": "farm" or "house" or "redstone" or "other",
  "description": "brief description",
  "materials": [{"id": "unique-id", "name": "item name", "quantity": number}],
  "steps": [{"id": "step-id", "stepNumber": number, "title": "step title", "description": "detailed instruction", "tip": "helpful tip"}],
  "estimatedTime": "time estimate",
  "efficiency": "efficiency description if applicable"
}

Important:
- For ${edition}, ensure all blocks and mechanics work in this edition
- Be specific about quantities and placement
- Include 5-10 detailed steps
- Keep it practical and buildable`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();

    // Remove markdown code blocks if present
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const projectData = JSON.parse(jsonStr);

    const project: Project = {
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
    };

    return project;
  } catch (error) {
    console.error("Error generating project:", error);
    throw new Error("Failed to generate project information. Please try again.");
  }
};

export const getCraftingRecipe = async (itemName: string, edition: MinecraftEdition): Promise<CraftingRecipe> => {
  const prompt = `You are a Minecraft crafting expert. Provide the crafting recipe for "${itemName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "item name",
  "materials": [{"id": "unique-id", "name": "material name", "quantity": number}],
  "pattern": [["item or null", "item or null", "item or null"], ["item or null", "item or null", "item or null"], ["item or null", "item or null", "item or null"]],
  "description": "brief crafting instruction"
}

The pattern represents a 3x3 crafting grid. Use null for empty slots.
If this is not a craftable item, set pattern to null and explain in description.`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();

    // Remove markdown code blocks if present
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const recipeData = JSON.parse(jsonStr);

    const recipe: CraftingRecipe = {
      id: `recipe-${Date.now()}`,
      name: recipeData.name || itemName,
      materials: recipeData.materials || [],
      pattern: recipeData.pattern,
      description: recipeData.description || "",
    };

    return recipe;
  } catch (error) {
    console.error("Error getting crafting recipe:", error);
    throw new Error("Failed to get crafting recipe. Please try again.");
  }
};
