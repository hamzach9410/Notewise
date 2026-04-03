import { Platform } from 'react-native';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import { QueueService } from './queueService';

export const BACKGROUND_REMINDER_TASK = 'BACKGROUND_REMINDER_TASK';

// 1. Define the task
// This must be called at the global scope (e.g., in App.tsx or index.js)
if (Platform.OS !== 'web') {
  TaskManager.defineTask(BACKGROUND_REMINDER_TASK, async () => {
    try {
      console.log(`[BackgroundTaskManager] Running headless queue processing...`);
      await QueueService.processQueue();
      // Return successful result for the OS
      return BackgroundFetch.BackgroundFetchResult.NewData;
    } catch (error) {
      console.error(`[BackgroundTaskManager] Task failed:`, error);
      return BackgroundFetch.BackgroundFetchResult.Failed;
    }
  });
}

export class BackgroundTaskManager {
  /**
   * Registers the background fetch task with the OS explicitly.
   * This should be called during app initialization (e.g., inside App.tsx useEffect).
   */
  static async register() {
    if (Platform.OS === 'web') return; // Background tasks not supported on web
    try {
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_REMINDER_TASK);
      if (!isRegistered) {
        await BackgroundFetch.registerTaskAsync(BACKGROUND_REMINDER_TASK, {
          minimumInterval: 15 * 60, // 15 minutes (this is a soft limit, actual value depends on OS battery policies)
          stopOnTerminate: false,    // Keep executing when app is killed (Android only)
          startOnBoot: true,         // Ensure it restarts after device reboot (Android only)
        });
        console.log(`[BackgroundTaskManager] Successfully registered fetch task.`);
      } else {
        console.log(`[BackgroundTaskManager] Fetch task already registered.`);
      }
    } catch (err) {
      console.error(`[BackgroundTaskManager] Failed to register:`, err);
    }
  }

  /**
   * Unregisters the background task (e.g., user logs out or disables feature).
   */
  static async unregister() {
    if (Platform.OS === 'web') return; // Background tasks not supported on web
    try {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_REMINDER_TASK);
      console.log(`[BackgroundTaskManager] Successfully unregistered fetch task.`);
    } catch (err) {
      console.error(`[BackgroundTaskManager] Failed to unregister:`, err);
    }
  }
}
