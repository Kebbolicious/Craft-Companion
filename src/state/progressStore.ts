import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BuildProgress } from "../types/minecraft";

interface ProgressState {
  buildProgress: BuildProgress[];
  getProgress: (projectId: string) => BuildProgress | undefined;
  toggleStep: (projectId: string, stepId: string) => void;
  toggleMaterial: (projectId: string, materialId: string) => void;
  initializeProgress: (projectId: string) => void;
  deleteProgress: (projectId: string) => void;
  getProgressPercentage: (projectId: string) => number;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      buildProgress: [],
      getProgress: (projectId) => {
        const state = get();
        return state.buildProgress.find((p) => p.projectId === projectId);
      },
      toggleStep: (projectId, stepId) =>
        set((state) => {
          const existingProgress = state.buildProgress.find(
            (p) => p.projectId === projectId
          );
          if (!existingProgress) {
            return {
              buildProgress: [
                ...state.buildProgress,
                {
                  projectId,
                  completedSteps: [stepId],
                  checkedMaterials: [],
                  startedAt: Date.now(),
                  lastUpdated: Date.now(),
                },
              ],
            };
          }
          const isCompleted = existingProgress.completedSteps.includes(stepId);
          return {
            buildProgress: state.buildProgress.map((p) =>
              p.projectId === projectId
                ? {
                    ...p,
                    completedSteps: isCompleted
                      ? p.completedSteps.filter((s) => s !== stepId)
                      : [...p.completedSteps, stepId],
                    lastUpdated: Date.now(),
                  }
                : p
            ),
          };
        }),
      toggleMaterial: (projectId, materialId) =>
        set((state) => {
          const existingProgress = state.buildProgress.find(
            (p) => p.projectId === projectId
          );
          if (!existingProgress) {
            return {
              buildProgress: [
                ...state.buildProgress,
                {
                  projectId,
                  completedSteps: [],
                  checkedMaterials: [materialId],
                  startedAt: Date.now(),
                  lastUpdated: Date.now(),
                },
              ],
            };
          }
          const isChecked =
            existingProgress.checkedMaterials.includes(materialId);
          return {
            buildProgress: state.buildProgress.map((p) =>
              p.projectId === projectId
                ? {
                    ...p,
                    checkedMaterials: isChecked
                      ? p.checkedMaterials.filter((m) => m !== materialId)
                      : [...p.checkedMaterials, materialId],
                    lastUpdated: Date.now(),
                  }
                : p
            ),
          };
        }),
      initializeProgress: (projectId) =>
        set((state) => {
          const exists = state.buildProgress.some(
            (p) => p.projectId === projectId
          );
          if (exists) return state;
          return {
            buildProgress: [
              ...state.buildProgress,
              {
                projectId,
                completedSteps: [],
                checkedMaterials: [],
                startedAt: Date.now(),
                lastUpdated: Date.now(),
              },
            ],
          };
        }),
      deleteProgress: (projectId) =>
        set((state) => ({
          buildProgress: state.buildProgress.filter(
            (p) => p.projectId !== projectId
          ),
        })),
      getProgressPercentage: (projectId) => {
        const state = get();
        const progress = state.getProgress(projectId);
        if (!progress) return 0;
        const totalItems =
          progress.completedSteps.length + progress.checkedMaterials.length;
        if (totalItems === 0) return 0;
        return totalItems;
      },
    }),
    {
      name: "craft-companion-progress-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
