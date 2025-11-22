# Craft Companion

Your ultimate building guide for every Minecraft adventure!

## Overview

Craft Companion is a comprehensive mobile app built with React Native and Expo that helps Minecraft players build amazing projects. Whether you're building farms, houses, redstone contraptions, enchanting gear, or exploring biomes, Craft Companion uses AI to provide detailed guides tailored to your skill level and Minecraft edition.

## Features

### 🌍 Multilingual Support
- Available in English and German
- Automatically detects device language
- Manual language switching in Settings
- All content fully localized
- AI-generated content in the selected language

### 🎮 Edition-Specific Content
- Choose between Java Edition or Bedrock Edition
- All build guides and recipes are tailored to your selected edition
- Switch editions anytime in Settings

### 🏗️ AI-Powered Build Guides
- Search for any project (e.g., "iron farm", "modern house", "redstone door")
- Select difficulty level: Easy, Medium, or Hard
- Get detailed step-by-step instructions
- View complete materials list with quantities and **AI-generated Minecraft item icons**
- See helpful tips for each build step
- **Build Progress Tracker**: Check off materials and steps as you complete them
- **Interactive material recipes**: Tap on any material to see how to craft it
- **Deep recipe exploration**: Navigate through nested crafting recipes infinitely
- **Tap to view full-screen**: Tap on any project preview image to view it in full-screen mode

### 📚 Crafting Table
- Look up crafting recipes for any Minecraft item
- Visual crafting grid showing item placement with **AI-generated Minecraft item images**
- Complete materials list with authentic pixelated item icons
- **AI-first approach**: All item images are generated using OpenAI's image generation API to replicate official Minecraft textures
- **Gradual pre-caching**: Automatically caches 5 common items per app launch to build up cache over time without hitting rate limits
- **Enhanced accuracy**: German item names automatically translated to English for better AI generation
- **Respects API limits**: 6-second delays between generations to ensure all images generate successfully
- **Smart queue system**: Images generate one at a time - ALL images will eventually be generated
- **Intelligent caching**: Generated images are cached for 7 days for instant loading on future views
- **Auto-retry on rate limit**: If rate limited, automatically waits 60 seconds and retries
- **Patient loading**: Shows loading indicator while in queue, then displays AI-generated image
- **Rare items generated on-demand**: Uncommon/modded items generate live when first encountered
- Edition-specific recipes
- **Nested recipe exploration**: Tap on any material to view its crafting recipe
- **Smart fuzzy search**: Get suggestions for similar items when search doesn match exactly
- **Infinite recipe depth**: Explore nested recipes as deep as needed
- **Tap to view full-screen**: Tap on any project image to view it in full-screen mode

### 🧪 Brewing Stand
- Look up brewing recipes for any Minecraft potion
- Visual brewing stand showing ingredient and base potion
- Complete materials list
- Edition-specific brewing recipes
- **Nested ingredient recipes**: Tap on ingredients to see how to craft or obtain them
- **Smart fuzzy search**: Get suggestions for similar potions
- **Potion effects**: See detailed effects and durations
- **Brewing time**: Know exactly how long each potion takes
- **Where to find**: Get location info for hard-to-find ingredients

### ✨ Enchantment Table
- Search for any item to see available enchantments
- View all possible enchantments with max levels
- See enchantment effects and descriptions
- Treasure enchantment indicators
- Conflicting enchantment warnings
- Materials needed (lapis, bookshelves, etc.)
- Minimum bookshelves required for enchanting

### 🔨 Smithing Table
- Look up netherite upgrades and armor trims
- Visual smithing table interface showing template, base, and addition
- Complete materials list for upgrades
- Edition-specific smithing recipes

### 🧮 Material Calculator
- Add multiple materials with quantities
- Calculate total materials needed for large builds
- Adjust quantities with +/- buttons
- Perfect for planning multi-build projects
- Clear and intuitive interface

### 🌲 Biome Finder
- Search for any biome in Minecraft
- Detailed biome descriptions
- Unique resources found in each biome
- Structures that spawn in the biome
- Mobs that spawn in the biome
- **How to Find**: Detailed guide on locating the biome

### 📖 Quick Reference
- Swipeable reference cards for potions, enchantments, and blocks
- Quick access to common information
- Visual cards with icons and effects
- Perfect for quick lookups during gameplay

### ⏱️ Build Timers & Reminders
- Set timers for farms, crops, or any time-based activities
- Track multiple timers simultaneously
- Get notified when timers expire
- Add descriptions to remember what each timer is for
- Mark timers as complete or delete them

### 👥 Community Hub
- **Share Build Plans**: Post your building plans with materials list and detailed instructions
- **Share Ideas**: Share creative ideas, tips, and suggestions with the community
- **Like & Comment**: Engage with posts from other builders through likes and comments
- **Unique Username System**:
  - Create a username during onboarding (required for community features)
  - Username availability check ensures no duplicates
  - Change your username once for free in Settings
  - Additional changes will cost €0.99 (coming with future payment system)
- **Post Types**:
  - **Build Plans**: Detailed guides with optional materials list
  - **Ideas/Tips**: General suggestions and creative concepts
- **Community Features**:
  - View all posts separated by Plans and Ideas tabs
  - See post author, creation date, likes, and comments
  - Add comments to any post
  - Delete your own posts and comments
  - Like posts to show appreciation
  - Real-time updates with pull-to-refresh
- **User Privacy**: All community data is stored locally on device

### 👥 Community Tips (Project-Based)
- Share your tips and experiences on specific build projects
- Add personal notes to saved projects
- View tips from other users
- Delete your own tips
- Community-driven knowledge sharing on individual projects

### 🌙 Dark Mode
- Toggle between light and dark themes
- Easy on the eyes for nighttime building
- Accessible from Settings

### ⭐ Favorites System
- Star your favorite recipes and items
- Quick access to frequently used content
- View favorite count in Settings

### 💾 Save & Share
- Save your favorite projects for quick access
- Share build guides with friends
- View all saved projects in one place
- Build progress is saved automatically

### ⚙️ Settings
- Switch between English and German languages
- Switch between Java and Bedrock editions
- View app statistics (saved projects, searches, favorites)
- Clear recent search history
- View your username and profile
- Toggle dark mode
- Learn about the app

## Tech Stack

- **Framework**: React Native 0.76.7 with Expo SDK 53
- **Navigation**: React Navigation (Native Stack)
- **State Management**: Zustand with AsyncStorage persistence
- **Internationalization**: Custom i18n implementation with device locale detection
- **Styling**: NativeWind (TailwindCSS for React Native)
- **AI Integration**: OpenAI GPT-4o for generating guides and recipes (with fallback templates for offline/production use)
- **Icons**: @expo/vector-icons (Ionicons)

## Production Compatibility

This app is designed to work in multiple modes:

### Development Mode
- Uses OpenAI API directly when `EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY` is available
- Fast iteration and testing

### Production Mode (Recommended)
- Uses Vercel serverless backend for AI generation
- Set `EXPO_PUBLIC_BACKEND_URL` to your Vercel deployment
- Secure: API keys stay on the server
- Scalable: Handles unlimited users
- See **DEPLOYMENT.md** for setup instructions

### Offline/Fallback Mode
- Automatically uses built-in templates when no API is available
- Basic functionality without backend
- Useful for offline testing

**For TestFlight/App Store**: You MUST deploy the backend to Vercel (free tier available). See DEPLOYMENT.md for step-by-step instructions.

## Project Structure

```
src/
├── api/
│   ├── chat-service.ts          # OpenAI/Grok API integration
│   ├── minecraft-service.ts      # Minecraft-specific AI functions
│   ├── openai.ts                 # OpenAI client
│   └── grok.ts                   # Grok client
├── components/
│   └── MinecraftItemImage.tsx    # Smart Minecraft item image with AI fallback
├── hooks/
│   └── useTranslation.ts         # i18n translation hook
├── i18n/
│   ├── index.ts                  # i18n configuration
│   ├── en.ts                     # English translations
│   └── de.ts                     # German translations
├── navigation/
│   └── RootNavigator.tsx         # Main navigation stack
├── screens/
│   ├── OnboardingScreen.tsx      # Edition selection + username setup
│   ├── HomeScreen.tsx            # Main search screen with quick access
│   ├── ProjectDetailScreen.tsx   # Build guide with progress tracking
│   ├── CraftingTableScreen.tsx   # Recipe lookup
│   ├── BrewingStandScreen.tsx    # Potion brewing recipes
│   ├── EnchantmentTableScreen.tsx # Enchantment information
│   ├── SmithingTableScreen.tsx   # Netherite upgrades and trims
│   ├── MaterialCalculatorScreen.tsx # Material quantity calculator
│   ├── BiomeFinderScreen.tsx     # Biome information and guides
│   ├── QuickReferenceScreen.tsx  # Quick reference cards
│   ├── TimersScreen.tsx          # Build timers and reminders
│   ├── CommunityScreen.tsx       # Community hub (plans and ideas)
│   ├── CreatePostScreen.tsx      # Create new community post
│   ├── PostDetailScreen.tsx      # View post details with comments
│   ├── SavedProjectsScreen.tsx   # Saved builds library
│   └── SettingsScreen.tsx        # App settings + username management
├── state/
│   ├── appStore.ts               # App-level state (edition, onboarding)
│   ├── languageStore.ts          # Language preference state
│   ├── projectsStore.ts          # Projects state (saved, searches)
│   ├── userStore.ts              # User preferences (username, dark mode, favorites, username changes)
│   ├── communityStore.ts         # Community posts and tips storage
│   ├── progressStore.ts          # Build progress tracking
│   └── timerStore.ts             # Timer management
├── types/
│   ├── ai.ts                     # AI service types
│   └── minecraft.ts              # Minecraft-specific types
└── utils/
    ├── cn.ts                     # TailwindCSS class merger
    ├── minecraft-images.ts       # Minecraft item image fetching utility
    └── minecraft-image-cache.ts  # AI-powered image generation & caching
```

## Key Features Explained

### AI Build Generation
The app uses OpenAI's GPT-4o model to generate detailed, edition-specific build guides. The AI considers:
- Project type (farm, house, redstone, etc.)
- Difficulty level (easy, medium, hard)
- Minecraft edition (Java vs Bedrock differences)
- Practical buildability and accuracy

### Build Progress Tracking
- Check off materials as you gather them (with strikethrough)
- Mark build steps as completed (with visual feedback)
- Progress is saved automatically per project
- Visual indicators for completed items

### Community Hub System
- Create unique username during onboarding (checked for availability)
- Share building plans with materials and detailed steps
- Share creative ideas and tips with the community
- Like and comment on posts from other builders
- Delete your own posts and comments
- All data stored locally per device for privacy
- Username can be changed once for free (additional changes €0.99 when payment system is added)

### Community Tips System (Project-Based)
- Create a unique username (checked for duplicates)
- Share tips on any saved project
- View tips from other users
- Delete your own tips
- Stored locally per device (privacy-focused)

### State Management
- **App Store**: Manages global app state (Minecraft edition, onboarding status)
- **Language Store**: Manages language preference with device locale detection
- **Projects Store**: Manages project-related data (saved projects, recent searches)
- **User Store**: Manages user data (username, username changes counter, favorites, dark mode)
- **Community Store**: Manages community posts (plans, ideas, comments, likes) and project tips
- **Progress Store**: Tracks build progress for each project
- **Timer Store**: Manages active and completed timers
- All stores persist to AsyncStorage for data retention between sessions

### Internationalization (i18n)
The app supports multiple languages with:
- Automatic device language detection on first launch
- Manual language selection in Settings
- Complete translation coverage across all screens
- **AI-generated content in the selected language** - All guides, recipes, materials, and instructions are generated in your chosen language
- Type-safe translation keys using TypeScript

Currently supported languages:
- English (en)
- German (de)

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
- Enchantment availability

## Design Philosophy

The app follows a Minecraft-inspired design with:
- **Green (#7CB342)**: Primary brand color (grass block inspired)
- **Brown (#8B4513)**: Secondary color (wood/dirt inspired)
- **Clean, blocky UI**: Inspired by Minecraft's aesthetic
- **Intuitive navigation**: Easy to use for non-technical players
- **Clear hierarchy**: Important information is always visible
- **Dark Mode**: Optional dark theme for nighttime use

## Development Notes

### Important Conventions
- Always use double quotes for strings (not single quotes/apostrophes)
- Use Zustand selectors for individual state slices to prevent re-renders
- Use NativeWind className for styling (except for special components)
- All screens handle their own navigation
- Error states are user-friendly and displayed in the UI

### Environment Variables

#### For Production (Recommended):
```bash
EXPO_PUBLIC_BACKEND_URL=https://your-vercel-app.vercel.app
```
Set this to your Vercel deployment URL. See **DEPLOYMENT.md** for setup.

#### For Development (Optional):
```bash
EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY=sk-...
```
For direct OpenAI API access during development.

**Note**: For production apps (TestFlight/App Store), you should use the backend approach for security and scalability.

## Credits

Built with React Native, Expo, and OpenAI.
This is an unofficial app and is not affiliated with Mojang or Microsoft.

---

**Version**: 2.0.0
**Last Updated**: 2025
