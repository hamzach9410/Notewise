import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications look when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  /**
   * Request permissions to show local notifications.
   * Call this during app startup or right before attempting to schedule the first reminder.
   * @param soundUri Optional URI for the notification channel sound (Android only).
   */
  static async requestPermissions(soundUri?: string): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push token for push notification!');
      return false;
    }

    if (Platform.OS === 'android') {
      // On Android 8.0+, sound is set at the channel level.
      // If soundUri is provided and NOT 'default', we pass it to the channel.
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: soundUri && soundUri !== 'default' ? soundUri : undefined,
      });
    }

    return true;
  }

  /**
   * Alias for requestPermissions to match usage in components.
   */
  static async setup(soundUri?: string) {
    return this.requestPermissions(soundUri);
  }

  /**
   * Schedule a future notification.
   */
  static async schedule(id: string, title: string, body: string, time: number | Date) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title,
        body,
        data: { id },
        sound: true, // This enables sound playback; Android will use the channel sound.
      },
      trigger: new Date(time) as any,
    });
  }

  /**
   * Fire an immediate notification.
   */
  static async fireImmediateNotification(title: string, body: string, data?: Record<string, any>) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null, // Fire immediately
    });
  }
}