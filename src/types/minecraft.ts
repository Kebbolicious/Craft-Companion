// Minecraft Edition Types
export type MinecraftEdition = "java" | "bedrock" | null;

// Difficulty Types
export type Difficulty = "easy" | "medium" | "hard";

// Project Category Types
export type ProjectCategory = "farm" | "house" | "redstone" | "other";

// Material Interface
export interface Material {
  id: string;
  name: string;
  quantity: number;
  icon?: string;
}

// Crafting Recipe Interface
export interface CraftingRecipe {
  id: string;
  name: string;
  materials: Material[];
  pattern?: string[][];
  description: string;
  suggestions?: string[] | null;
  whereToFind?: string | null;
}

// Brewing Recipe Interface
export interface BrewingRecipe {
  id: string;
  name: string;
  basePotion: string;
  ingredient: string;
  materials: Material[];
  description: string;
  suggestions?: string[] | null;
  whereToFind?: string | null;
  brewingTime?: string;
  effects?: string;
}

// Build Step Interface
export interface BuildStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  materials?: Material[];
  tip?: string;
}

// Project Interface
export interface Project {
  id: string;
  name: string;
  category: ProjectCategory;
  difficulty: Difficulty;
  edition: MinecraftEdition;
  description: string;
  materials: Material[];
  steps: BuildStep[];
  estimatedTime?: string;
  efficiency?: string;
  thumbnail?: string;
  createdAt: number;
  isSaved: boolean;
}

// Search Result Interface
export interface ProjectSearchResult {
  query: string;
  projects: Project[];
  timestamp: number;
}
