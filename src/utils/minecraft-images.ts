/**
 * Get Minecraft item/block image URL from item name
 * Uses the Minecraft Item IDs API to fetch actual Minecraft textures
 */

// Base URL for Minecraft item images
const MINECRAFT_IMAGE_BASE_URL = "https://minecraft-api.com/api/items";

/**
 * Convert item name to Minecraft item ID format
 * Examples:
 * "Oak Wood" -> "oak_wood"
 * "Iron Ingot" -> "iron_ingot"
 * "Stone Bricks" -> "stone_bricks"
 */
function normalizeItemName(itemName: string): string {
  return itemName
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/**
 * Get Minecraft item image URL
 * Returns a URL to the actual Minecraft item texture
 */
export function getMinecraftItemImage(itemName: string): string {
  const normalizedName = normalizeItemName(itemName);

  // Use mc-heads.net which has a comprehensive collection of Minecraft item textures
  // This is a reliable public API that provides item renders
  return `https://mc-heads.net/minecraft/item/${normalizedName}`;
}

/**
 * Common Minecraft item name mappings for better matching
 * Maps common variations to standard Minecraft IDs
 */
const itemNameMappings: Record<string, string> = {
  // Wood variations
  "wood": "oak_planks",
  "planks": "oak_planks",
  "wooden_planks": "oak_planks",
  "oak_wood": "oak_log",
  "spruce_wood": "spruce_log",
  "birch_wood": "birch_log",
  "jungle_wood": "jungle_log",
  "acacia_wood": "acacia_log",
  "dark_oak_wood": "dark_oak_log",

  // Stone variations
  "stone": "stone",
  "cobblestone": "cobblestone",
  "stone_brick": "stone_bricks",

  // Ores
  "iron": "iron_ingot",
  "gold": "gold_ingot",
  "diamond": "diamond",
  "emerald": "emerald",
  "coal": "coal",
  "redstone": "redstone",
  "lapis": "lapis_lazuli",

  // Common materials
  "glass": "glass",
  "sand": "sand",
  "gravel": "gravel",
  "dirt": "dirt",
  "grass": "grass_block",

  // Tools & items
  "stick": "stick",
  "bucket": "bucket",
  "water_bucket": "water_bucket",
  "lava_bucket": "lava_bucket",

  // German to English mappings
  "holzbretter": "oak_planks",
  "holz": "oak_log",
  "eiche": "oak_log",
  "stein": "stone",
  "kopfsteinpflaster": "cobblestone",
  "eisenbarren": "iron_ingot",
  "goldbarren": "gold_ingot",
  "diamant": "diamond",
  "smaragd": "emerald",
  "kohle": "coal",
  "glas": "glass",
  "stock": "stick",
  "eimer": "bucket",
};

/**
 * Get Minecraft item image URL with smart name matching
 * Attempts to match common variations and translations
 */
export function getMinecraftItemImageSmart(itemName: string): string {
  const normalizedName = normalizeItemName(itemName);

  // Check if we have a direct mapping
  const mappedName = itemNameMappings[normalizedName];
  if (mappedName) {
    return `https://mc-heads.net/minecraft/item/${mappedName}`;
  }

  // Otherwise use the normalized name
  return `https://mc-heads.net/minecraft/item/${normalizedName}`;
}
