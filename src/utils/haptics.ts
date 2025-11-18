import * as Haptics from "expo-haptics";

export const triggerSuccessHaptic = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    // Haptics might not be available on all devices
    console.log("Haptics not available");
  }
};

export const triggerErrorHaptic = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    console.log("Haptics not available");
  }
};

export const triggerSelectionHaptic = async () => {
  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.log("Haptics not available");
  }
};

export const triggerImpactHaptic = async (style: "light" | "medium" | "heavy" = "medium") => {
  try {
    const impactStyle =
      style === "light" ? Haptics.ImpactFeedbackStyle.Light :
      style === "heavy" ? Haptics.ImpactFeedbackStyle.Heavy :
      Haptics.ImpactFeedbackStyle.Medium;

    await Haptics.impactAsync(impactStyle);
  } catch (error) {
    console.log("Haptics not available");
  }
};
