import * as Haptics from 'expo-haptics';

export function tapFeedback() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export function selectFeedback() {
  Haptics.selectionAsync();
}

export function successFeedback() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

export function warningFeedback() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}
