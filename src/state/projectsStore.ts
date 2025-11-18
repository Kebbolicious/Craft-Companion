import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Project } from "../types/minecraft";

interface ProjectsState {
  savedProjects: Project[];
  recentSearches: string[];
  addSavedProject: (project: Project) => void;
  removeSavedProject: (projectId: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set) => ({
      savedProjects: [],
      recentSearches: [],
      addSavedProject: (project) =>
        set((state) => ({
          savedProjects: [...state.savedProjects.filter((p) => p.id !== project.id), { ...project, isSaved: true }],
        })),
      removeSavedProject: (projectId) =>
        set((state) => ({
          savedProjects: state.savedProjects.filter((p) => p.id !== projectId),
        })),
      addRecentSearch: (query) =>
        set((state) => ({
          recentSearches: [query, ...state.recentSearches.filter((s) => s !== query)].slice(0, 10),
        })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: "craft-companion-projects-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
