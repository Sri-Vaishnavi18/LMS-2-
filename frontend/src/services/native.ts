import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

/**
 * Native Haptic Feedback service for blue-collar mobile tactile experience
 * Falls back safely to navigator.vibrate when running on web browsers
 */
export async function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light'): Promise<void> {
  try {
    switch (type) {
      case 'light':
        await Haptics.impact({ style: ImpactStyle.Light });
        break;
      case 'medium':
        await Haptics.impact({ style: ImpactStyle.Medium });
        break;
      case 'heavy':
        await Haptics.impact({ style: ImpactStyle.Heavy });
        break;
      case 'success':
        await Haptics.notification({ type: NotificationType.Success });
        break;
      case 'error':
        await Haptics.notification({ type: NotificationType.Error });
        break;
    }
  } catch {
    // Fallback to web vibration API if available
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        if (type === 'success') {
          navigator.vibrate([40, 60, 40]);
        } else if (type === 'error') {
          navigator.vibrate([100, 50, 100]);
        } else {
          navigator.vibrate(35);
        }
      }
    } catch {
      // Ignored if vibration is unsupported or disabled by OS
    }
  }
}
