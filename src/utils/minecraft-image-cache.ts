import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateImage } from "../api/image-generation";

const CACHE_KEY_PREFIX = "minecraft_item_image_";
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RATE_LIMIT_KEY = "minecraft_image_rate_limit";
const RATE_LIMIT_DURATION = 30 * 1000; // 30 second cooldown after rate limit
const MAX_REQUESTS_PER_MINUTE = 10; // Limit to 10 requests per minute

interface CachedImage {
  url: string;
  timestamp: number;
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
  isRateLimited: boolean;
}

// Queue for managing image generation requests
let generationQueue: string[] = [];
let isProcessingQueue = false;

// German to English mappings for accurate image generation
const itemNameMappings: Record<string, string> = {
  // German to English
  "holzbretter": "oak planks",
  "holz": "oak log",
  "eiche": "oak log",
  "bruchstein": "cobblestone",
  "bruchtstein": "cobblestone",
  "eisenbarren": "iron ingot",
  "goldbarren": "gold ingot",
  "diamant": "diamond",
  "smaragd": "emerald",
  "kohle": "coal",
  "glas": "glass",
  "stock": "stick",
  "eimer": "bucket",
  "redstone": "redstone dust",
  "truhe": "chest",
  "kiste": "chest",
  "ofen": "furnace",
  "werkbank": "crafting table",
  "spitzhacke": "pickaxe",
  "schaufel": "shovel",
  "axt": "axe",
  "schwert": "sword",
  "bogen": "bow",
};

/**
 * Check if we're currently rate limited
 */
async function checkRateLimit(): Promise<boolean> {
  try {
    const rateLimitData = await AsyncStorage.getItem(RATE_LIMIT_KEY);
    if (rateLimitData) {
      const info: RateLimitInfo = JSON.parse(rateLimitData);

      // Check if we're still in rate limit period
      if (info.isRateLimited && Date.now() < info.resetTime) {
        return true;
      }

      // Check if we've exceeded requests per minute
      if (info.count >= MAX_REQUESTS_PER_MINUTE && Date.now() < info.resetTime) {
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error("[Rate Limit] Error checking rate limit:", error);
    return false;
  }
}

/**
 * Update rate limit counter
 */
async function updateRateLimit(isError429: boolean = false): Promise<void> {
  try {
    const now = Date.now();
    const rateLimitData = await AsyncStorage.getItem(RATE_LIMIT_KEY);

    let info: RateLimitInfo;

    if (rateLimitData) {
      info = JSON.parse(rateLimitData);

      // Reset counter if past reset time
      if (now >= info.resetTime) {
        info.count = 1;
        info.resetTime = now + 60000; // Reset in 1 minute
        info.isRateLimited = false;
      } else {
        info.count += 1;
      }
    } else {
      info = {
        count: 1,
        resetTime: now + 60000,
        isRateLimited: false,
      };
    }

    // If we got a 429 error, mark as rate limited
    if (isError429) {
      info.isRateLimited = true;
      info.resetTime = now + RATE_LIMIT_DURATION;
    }

    await AsyncStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(info));
  } catch (error) {
    console.error("[Rate Limit] Error updating rate limit:", error);
  }
}

/**
 * Generate a Minecraft-style item image using AI
 * Creates a pixelated, 16x16 style Minecraft item icon
 */
export async function generateMinecraftItemImage(itemName: string): Promise<string> {
  // Check cache first
  const cacheKey = `${CACHE_KEY_PREFIX}${itemName.toLowerCase()}`;

  try {
    const cachedData = await AsyncStorage.getItem(cacheKey);
    if (cachedData) {
      const cached: CachedImage = JSON.parse(cachedData);
      const age = Date.now() - cached.timestamp;

      // Return cached image if it's less than 7 days old
      if (age < CACHE_EXPIRY_MS) {
        console.log(`[Minecraft Image Cache] Using cached image for: ${itemName}`);
        return cached.url;
      }
    }
  } catch (error) {
    console.error(`[Minecraft Image Cache] Error reading cache for ${itemName}:`, error);
  }

  // Check if we're rate limited
  const isRateLimited = await checkRateLimit();
  if (isRateLimited) {
    console.log(`[Minecraft Image Cache] Rate limited, skipping generation for: ${itemName}`);
    throw new Error("RATE_LIMITED");
  }

  // Translate German to English for better AI generation
  const normalizedName = itemName.toLowerCase().trim();
  const englishName = itemNameMappings[normalizedName] || itemName;

  // Generate new image if not in cache or expired
  console.log(`[Minecraft Image Cache] Generating AI image for: ${itemName} (${englishName})`);

  // Improved prompt for more accurate Minecraft item rendering
  const prompt = `Minecraft game item icon: ${englishName}. Exact replica of official Minecraft texture, 16x16 pixel art style, clean blocky design, vibrant colors, transparent PNG background, centered, perfect square aspect ratio, recognizable as ${englishName} from Minecraft Java Edition`;

  try {
    // Add small delay to avoid overwhelming the API
    await new Promise(resolve => setTimeout(resolve, 200));

    const imageUrl = await generateImage(prompt, {
      size: "1024x1024",
      quality: "high",
      format: "png",
      background: "transparent",
    });

    // Update rate limit counter for successful request
    await updateRateLimit(false);

    // Cache the generated image
    const cacheData: CachedImage = {
      url: imageUrl,
      timestamp: Date.now(),
    };

    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
    console.log(`[Minecraft Image Cache] Cached AI-generated image for: ${itemName}`);

    return imageUrl;
  } catch (error: any) {
    // Check if it's a 429 rate limit error
    if (error.message && error.message.includes("429")) {
      console.log(`[Minecraft Image Cache] Hit rate limit for: ${itemName}`);
      await updateRateLimit(true);
      throw new Error("RATE_LIMITED");
    }

    console.error(`[Minecraft Image Cache] Error generating image for ${itemName}:`, error);
    throw error;
  }
}

/**
 * Clear all cached Minecraft item images
 */
export async function clearMinecraftImageCache(): Promise<void> {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const cacheKeys = allKeys.filter(key => key.startsWith(CACHE_KEY_PREFIX));
    await AsyncStorage.multiRemove(cacheKeys);
    console.log(`[Minecraft Image Cache] Cleared ${cacheKeys.length} cached images`);
  } catch (error) {
    console.error("[Minecraft Image Cache] Error clearing cache:", error);
  }
}
