import React, { useState, useEffect } from "react";
import { View, Image, ActivityIndicator, Text } from "react-native";
import { getMinecraftItemImageSmart } from "../utils/minecraft-images";
import { generateMinecraftItemImage } from "../utils/minecraft-image-cache";

interface MinecraftItemImageProps {
  itemName: string;
  size: number;
}

/**
 * Component that displays a Minecraft item image with AI-generated fallback
 * 1. First tries to load from external Minecraft texture APIs
 * 2. If that fails, generates an AI-powered Minecraft-style image
 * 3. Shows loading indicator while generating
 * 4. Shows simple placeholder if rate limited
 */
export default function MinecraftItemImage({ itemName, size }: MinecraftItemImageProps) {
  const [imageError, setImageError] = useState(false);
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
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

  // When external API fails, generate AI image
  useEffect(() => {
    if (imageError && !aiImageUrl && !isGenerating && !showPlaceholder) {
      setIsGenerating(true);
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
          }
        });
    }
  }, [imageError, itemName, aiImageUrl, isGenerating, showPlaceholder]);

  // Show simple placeholder if rate limited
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

  // Show AI-generated image if available
  if (aiImageUrl) {
    return (
      <Image
        source={{ uri: aiImageUrl }}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    );
  }

  // Try to load from external API first
  return (
    <Image
      source={{ uri: getMinecraftItemImageSmart(itemName) }}
      style={{ width: size, height: size }}
      resizeMode="contain"
      onError={() => {
        setImageError(true);
      }}
    />
  );
}
