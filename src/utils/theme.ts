export const getThemeColors = (isDarkMode: boolean) => ({
  // Background colors
  background: isDarkMode ? "#1F2937" : "#FFFFFF",
  backgroundSecondary: isDarkMode ? "#374151" : "#F9FAFB",
  backgroundTertiary: isDarkMode ? "#4B5563" : "#F3F4F6",

  // Card colors
  card: isDarkMode ? "#374151" : "#FFFFFF",
  cardBorder: isDarkMode ? "#4B5563" : "#E5E7EB",

  // Text colors
  text: isDarkMode ? "#F9FAFB" : "#1F2937",
  textSecondary: isDarkMode ? "#D1D5DB" : "#6B7280",
  textMuted: isDarkMode ? "#9CA3AF" : "#9CA3AF",

  // Primary colors (keep these consistent)
  primary: "#7CB342",
  primaryDark: "#558B2F",
  secondary: "#8B4513",

  // Border colors
  border: isDarkMode ? "#4B5563" : "#E5E7EB",
  borderLight: isDarkMode ? "#374151" : "#F3F4F6",

  // Input colors
  input: isDarkMode ? "#374151" : "#FFFFFF",
  inputBorder: isDarkMode ? "#6B7280" : "#D1D5DB",
  inputPlaceholder: "#9CA3AF",

  // Status colors
  success: "#10B981",
  error: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",

  // Feature-specific colors
  brewingPurple: "#9333EA",
  enchantmentPurple: "#7C3AED",
  smithingGray: "#6B7280",
  biomeGreen: "#059669",
  timerBlue: "#2563EB",
});

export type ThemeColors = ReturnType<typeof getThemeColors>;
