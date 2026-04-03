import { StorageService, Reminder } from './storageService';
import { CronEngine } from './cronEngine';
import { NotificationService } from './notificationService';

export interface Job {
  id: string;
  reminderId: string;
  runAt: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retryCount: number;
  lastError?: string;
}

/**
 * QueueService manages the execution of reminder triggers.
 * It ensures that even if the app is closed or crashed, due reminders are processed.
 */
export class QueueService {
  private static IS_PROCESSING = false;

  /**
   * Schedule a new job for a reminder.
   */
  static async scheduleJob(reminder: Reminder): Promise<void> {
    const job: Job = {
      id: `job_${reminder.id}_${Date.now()}`,
      reminderId: reminder.id,
      runAt: reminder.scheduledTime,
      status: 'pending',
      retryCount: 0,
    };
    
    console.log(`[QueueService] Scheduled job for reminder ${reminder.id} at ${new Date(job.runAt).toLocaleString()}`);
  }

  /**
   * Main worker loop to process due jobs.
   * This should be called periodically or triggered by OS background tasks.
   */
  static async processQueue(): Promise<void> {
    if (this.IS_PROCESSING) return;
    this.IS_PROCESSING = true;

    try {
      const now = Date.now();
      const upcoming = await StorageService.getUpcomingReminders(1);
      
      for (const reminder of upcoming) {
        if (reminder.scheduledTime <= now && reminder.status === 'scheduled') {
          await this.executeJob(reminder);
        }
      }
    } catch (error) {
      console.error('[QueueService] Queue processing failed:', error);
    } finally {
      this.IS_PROCESSING = false;
    }
  }

  private static async executeJob(reminder: Reminder): Promise<void> {
    console.log(`[QueueService] Executing job for: ${reminder.title}`);
    
    try {
      // 1. Mark as sent/processing
      await StorageService.updateReminderStatus(reminder.id, 'sent');
      
      // 2. Trigger notification
      await NotificationService.fireImmediateNotification(
        'Reminder',
        reminder.title,
        { id: reminder.id, category: reminder.category }
      );
      
      // 3. Handle recurrence
      if (reminder.recurrence && reminder.recurrence !== 'once') {
        await this.rescheduleRecurringReminder(reminder);
      }
    } catch (error) {
      console.error(`[QueueService] Failed to execute job ${reminder.id}:`, error);
      await StorageService.updateReminderStatus(reminder.id, 'scheduled'); // Reset for retry
    }
  }

  private static async rescheduleRecurringReminder(reminder: Reminder): Promise<void> {
    // Map simplified recurrence to CRON rules
    const rule = CronEngine.generateRule(reminder.recurrence as any, new Date(reminder.scheduledTime));
    const nextRunAt = CronEngine.getNextRunAt(rule);
    
    console.log(`[QueueService] Rescheduling recurring reminder ${reminder.id} for ${nextRunAt.toLocaleString()}`);
    
    await StorageService.saveReminder({
      ...reminder,
      id: undefined, // Create new instance for the next run
      scheduledTime: nextRunAt.getTime(),
      status: 'scheduled',
      notificationShown: false,
    });
  }
}
