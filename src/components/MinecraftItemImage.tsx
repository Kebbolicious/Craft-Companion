import React, { useState, useEffect } from "react";
import { View, Image, ActivityIndicator } from "react-native";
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
 */
export default function MinecraftItemImage({ itemName, size }: MinecraftItemImageProps) {
  const [imageError, setImageError] = useState(false);
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // When external API fails, generate AI image
  useEffect(() => {
    if (imageError && !aiImageUrl && !isGenerating) {
      setIsGenerating(true);
      generateMinecraftItemImage(itemName)
        .then((url) => {
          setAiImageUrl(url);
          setIsGenerating(false);
        })
        .catch((error) => {
          console.error(`Failed to generate AI image for ${itemName}:`, error);
          setIsGenerating(false);
        });
    }
  }, [imageError, itemName, aiImageUrl, isGenerating]);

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
