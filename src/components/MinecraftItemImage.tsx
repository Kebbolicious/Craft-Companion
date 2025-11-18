import React, { useState, useEffect } from "react";
import { View, Image, ActivityIndicator, Text } from "react-native";
import { generateMinecraftItemImage } from "../utils/minecraft-image-cache";

interface MinecraftItemImageProps {
  itemName: string;
  size: number;
}

/**
 * Component that displays a Minecraft item image with AI-generated primary
 * 1. First tries to load AI-generated cached image (instant if cached)
 * 2. If not cached, generates a new AI image (shows loading indicator)
 * 3. Shows simple placeholder if rate limited
 */
export default function MinecraftItemImage({ itemName, size }: MinecraftItemImageProps) {
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [showPlaceholder, setShowPlaceholder] = useState(false);

  // Get a consistent color for each item based on its name
  const getItemColor = (name: string): string => {
    const colors = [
      "#8B4513", // Brown (wood/dirt)
      "#808080", // Gray (stone/cobblestone)
      "#DC143C", // Red (redstone)
      "#4169E1", // Blue (water/lapis)
      "#32CD32", // Green (emerald/grass)
      "#FFD700", // Gold
      "#C0C0C0", // Silver (iron)
      "#00CED1", // Cyan (diamond)
      "#FF8C00", // Orange (copper)
      "#9370DB", // Purple (amethyst)
    ];

    // Simple hash to get consistent color for same item
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    return colors[Math.abs(hash) % colors.length];
  };

  // Generate AI image on mount
  useEffect(() => {
    generateMinecraftItemImage(itemName)
      .then((url) => {
        setAiImageUrl(url);
        setIsGenerating(false);
      })
      .catch((error) => {
        setIsGenerating(false);

        // If rate limited, show placeholder instead (this is expected behavior)
        if (error.message === "RATE_LIMITED") {
          console.log(`[Minecraft Image] Rate limited, showing placeholder for: ${itemName}`);
          setShowPlaceholder(true);
        } else {
          console.error(`Failed to generate AI image for ${itemName}:`, error);
          setShowPlaceholder(true);
        }
      });
  }, [itemName]);

  // Show simple placeholder if rate limited or error
  if (showPlaceholder) {
    const color = getItemColor(itemName);
    const letter = itemName.charAt(0).toUpperCase();

    return (
      <View
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: 4,
          borderWidth: 2,
          borderColor: "#555",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#FFF",
            fontSize: size * 0.5,
            fontWeight: "bold",
            textShadowColor: "#000",
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          {letter}
        </Text>
      </View>
    );
  }

  // Show loading indicator while generating AI image
  if (isGenerating) {
    return (
      <View
        style={{
          width: size,
          height: size,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f0f0f0",
          borderRadius: 4,
        }}
      >
        <ActivityIndicator size="small" color="#7CB342" />
      </View>
    );
  }

  // Show AI-generated image
  if (aiImageUrl) {
    return (
      <Image
        source={{ uri: aiImageUrl }}
        style={{ width: size, height: size }}
        resizeMode="contain"
        onError={() => {
          // If AI image fails to load, show placeholder
          setShowPlaceholder(true);
        }}
      />
    );
  }

  // Fallback to placeholder if nothing works
  return (
    <View
      style={{
        width: size,
        height: size,
        backgroundColor: getItemColor(itemName),
        borderRadius: 4,
        borderWidth: 2,
        borderColor: "#555",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: "#FFF",
          fontSize: size * 0.5,
          fontWeight: "bold",
        }}
      >
        {itemName.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
