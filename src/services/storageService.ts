import { DB } from './dbAdapter';
import { EncryptionService } from './encryptionService';
import * as Crypto from 'expo-crypto';
import * as Localization from 'expo-localization';


export interface Reminder {
  id: string;
  title: string;
  description?: string;
  scheduledTime: number; // Unix timestamp
  category: 'work' | 'health' | 'personal' | 'finance';
  status: 'scheduled' | 'sent' | 'dismissed' | 'done';
  createdAt: number;
  notificationShown: boolean;
  recurrence?: 'once' | 'daily' | 'weekly' | 'monthly';
}

export interface Preferences {
  phoneNumber: string;
  timezone: string;
  language: string;
  theme: 'light' | 'dark';
  notificationSound: boolean;
  useSystemSound: boolean;
  notificationSoundUri?: string;
  notificationSoundTitle?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Encryption helpers
// ─────────────────────────────────────────────────────────────────────────────

function isEncryptionReady(): boolean {
  try {
    EncryptionService.encrypt('__check__');
    return true;
  } catch {
    return false;
  }
}

function encryptReminder(r: Reminder): Reminder {
  if (!isEncryptionReady()) return r;
  return {
    ...r,
    title: EncryptionService.encrypt(r.title),
    description: r.description ? EncryptionService.encrypt(r.description) : '',
  };
}

function decryptReminder(r: Reminder): Reminder {
  if (!isEncryptionReady()) return r;
  return {
    ...r,
    title: EncryptionService.decrypt(r.title) ?? r.title,
    description: r.description ? (EncryptionService.decrypt(r.description) ?? '') : '',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Storage Service
// ─────────────────────────────────────────────────────────────────────────────

export class StorageService {
  /**
   * Create or update a reminder.
   */
  static async saveReminder(
    reminder: Partial<Reminder> & { title: string; scheduledTime: number }
  ): Promise<string> {
    const id = reminder.id ?? (await Crypto.randomUUID());

    const fullReminder: Reminder = {
      id,
      description: '',
      category: 'personal',
      status: 'scheduled',
      createdAt: Date.now(),
      notificationShown: false,
      ...reminder,
    };

    await DB.save('reminders', encryptReminder(fullReminder));
    return id;
  }

  /**
   * Get all reminders (optionally filtered by status).
   */
  static async getReminders(status?: Reminder['status']): Promise<Reminder[]> {
    let results = await DB.getAll('reminders');
    if (status) {
      results = results.filter((r: Reminder) => r.status === status);
    }
    return results.map(decryptReminder).sort((a: Reminder, b: Reminder) => a.scheduledTime - b.scheduledTime);
  }

  /**
   * Get upcoming reminders within a certain hour range.
   */
  static async getUpcomingReminders(withinHours = 24): Promise<Reminder[]> {
    const now = Date.now();
    const later = now + withinHours * 60 * 60 * 1000;
    const results = await DB.getAll('reminders');
    
    return results
      .filter((r: Reminder) => 
        r.scheduledTime >= now && 
        r.scheduledTime <= later && 
        r.status === 'scheduled'
      )
      .map(decryptReminder);
  }

  /**
   * Update status.
   */
  static async updateReminderStatus(id: string, status: Reminder['status']): Promise<void> {
    await DB.update('reminders', id, { status });
  }

  /**
   * Delete ID.
   */
  static async deleteReminder(id: string): Promise<void> {
    await DB.delete('reminders', id);
  }

  /**
   * Clear all.
   */
  static async deleteAllReminders(): Promise<void> {
    await DB.clear('reminders');
  }

  // ── Preferences ────────────────────────────────────────────────────────────

  static async savePreferences(prefs: any): Promise<void> {
    const data = JSON.stringify(prefs);
    await DB.save('preferences', { id: prefs.phoneNumber, phoneNumber: prefs.phoneNumber, data });
  }

  static async getPreferences(phoneNumber: string): Promise<any | undefined> {
    const result = await DB.getOne('preferences', phoneNumber);
    if (!result) return undefined;
    return typeof result.data === 'string' ? JSON.parse(result.data) : result;
  }

  /**
   * Auto-detect system timezone using hardware localization strings.
   * Based on USER request for "auto detect ho jaye jis country ka hai".
   */
  static getCurrentTimezone(): string {
    try {
      return Localization.getCalendars()[0]?.timeZone || 
             Intl.DateTimeFormat().resolvedOptions().timeZone || 
             'UTC';
    } catch (e) {
      return 'UTC';
    }
  }

  static defaultPreferences(phoneNumber: string): Preferences {
    return {
      phoneNumber,
      timezone: this.getCurrentTimezone(),
      language: Localization.getLocales()[0]?.languageCode || 'en-US',
      theme: 'light',
      notificationSound: true,
      useSystemSound: false,
      notificationSoundUri: 'default',
      notificationSoundTitle: 'Default System Tone',
    };
  }
}
