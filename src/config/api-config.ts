// Backend API Configuration
// In development, falls back to OpenAI direct call if no backend URL is set
// In production, MUST use backend URL (set via environment variable)

export const API_CONFIG = {
  // Set this to your Vercel deployment URL after deploying
  // Example: "https://your-app.vercel.app"
  BACKEND_URL: process.env.EXPO_PUBLIC_BACKEND_URL || "",

  // Endpoints
  ENDPOINTS: {
    GENERATE_PROJECT: "/api/generate-project",
    GET_CRAFTING_RECIPE: "/api/get-crafting-recipe",
    GET_BREWING_RECIPE: "/api/get-brewing-recipe",
    GET_BIOME_GUIDE: "/api/get-biome-guide",
  },

  // Timeout for API requests (10 seconds)
  TIMEOUT: 10000,
};

export const isBackendConfigured = () => {
  return !!API_CONFIG.BACKEND_URL && API_CONFIG.BACKEND_URL.length > 0;
};
