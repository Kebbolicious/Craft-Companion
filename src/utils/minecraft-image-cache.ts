import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateImage } from "../api/image-generation";

const CACHE_KEY_PREFIX = "minecraft_item_image_";
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface CachedImage {
  url: string;
  timestamp: number;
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

  // Generate new image if not in cache or expired
  console.log(`[Minecraft Image Cache] Generating AI image for: ${itemName}`);

  const prompt = `A single ${itemName} item icon in Minecraft style. Pixelated 16x16 texture, clean and simple design, official Minecraft art style, isolated item on transparent background, top-down view, game asset quality`;

  try {
    const imageUrl = await generateImage(prompt, {
      size: "1024x1024",
      quality: "high",
      format: "png",
      background: "transparent",
    });

    // Cache the generated image
    const cacheData: CachedImage = {
      url: imageUrl,
      timestamp: Date.now(),
    };

    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
    console.log(`[Minecraft Image Cache] Cached AI-generated image for: ${itemName}`);

    return imageUrl;
  } catch (error) {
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
