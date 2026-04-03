import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

/**
 * CalendarService manages integration with the device's native calendar.
 * This provides a 100% free, serverless way to sync reminders with Google/iCloud calendars.
 */
export class CalendarService {
  private static CALENDAR_NAME = 'AIReminder';

  /**
   * Request permissions to access the calendar.
   */
  static async requestPermissions(): Promise<boolean> {
    const { status } = await Calendar.requestCalendarPermissionsAsync();
    const { status: remindStatus } = await Calendar.requestRemindersPermissionsAsync();
    return status === 'granted' && (Platform.OS === 'ios' ? remindStatus === 'granted' : true);
  }

  /**
   * Find or create a dedicated calendar for AIReminder.
   */
  static async getOrCreateCalendar(): Promise<string | null> {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const existing = calendars.find(c => c.title === this.CALENDAR_NAME);
    
    if (existing) return existing.id;

    if (Platform.OS === 'ios') {
      // On iOS, we need to find a source to attach the calendar to
      const sources = await Calendar.getSourcesAsync();
      const defaultSource = sources.find(s => s.type === Calendar.SourceType.LOCAL) || sources[0];
      
      return await Calendar.createCalendarAsync({
        title: this.CALENDAR_NAME,
        color: '#6366f1',
        entityType: Calendar.EntityTypes.EVENT,
        sourceId: defaultSource.id,
        source: defaultSource,
        name: this.CALENDAR_NAME,
        ownerAccount: 'personal',
        accessLevel: Calendar.CalendarAccessLevel.OWNER,
      });
    } else {
      // Android implementation
      return await Calendar.createCalendarAsync({
        title: this.CALENDAR_NAME,
        color: '#6366f1',
        entityType: Calendar.EntityTypes.EVENT,
        name: this.CALENDAR_NAME,
        ownerAccount: 'personal',
        accessLevel: Calendar.CalendarAccessLevel.OWNER,
        source: {
          isLocalAccount: true,
          name: 'AIReminder',
          type: Calendar.SourceType.LOCAL
        },
      });
    }
  }

  /**
   * Sync a reminder to the native calendar.
   */
  static async syncReminder(title: string, scheduledTime: number, notes?: string): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const calendarId = await this.getOrCreateCalendar();
      if (!calendarId) return null;

      const startDate = new Date(scheduledTime);
      const endDate = new Date(scheduledTime + 30 * 60 * 1000); // Default 30 min duration

      return await Calendar.createEventAsync(calendarId, {
        title,
        startDate,
        endDate,
        notes: notes || 'Synced from AIReminder',
        location: 'AIReminder',
        alarms: [{ relativeOffset: 0 }, { relativeOffset: -10 }], // Alert at time and 10 mins before
      });
    } catch (error) {
      console.error('Calendar sync error:', error);
      return null;
    }
  }

  /**
   * Remove an event from the calendar.
   */
  static async removeEvent(eventId: string): Promise<void> {
    try {
      await Calendar.deleteEventAsync(eventId);
    } catch (error) {
      console.error('Failed to delete calendar event:', error);
    }
  }
}
