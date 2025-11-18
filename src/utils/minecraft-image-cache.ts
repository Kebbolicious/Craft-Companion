import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateImage } from "../api/image-generation";
import { COMMON_MINECRAFT_ITEMS, GERMAN_COMMON_ITEMS } from "./minecraft-common-items";

const CACHE_KEY_PREFIX = "minecraft_item_image_";
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RATE_LIMIT_KEY = "minecraft_image_rate_limit";
const RATE_LIMIT_DURATION = 60 * 1000; // 60 second cooldown after rate limit (increased to be safe)
const MAX_REQUESTS_PER_MINUTE = 10; // Limit to 10 requests per minute
const DELAY_BETWEEN_REQUESTS = 6000; // 6 seconds between each generation (increased significantly)
const PRECACHE_BATCH_SIZE = 5; // Only pre-cache 5 items per app launch
const PRECACHE_INDEX_KEY = "minecraft_precache_index";

interface CachedImage {
  url: string;
  timestamp: number;
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
  isRateLimited: boolean;
}

interface QueueItem {
  itemName: string;
  resolve: (url: string) => void;
  reject: (error: Error) => void;
}

// Queue for managing image generation requests
let generationQueue: QueueItem[] = [];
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
 * Process the queue one item at a time with delays
 */
async function processQueue(): Promise<void> {
  if (isProcessingQueue || generationQueue.length === 0) {
    return;
  }

  isProcessingQueue = true;

  while (generationQueue.length > 0) {
    const item = generationQueue.shift();
    if (!item) break;

    try {
      console.log(`[Queue] Processing: ${item.itemName} (${generationQueue.length} remaining in queue)`);
      const url = await generateImageDirectly(item.itemName);
      item.resolve(url);
    } catch (error) {
      item.reject(error as Error);
    }

    // Wait before processing next item to avoid rate limits
    if (generationQueue.length > 0) {
      console.log(`[Queue] Waiting ${DELAY_BETWEEN_REQUESTS}ms before next generation...`);
      await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_REQUESTS));
    }
  }

  isProcessingQueue = false;
}

/**
 * Actually generate the image (called by queue processor)
 */
async function generateImageDirectly(itemName: string): Promise<string> {
  // Translate German to English for better AI generation
  const normalizedName = itemName.toLowerCase().trim();
  const englishName = itemNameMappings[normalizedName] || itemName;

  console.log(`[Minecraft Image Cache] Generating AI image for: ${itemName} (${englishName})`);

  // Optimized prompt for faster generation while maintaining quality
  const prompt = `Minecraft ${englishName} item icon, 16x16 pixel art, game texture, transparent background`;

  try {
    const imageUrl = await generateImage(prompt, {
      size: "1024x1024",
      quality: "medium", // Changed from "high" to "medium" for faster generation
      format: "png",
      background: "transparent",
    });

    // Update rate limit counter for successful request
    await updateRateLimit(false);

    // Cache the generated image
    const cacheKey = `${CACHE_KEY_PREFIX}${itemName.toLowerCase()}`;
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
      console.log(`[Minecraft Image Cache] Hit rate limit for: ${itemName}, retrying after short cooldown`);
      await updateRateLimit(true);

      // Wait for shorter cooldown period and retry
      console.log(`[Queue] Waiting for rate limit cooldown (${RATE_LIMIT_DURATION}ms)...`);
      await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DURATION));

      // Retry the generation
      return generateImageDirectly(itemName);
    }

    console.error(`[Minecraft Image Cache] Error generating image for ${itemName}:`, error);
    throw error;
  }
}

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
 * Uses queue system to prevent rate limits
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

  // Check if this item is already in the queue
  const existingQueueItem = generationQueue.find(item => item.itemName.toLowerCase() === itemName.toLowerCase());
  if (existingQueueItem) {
    console.log(`[Queue] ${itemName} already in queue, reusing existing promise`);
    // Return a promise that resolves/rejects with the existing queue item
    return new Promise<string>((resolve, reject) => {
      // Create a wrapper that waits for the original to complete
      const checkInterval = setInterval(() => {
        // Check if the item is still in queue
        const stillInQueue = generationQueue.find(item => item.itemName.toLowerCase() === itemName.toLowerCase());
        if (!stillInQueue) {
          clearInterval(checkInterval);
          // Item processed, check cache
          AsyncStorage.getItem(cacheKey)
            .then(cachedData => {
              if (cachedData) {
                const cached: CachedImage = JSON.parse(cachedData);
                resolve(cached.url);
              } else {
                reject(new Error("Item not found in cache after processing"));
              }
            })
            .catch(reject);
        }
      }, 500);
    });
  }

  // Add to queue and return a promise
  return new Promise<string>((resolve, reject) => {
    console.log(`[Queue] Adding ${itemName} to generation queue`);
    generationQueue.push({ itemName, resolve, reject });

    // Start processing queue if not already processing
    processQueue();
  });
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

/**
 * Check if an item is already cached
 */
async function isItemCached(itemName: string): Promise<boolean> {
  const cacheKey = `${CACHE_KEY_PREFIX}${itemName.toLowerCase()}`;
  try {
    const cachedData = await AsyncStorage.getItem(cacheKey);
    if (cachedData) {
      const cached: CachedImage = JSON.parse(cachedData);
      const age = Date.now() - cached.timestamp;
      return age < CACHE_EXPIRY_MS;
    }
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Pre-cache common Minecraft items in small batches
 * Only generates PRECACHE_BATCH_SIZE items per app launch to avoid rate limits
 * Will gradually build up cache over multiple app sessions
 */
export async function preCacheCommonItems(): Promise<void> {
  try {
    console.log("[Pre-cache] Starting background pre-cache of common Minecraft items...");

    // Combine English and German common items
    const allCommonItems = [...COMMON_MINECRAFT_ITEMS, ...GERMAN_COMMON_ITEMS];

    // Get the current index (which batch we're on)
    const indexStr = await AsyncStorage.getItem(PRECACHE_INDEX_KEY);
    const startIndex = indexStr ? parseInt(indexStr, 10) : 0;

    if (startIndex >= allCommonItems.length) {
      console.log("[Pre-cache] All items have been processed!");
      return;
    }

    // Get the batch of items to cache in this session
    const endIndex = Math.min(startIndex + PRECACHE_BATCH_SIZE, allCommonItems.length);
    const batchItems = allCommonItems.slice(startIndex, endIndex);

    console.log(`[Pre-cache] Processing batch ${startIndex}-${endIndex} of ${allCommonItems.length} total items`);

    // Filter out items that are already cached
    const itemsToCache: string[] = [];
    for (const item of batchItems) {
      const isCached = await isItemCached(item);
      if (!isCached) {
        itemsToCache.push(item);
      }
    }

    console.log(`[Pre-cache] Found ${itemsToCache.length} items to cache in this batch`);

    if (itemsToCache.length === 0) {
      console.log("[Pre-cache] Batch already cached, moving to next batch");
      await AsyncStorage.setItem(PRECACHE_INDEX_KEY, endIndex.toString());
      return;
    }

    // Queue items for generation
    for (const item of itemsToCache) {
      console.log(`[Pre-cache] Queueing ${item} for background generation`);
      generateMinecraftItemImage(item).catch((error) => {
        console.log(`[Pre-cache] Failed to cache ${item}:`, error.message);
      });
    }

    // Update index for next app launch
    await AsyncStorage.setItem(PRECACHE_INDEX_KEY, endIndex.toString());
    console.log(`[Pre-cache] Queued ${itemsToCache.length} items. Next launch will start at index ${endIndex}`);
  } catch (error) {
    console.error("[Pre-cache] Error during pre-caching:", error);
  }
}
