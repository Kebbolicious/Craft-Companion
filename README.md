# Craft Companion

Your ultimate building guide for every Minecraft adventure!

## Overview

Craft Companion is a mobile app built with React Native and Expo that helps Minecraft players build amazing projects. Whether you're building farms, houses, or complex redstone contraptions, Craft Companion uses AI to generate detailed build guides tailored to your skill level and Minecraft edition.

## Features

### 🌍 Multilingual Support
- Available in English and German
- Automatically detects device language
- Manual language switching in Settings
- All content fully localized

### 🎮 Edition-Specific Content
- Choose between Java Edition or Bedrock Edition
- All build guides and recipes are tailored to your selected edition
- Switch editions anytime in Settings

### 🏗️ AI-Powered Build Guides
- Search for any project (e.g., "iron farm", "modern house", "redstone door")
- Select difficulty level: Easy, Medium, or Hard
- Get detailed step-by-step instructions
- View complete materials list with quantities
- See helpful tips for each build step
- **Interactive material recipes**: Tap on any material with a search icon to see how to craft it
- **Deep recipe exploration**: Navigate through nested crafting recipes infinitely

### 📚 Crafting Table
- Look up crafting recipes for any Minecraft item
- Visual crafting grid showing item placement
- Complete materials list
- Edition-specific recipes
- **Nested recipe exploration**: Tap on any material to view its crafting recipe
- **Smart fuzzy search**: Get suggestions for similar items when search doesn't match exactly
- **Infinite recipe depth**: Explore nested recipes as deep as needed to find all base materials

### 🧪 Brewing Stand
- Look up brewing recipes for any Minecraft potion
- Visual brewing stand showing ingredient and base potion
- Complete materials list including all required ingredients
- Edition-specific brewing recipes
- **Nested ingredient recipes**: Tap on any ingredient to see how to craft or obtain it
- **Smart fuzzy search**: Get suggestions for similar potions when search doesn't match exactly
- **Potion effects**: See detailed effects and durations for each potion
- **Brewing time**: Know exactly how long each potion takes to brew
- **Where to find**: Get location info for hard-to-find brewing ingredients

### 💾 Save & Share
- Save your favorite projects for quick access
- Share build guides with friends
- View all saved projects in one place

### ⚙️ Settings
- Switch between English and German languages
- Switch between Java and Bedrock editions
- View app statistics (saved projects, searches)
- Clear recent search history
- Learn about the app

## Tech Stack

- **Framework**: React Native 0.76.7 with Expo SDK 53
- **Navigation**: React Navigation (Native Stack, Bottom Tabs)
- **State Management**: Zustand with AsyncStorage persistence
- **Internationalization**: Custom i18n implementation with device locale detection
- **Styling**: NativeWind (TailwindCSS for React Native)
- **AI Integration**: OpenAI GPT-4o for generating build guides
- **Icons**: @expo/vector-icons (Ionicons)

## Project Structure

```
src/
├── api/
│   ├── chat-service.ts          # OpenAI/Grok API integration
│   ├── minecraft-service.ts      # Minecraft-specific AI functions
│   ├── openai.ts                 # OpenAI client
│   └── grok.ts                   # Grok client
├── components/                   # Reusable components (future)
├── hooks/
│   └── useTranslation.ts         # i18n translation hook
├── i18n/
│   ├── index.ts                  # i18n configuration
│   ├── en.ts                     # English translations
│   └── de.ts                     # German translations
├── navigation/
│   └── RootNavigator.tsx         # Main navigation stack
├── screens/
│   ├── OnboardingScreen.tsx      # Edition selection splash screen
│   ├── HomeScreen.tsx            # Main search screen
│   ├── ProjectDetailScreen.tsx   # Build guide details
│   ├── CraftingTableScreen.tsx   # Recipe lookup
│   ├── SavedProjectsScreen.tsx   # Saved builds library
│   └── SettingsScreen.tsx        # App settings
├── state/
│   ├── appStore.ts               # App-level state (edition, onboarding)
│   ├── languageStore.ts          # Language preference state
│   └── projectsStore.ts          # Projects state (saved, searches)
├── types/
│   ├── ai.ts                     # AI service types
│   └── minecraft.ts              # Minecraft-specific types
└── utils/
    └── cn.ts                     # TailwindCSS class merger
```

## Key Features Explained

### AI Build Generation
The app uses OpenAI's GPT-4o model to generate detailed, edition-specific build guides. The AI considers:
- Project type (farm, house, redstone, etc.)
- Difficulty level (easy, medium, hard)
- Minecraft edition (Java vs Bedrock differences)
- Practical buildability and accuracy

### State Management
- **App Store**: Manages global app state (Minecraft edition, onboarding status)
- **Language Store**: Manages language preference with device locale detection
- **Projects Store**: Manages project-related data (saved projects, recent searches)
- All stores persist to AsyncStorage for data retention between sessions

### Internationalization (i18n)
The app supports multiple languages with:
- Automatic device language detection on first launch
- Manual language selection in Settings
- Complete translation coverage across all screens
- **AI-generated content in the selected language** - All build guides, crafting recipes, material names, instructions, and tips are generated in your chosen language
- Type-safe translation keys using TypeScript
- Easy to add new languages by creating new translation files

Currently supported languages:
- English (en)
- German (de)

When generating build guides or crafting recipes, the AI will:
- Use Minecraft item names in the selected language (e.g., "Eisenbarren" instead of "Iron Ingot" in German)
- Provide all instructions, descriptions, and tips in the selected language
- Maintain accuracy for the selected Minecraft edition

### Difficulty Levels
- **Easy**: Simple, beginner-friendly builds that are quick to construct
- **Medium**: Balanced designs with moderate complexity
- **Hard**: Advanced builds with high efficiency and complex mechanics

### Edition Differences
The app respects the differences between Java and Bedrock editions:
- Block availability
- Redstone mechanics
- Mob behavior differences
- Crafting recipe variations

## Design Philosophy

The app follows a Minecraft-inspired design with:
- **Green (#7CB342)**: Primary brand color (grass block inspired)
- **Brown (#8B4513)**: Secondary color (wood/dirt inspired)
- **Clean, blocky UI**: Inspired by Minecraft's aesthetic without copyright infringement
- **Intuitive navigation**: Easy to use for non-technical players
- **Clear hierarchy**: Important information is always visible

## Future Enhancements

Potential features for future versions:
- Image attachments for build steps
- Community sharing of builds
- Build progress tracking
- Favorite materials quick reference
- Video tutorial integration
- Multiplayer build coordination
- Custom texture pack support

## Development Notes

### Important Conventions
- Always use double quotes for strings (not single quotes/apostrophes)
- Use Zustand selectors for individual state slices to prevent re-renders
- Use NativeWind className for styling (except for special components)
- All screens handle their own navigation
- Error states are user-friendly and displayed in the UI

### Environment Variables
The app requires an OpenAI API key configured as:
```
EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY
```

## Credits

Built with React Native, Expo, and OpenAI.
This is an unofficial app and is not affiliated with Mojang or Microsoft.

---

**Version**: 1.0.0
**Last Updated**: 2025
