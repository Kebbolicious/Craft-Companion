import { getOpenAIChatResponse } from "./chat-service";
import { Project, Difficulty, MinecraftEdition, CraftingRecipe, BrewingRecipe, EnchantmentRecipe, SmithingRecipe, BiomeGuide } from "../types/minecraft";
import { SupportedLanguage } from "../i18n";
import { generateImage } from "./image-generation";
import { API_CONFIG, isBackendConfigured } from "../config/api-config";

const getLanguageInstruction = (language: SupportedLanguage): string => {
  if (language === "de") {
    return "IMPORTANT: Respond in German. All item names, descriptions, instructions, and tips must be in German language.";
  }
  return "IMPORTANT: Respond in English. All item names, descriptions, instructions, and tips must be in English language.";
};

export const generateProjectImage = async (projectName: string, category: string): Promise<string | undefined> => {
  try {
    // Create a detailed prompt that references real Minecraft builds and uses actual Minecraft blocks
    const categoryContext = {
      farm: "an automatic farm structure with hoppers, water channels, and collection systems, using oak wood, cobblestone, and glass blocks",
      house: "a detailed house structure with walls, windows, roof, and interior visible, using wood planks, stone bricks, and glass panes",
      redstone: "a complex redstone contraption with visible pistons, repeaters, observers, and redstone dust circuits on the ground",
      other: "a detailed build structure using various Minecraft blocks like stone, wood, and decorative elements"
    };

    const context = categoryContext[category as keyof typeof categoryContext] || categoryContext.other;

    const imagePrompt = `A high-quality screenshot from Minecraft showing a finished ${projectName} build. The image shows ${context}. The perspective is from a player's viewpoint at an angle that shows the structure clearly. Realistic Minecraft game graphics with proper lighting, shadows, and authentic Minecraft block textures. The build looks like something actually constructed in the game by an experienced player.`;

    // Add timeout to prevent hanging
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Image generation timeout")), 30000); // 30 second timeout
    });

    const imageGeneration = generateImage(imagePrompt, {
      size: "1024x1024",
      quality: "medium", // Reduced from "high" to avoid size issues
    });

    const imageUrl = await Promise.race([imageGeneration, timeout]);

    return imageUrl;
  } catch (error) {
    console.error("Error generating project image:", error);
    // Return undefined to gracefully handle the error and continue without image
    return undefined;
  }
};

// Fallback templates for when API is unavailable
const generateFallbackProject = (
  projectName: string,
  difficulty: Difficulty,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Project => {
  const isGerman = language === "de";

  // Determine category based on project name
  let category: "farm" | "house" | "redstone" | "other" = "other";
  const nameLower = projectName.toLowerCase();
  if (nameLower.includes("farm") || nameLower.includes("farm")) category = "farm";
  else if (nameLower.includes("house") || nameLower.includes("haus")) category = "house";
  else if (nameLower.includes("redstone")) category = "redstone";

  // Generate materials based on difficulty and category
  const materials = [];
  if (category === "farm") {
    materials.push(
      { id: "mat-1", name: isGerman ? "Holzbretter" : "Oak Planks", quantity: difficulty === "easy" ? 20 : difficulty === "medium" ? 40 : 64 },
      { id: "mat-2", name: isGerman ? "Stein" : "Stone", quantity: difficulty === "easy" ? 30 : difficulty === "medium" ? 50 : 80 },
      { id: "mat-3", name: isGerman ? "Glas" : "Glass", quantity: difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 32 },
      { id: "mat-4", name: isGerman ? "Redstone" : "Redstone Dust", quantity: difficulty === "easy" ? 5 : difficulty === "medium" ? 15 : 30 }
    );
  } else if (category === "house") {
    materials.push(
      { id: "mat-1", name: isGerman ? "Holzbretter" : "Oak Planks", quantity: difficulty === "easy" ? 50 : difficulty === "medium" ? 100 : 150 },
      { id: "mat-2", name: isGerman ? "Stein" : "Stone", quantity: difficulty === "easy" ? 40 : difficulty === "medium" ? 80 : 120 },
      { id: "mat-3", name: isGerman ? "Glas" : "Glass", quantity: difficulty === "easy" ? 15 : difficulty === "medium" ? 30 : 45 },
      { id: "mat-4", name: isGerman ? "Fackel" : "Torch", quantity: difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 30 }
    );
  } else {
    materials.push(
      { id: "mat-1", name: isGerman ? "Holzbretter" : "Oak Planks", quantity: 32 },
      { id: "mat-2", name: isGerman ? "Stein" : "Stone", quantity: 48 },
      { id: "mat-3", name: isGerman ? "Glas" : "Glass", quantity: 16 }
    );
  }

  // Generate steps based on difficulty
  const steps = [];
  const stepCount = difficulty === "easy" ? 5 : difficulty === "medium" ? 7 : 10;

  for (let i = 1; i <= stepCount; i++) {
    steps.push({
      id: `step-${i}`,
      stepNumber: i,
      title: isGerman ? `Schritt ${i}: Bau-Phase` : `Step ${i}: Building Phase`,
      description: isGerman
        ? `Platziere die Materialien und folge dem Bauplan. Dies ist Schritt ${i} von ${stepCount}.`
        : `Place the materials and follow the building plan. This is step ${i} of ${stepCount}.`,
      tip: isGerman
        ? "Stelle sicher, dass du genug Materialien hast bevor du beginnst."
        : "Make sure you have enough materials before you begin."
    });
  }

  return {
    id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: projectName,
    category,
    difficulty,
    edition,
    description: isGerman
      ? `Ein ${difficulty === "easy" ? "einfaches" : difficulty === "medium" ? "mittelschweres" : "fortgeschrittenes"} ${projectName} Projekt für Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.`
      : `A ${difficulty} ${projectName} project for Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.`,
    materials,
    steps,
    estimatedTime: isGerman
      ? (difficulty === "easy" ? "15-30 Minuten" : difficulty === "medium" ? "30-60 Minuten" : "1-2 Stunden")
      : (difficulty === "easy" ? "15-30 minutes" : difficulty === "medium" ? "30-60 minutes" : "1-2 hours"),
    efficiency: category === "farm"
      ? (isGerman ? "Mittlere Effizienz" : "Medium efficiency")
      : undefined,
    createdAt: Date.now(),
    isSaved: false,
  };
};

export const generateProjectInfo = async (
  projectName: string,
  difficulty: Difficulty,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<Project> => {
  // Try backend first if configured
  if (isBackendConfigured()) {
    try {
      console.log("Using backend API for project generation");
      const response = await fetch(`${API_CONFIG.BACKEND_URL}${API_CONFIG.ENDPOINTS.GENERATE_PROJECT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectName,
          difficulty,
          edition,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.project) {
        return data.project;
      }
      throw new Error("Invalid backend response");
    } catch (error) {
      console.error("Backend API failed, falling back to local:", error);
    }
  }

  // Check if API key is available for direct OpenAI call
  const apiKey = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;
  if (!apiKey) {
    console.log("No API key or backend available, using fallback templates");
    return generateFallbackProject(projectName, difficulty, edition, language);
  }

  const languageInstruction = getLanguageInstruction(language);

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
    console.error("Error generating project, using fallback:", error);
    // Use fallback instead of throwing error
    return generateFallbackProject(projectName, difficulty, edition, language);
  }
};

export const modifyProject = async (
  existingProject: Project,
  modificationRequest: string,
  language: SupportedLanguage
): Promise<Project> => {
  const languageInstruction = getLanguageInstruction(language);

  const prompt = `You are a Minecraft expert. The user has an existing build: "${existingProject.name}" and wants to modify it.

${languageInstruction}

EXISTING PROJECT:
Name: ${existingProject.name}
Description: ${existingProject.description}
Difficulty: ${existingProject.difficulty}
Edition: ${existingProject.edition === "java" ? "Java Edition" : "Bedrock Edition"}

Current Materials:
${existingProject.materials.map((m) => `- ${m.name} (${m.quantity})`).join("\n")}

Current Steps:
${existingProject.steps.map((s) => `${s.stepNumber}. ${s.title}: ${s.description}`).join("\n")}

USER MODIFICATION REQUEST: "${modificationRequest}"

Based on the user's request, generate an UPDATED version of this project. Keep the same general concept but incorporate their requested changes. For example:
- If they ask to "add automation", add redstone and automatic mechanisms
- If they ask to "make it bigger", increase scale and materials
- If they ask to "simplify it", reduce complexity
- If they ask to "add [feature]", incorporate that feature

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "updated project name ${language === "de" ? "(in German)" : "(in English)"}",
  "category": "farm" or "house" or "redstone" or "other",
  "description": "updated description ${language === "de" ? "(in German)" : "(in English)"}",
  "materials": [{"id": "unique-id", "name": "item name ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "steps": [{"id": "step-id", "stepNumber": number, "title": "step title ${language === "de" ? "(in German)" : "(in English)"}", "description": "detailed instruction ${language === "de" ? "(in German)" : "(in English)"}", "tip": "helpful tip ${language === "de" ? "(in German)" : "(in English)"}"}],
  "estimatedTime": "time estimate ${language === "de" ? "(in German)" : "(in English)"}",
  "efficiency": "efficiency description ${language === "de" ? "(in German)" : "(in English)"}"
}

Important:
- Maintain the core concept of the original build
- Incorporate the user's requested modifications
- Keep it practical for ${existingProject.edition}
- Include 5-10 detailed steps
- ${language === "de" ? "ALL TEXT MUST BE IN GERMAN" : "ALL TEXT MUST BE IN ENGLISH"}`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();

    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const projectData = JSON.parse(jsonStr);

    const modifiedProject: Project = {
      id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: projectData.name || existingProject.name,
      category: projectData.category || existingProject.category,
      difficulty: existingProject.difficulty,
      edition: existingProject.edition,
      description: projectData.description || existingProject.description,
      materials: projectData.materials || existingProject.materials,
      steps: projectData.steps || existingProject.steps,
      estimatedTime: projectData.estimatedTime || existingProject.estimatedTime,
      efficiency: projectData.efficiency || existingProject.efficiency,
      createdAt: Date.now(),
      isSaved: false,
    };

    return modifiedProject;
  } catch (error) {
    console.error("Error modifying project:", error);
    throw new Error("Failed to modify project. Please try again.");
  }
};

export const getCraftingRecipe = async (
  itemName: string,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<CraftingRecipe> => {
  // Try backend first if configured
  if (isBackendConfigured()) {
    try {
      console.log("Using backend API for crafting recipe");
      const response = await fetch(`${API_CONFIG.BACKEND_URL}${API_CONFIG.ENDPOINTS.GET_CRAFTING_RECIPE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itemName,
          edition,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.recipe) {
        return data.recipe;
      }
      throw new Error("Invalid backend response");
    } catch (error) {
      console.error("Backend API failed, falling back to local:", error);
    }
  }

  // Check if API key is available
  const apiKey = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;
  if (!apiKey) {
    const isGerman = language === "de";
    const woodPlanks = isGerman ? "Holzbretter" : "Wood Planks";
    const stick = isGerman ? "Stock" : "Stick";
    return {
      id: `recipe-${Date.now()}`,
      name: itemName,
      materials: [
        { id: "mat-1", name: woodPlanks, quantity: 4 },
        { id: "mat-2", name: stick, quantity: 2 }
      ],
      pattern: [
        [woodPlanks, woodPlanks, ""],
        ["", stick, ""],
        ["", stick, ""]
      ],
      description: isGerman
        ? `Rezept für ${itemName}. Platziere die Materialien wie gezeigt.`
        : `Recipe for ${itemName}. Place materials as shown.`,
      suggestions: null,
      whereToFind: null,
    };
  }

  const languageInstruction = getLanguageInstruction(language);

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
      suggestions: recipeData.suggestions || null,
      whereToFind: recipeData.whereToFind || null,
    };

    return recipe;
  } catch (error) {
    console.error("Error getting crafting recipe, using fallback:", error);
    const isGerman = language === "de";
    const woodPlanks = isGerman ? "Holzbretter" : "Wood Planks";
    const stick = isGerman ? "Stock" : "Stick";
    return {
      id: `recipe-${Date.now()}`,
      name: itemName,
      materials: [
        { id: "mat-1", name: woodPlanks, quantity: 4 },
        { id: "mat-2", name: stick, quantity: 2 }
      ],
      pattern: [
        [woodPlanks, woodPlanks, ""],
        ["", stick, ""],
        ["", stick, ""]
      ],
      description: isGerman
        ? `Rezept für ${itemName}. Platziere die Materialien wie gezeigt.`
        : `Recipe for ${itemName}. Place materials as shown.`,
      suggestions: null,
      whereToFind: null,
    };
  }
};

export const getBrewingRecipe = async (
  potionName: string,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<BrewingRecipe> => {
  // Try backend first if configured
  if (isBackendConfigured()) {
    try {
      console.log("Using backend API for brewing recipe");
      const response = await fetch(`${API_CONFIG.BACKEND_URL}${API_CONFIG.ENDPOINTS.GET_BREWING_RECIPE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          potionName,
          edition,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.recipe) {
        return data.recipe;
      }
      throw new Error("Invalid backend response");
    } catch (error) {
      console.error("Backend API failed, falling back to local:", error);
    }
  }

  const languageInstruction = getLanguageInstruction(language);

  const prompt = `You are a Minecraft brewing expert. Provide the brewing recipe for "${potionName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

IMPORTANT: If the potion name is unclear or doesn't match exactly, try to find the closest matching potion. For example:
- "healing potion" → "Potion of Healing"
- "strength" → "Potion of Strength"
- Misspellings or partial names should match to the most likely potion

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

Include all materials needed (water bottles, blaze powder for fuel, base potion ingredients, modifier ingredients).
For ingredients that must be found, provide whereToFind information with locations, biomes, or how to obtain them.
If the search query was ambiguous, include 2-4 alternative suggestions in the suggestions array.

${language === "de" ? "ALL TEXT MUST BE IN GERMAN, including all item and ingredient names." : "ALL TEXT MUST BE IN ENGLISH"}`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();

    // Remove markdown code blocks if present
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const brewingData = JSON.parse(jsonStr);

    const recipe: BrewingRecipe = {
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
    };

    return recipe;
  } catch (error) {
    console.error("Error getting brewing recipe:", error);
    throw new Error("Failed to get brewing recipe. Please try again.");
  }
};

export const getEnchantmentInfo = async (
  itemName: string,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<EnchantmentRecipe> => {
  const languageInstruction = getLanguageInstruction(language);

  const prompt = `You are a Minecraft enchanting expert. Provide detailed enchantment information for "${itemName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "itemName": "item name ${language === "de" ? "(in German)" : "(in English)"}",
  "enchantments": [
    {
      "id": "unique-id",
      "name": "enchantment name ${language === "de" ? "(in German)" : "(in English)"}",
      "maxLevel": number,
      "applicableTo": ["list of items"],
      "description": "what it does ${language === "de" ? "(in German)" : "(in English)"}",
      "conflictsWith": ["conflicting enchantments"] or null,
      "treasureOnly": boolean
    }
  ],
  "materials": [{"id": "unique-id", "name": "material ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "minBookshelvesNeeded": number (0-15),
  "description": "general enchanting info ${language === "de" ? "(in German)" : "(in English)"}"
}

Include materials needed for enchanting (lapis, bookshelves, anvil if combining books, etc.)`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const enchantData = JSON.parse(jsonStr);

    const recipe: EnchantmentRecipe = {
      id: `enchant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      itemName: enchantData.itemName || itemName,
      enchantments: enchantData.enchantments || [],
      materials: enchantData.materials || [],
      minBookshelvesNeeded: enchantData.minBookshelvesNeeded || 0,
      description: enchantData.description || "",
    };

    return recipe;
  } catch (error) {
    console.error("Error getting enchantment info:", error);
    throw new Error("Failed to get enchantment information. Please try again.");
  }
};

export const getSmithingRecipe = async (
  itemName: string,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<SmithingRecipe> => {
  const languageInstruction = getLanguageInstruction(language);

  const prompt = `You are a Minecraft smithing expert. Provide the smithing table recipe for "${itemName}" in Minecraft ${edition === "java" ? "Java Edition" : "Bedrock Edition"}.

${languageInstruction}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact structure:
{
  "name": "result item ${language === "de" ? "(in German)" : "(in English)"}",
  "template": "smithing template ${language === "de" ? "(in German)" : "(in English)"}",
  "base": "base item ${language === "de" ? "(in German)" : "(in English)"}",
  "addition": "addition material ${language === "de" ? "(in German)" : "(in English)"}",
  "result": "result description ${language === "de" ? "(in German)" : "(in English)"}",
  "materials": [{"id": "unique-id", "name": "material ${language === "de" ? "(in German)" : "(in English)"}", "quantity": number}],
  "description": "how to use ${language === "de" ? "(in German)" : "(in English)"}"
}`;

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const smithingData = JSON.parse(jsonStr);

    const recipe: SmithingRecipe = {
      id: `smithing-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: smithingData.name || itemName,
      template: smithingData.template || "",
      base: smithingData.base || "",
      addition: smithingData.addition || "",
      result: smithingData.result || "",
      materials: smithingData.materials || [],
      description: smithingData.description || "",
    };

    return recipe;
  } catch (error) {
    console.error("Error getting smithing recipe:", error);
    throw new Error("Failed to get smithing recipe. Please try again.");
  }
};

export const getBiomeGuide = async (
  biomeName: string,
  edition: MinecraftEdition,
  language: SupportedLanguage
): Promise<BiomeGuide> => {
  // Try backend first if configured
  if (isBackendConfigured()) {
    try {
      console.log("Using backend API for biome guide");
      const response = await fetch(`${API_CONFIG.BACKEND_URL}${API_CONFIG.ENDPOINTS.GET_BIOME_GUIDE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          biomeName,
          edition,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.guide) {
        return data.guide;
      }
      throw new Error("Invalid backend response");
    } catch (error) {
      console.error("Backend API failed, falling back to local:", error);
    }
  }

  const languageInstruction = getLanguageInstruction(language);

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

  try {
    const response = await getOpenAIChatResponse(prompt);
    const content = response.content.trim();
    let jsonStr = content;
    if (content.startsWith("```")) {
      jsonStr = content.replace(/```json?\n?/g, "").replace(/```\n?$/g, "").trim();
    }

    const biomeData = JSON.parse(jsonStr);

    const guide: BiomeGuide = {
      id: `biome-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      biomeName: biomeData.biomeName || biomeName,
      description: biomeData.description || "",
      resources: biomeData.resources || [],
      structures: biomeData.structures || [],
      mobs: biomeData.mobs || [],
      howToFind: biomeData.howToFind || "",
    };

    return guide;
  } catch (error) {
    console.error("Error getting biome guide:", error);
    throw new Error("Failed to get biome information. Please try again.");
  }
};
