/**
 * Get Minecraft item/block image URL from item name
 * Uses multiple fallback sources for Minecraft textures
 */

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

  // Ores and materials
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
  "eichenholz": "oak_log",
  "stein": "stone",
  "bruchstein": "cobblestone",
  "bruchtstein": "cobblestone",  // Common typo/alternate spelling
  "kopfsteinpflaster": "cobblestone",
  "eisenbarren": "iron_ingot",
  "goldbarren": "gold_ingot",
  "diamant": "diamond",
  "smaragd": "emerald",
  "kohle": "coal",
  "glas": "glass",
  "stock": "stick",
  "eimer": "bucket",
  "redstone_staub": "redstone",
  "truhe": "chest",
  "ofen": "furnace",
  "werkbank": "crafting_table",
  "spitzhacke": "pickaxe",
  "schaufel": "shovel",
  "axt": "axe",
  "schwert": "sword",
  "bogen": "bow",
};

/**
 * Get Minecraft item image URL with smart name matching
 * Uses mc-api.net which is a reliable, maintained Minecraft API
 */
export function getMinecraftItemImageSmart(itemName: string): string {
  const normalizedName = normalizeItemName(itemName);

  // Check if we have a direct mapping
  const mappedName = itemNameMappings[normalizedName] || normalizedName;

  // Use mc-api.net which provides reliable Minecraft item renders
  // This API is specifically designed for Minecraft items and blocks
  // Format: lowercase with underscores (e.g., "oak_log", "cobblestone")
  const imageUrl = `https://mc-api.net/v3/item/renders/${mappedName}/png`;

  console.log(`[Minecraft Images v3] Item: "${itemName}" -> Normalized: "${normalizedName}" -> Mapped: "${mappedName}" -> URL: ${imageUrl}`);

  return imageUrl;
}

/**
 * Get Minecraft item image URL (basic version)
 */
export function getMinecraftItemImage(itemName: string): string {
  return getMinecraftItemImageSmart(itemName);
}
