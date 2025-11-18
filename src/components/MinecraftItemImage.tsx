import React, { useState } from "react";
import { View, Image, Text } from "react-native";
import { getMinecraftItemImageSmart } from "../utils/minecraft-images";

interface MinecraftItemImageProps {
  itemName: string;
  size: number;
  showError?: boolean;
}

/**
 * Component that displays a Minecraft item image with a fallback
 * Shows a colored square with the item's first letter if the image fails to load
 */
export default function MinecraftItemImage({ itemName, size, showError = false }: MinecraftItemImageProps) {
  const [imageError, setImageError] = useState(false);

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

  const fallbackColor = getItemColor(itemName);
  const fallbackLetter = itemName.charAt(0).toUpperCase();

  if (imageError || showError) {
    // Show fallback: colored square with first letter
    return (
      <View
        style={{
          width: size,
          height: size,
          backgroundColor: fallbackColor,
          borderRadius: 4,
          borderWidth: 2,
          borderColor: "#000",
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
          {fallbackLetter}
        </Text>
      </View>
    );
  }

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
