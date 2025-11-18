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
  outputQuantity?: number; // How many items this recipe produces (default 1)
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
  imageUrl?: string; // AI-generated image of finished project
  createdAt: number;
  isSaved: boolean;
}

// Search Result Interface
export interface ProjectSearchResult {
  query: string;
  projects: Project[];
  timestamp: number;
}

// Community Tip Interface
export interface CommunityTip {
  id: string;
  projectId: string;
  username: string;
  tip: string;
  createdAt: number;
}

// Build Progress Interface
export interface BuildProgress {
  projectId: string;
  completedSteps: string[]; // step IDs
  checkedMaterials: string[]; // material IDs
  startedAt: number;
  lastUpdated: number;
}

// Enchantment Interface
export interface Enchantment {
  id: string;
  name: string;
  maxLevel: number;
  applicableTo: string[];
  description: string;
  conflictsWith?: string[];
  treasureOnly?: boolean;
}

// Enchantment Recipe Interface
export interface EnchantmentRecipe {
  id: string;
  itemName: string;
  enchantments: Enchantment[];
  materials: Material[];
  minBookshelvesNeeded: number;
  description: string;
}

// Smithing Recipe Interface
export interface SmithingRecipe {
  id: string;
  name: string;
  template: string;
  base: string;
  addition: string;
  result: string;
  materials: Material[];
  description: string;
}

// Biome Guide Interface
export interface BiomeGuide {
  id: string;
  biomeName: string;
  description: string;
  resources: string[];
  structures: string[];
  mobs: string[];
  howToFind: string;
}

// Timer/Reminder Interface
export interface BuildTimer {
  id: string;
  projectId?: string;
  title: string;
  description: string;
  duration: number; // in seconds
  startTime: number;
  completed: boolean;
  notificationId?: string; // ID of scheduled notification
}

// Quick Reference Card Types
export type QuickRefCardType = "potion" | "enchantment" | "block";

export interface QuickRefCard {
  id: string;
  type: QuickRefCardType;
  title: string;
  description: string;
  effect?: string;
  details: { [key: string]: string };
}
