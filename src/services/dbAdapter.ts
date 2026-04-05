// src/services/dbAdapter.ts

import * as SQLite from 'expo-sqlite';

export interface IDBAdapter {
  save(table: string, data: any): Promise<void>;
  getAll(table: string): Promise<any[]>;
  getOne(table: string, id: string): Promise<any>;
  delete(table: string, id: string): Promise<void>;
  update(table: string, id: string, changes: any): Promise<void>;
  clear(table: string): Promise<void>;
}

/**
 * Native Adapter using expo-sqlite
 */
class NativeAdapter implements IDBAdapter {
  private db: any;

  constructor() {
    this.db = SQLite.openDatabaseSync('notewise.db');
    this.init();
  }

  private init() {
    try {
      // 1. Core Schema Setup: Non-destructive
      this.db.execSync(`
        CREATE TABLE IF NOT EXISTS reminders (
          id TEXT PRIMARY KEY,
          title TEXT,
          description TEXT,
          scheduledTime INTEGER,
          category TEXT,
          status TEXT,
          createdAt INTEGER,
          notificationShown INTEGER,
          recurrence TEXT
        );
        CREATE TABLE IF NOT EXISTS preferences (
          id TEXT PRIMARY KEY,
          phoneNumber TEXT,
          data TEXT
        );
      `);
      
      // 2. Migration Check: Add 'id' column if missing for legacy 'preferences' table
      // (Principe 11: Schema management)
      try {
        const info = this.db.getAllSync("PRAGMA table_info(preferences)");
        const hasId = info.some((col: any) => col.name === 'id');
        if (!hasId) {
          // 1. Rename existing table to avoid data loss
          this.db.execSync('ALTER TABLE preferences RENAME TO preferences_old;');
          
          // 2. Create the new standardized table
          this.db.execSync(`
            CREATE TABLE preferences (
              id TEXT PRIMARY KEY,
              phoneNumber TEXT,
              data TEXT
            );
          `);
          
          // 3. Migrate data, using phoneNumber as the initial ID
          this.db.execSync(`
            INSERT INTO preferences (id, phoneNumber, data)
            SELECT phoneNumber, phoneNumber, data FROM preferences_old;
          `);
          
          // 4. Safe to drop old table now
          this.db.execSync('DROP TABLE preferences_old;');
        }
      } catch (e) {
        console.error('Migration check failed:', e);
      }
    } catch (e) {
      console.error('Database initialization failed critical path:', e);
    }
  }

  async save(table: string, data: any): Promise<void> {
    const keys = Object.keys(data).join(',');
    const placeholders = Object.keys(data).map(() => '?').join(',');
    const values = Object.values(data);
    await this.db.runAsync(
      `INSERT OR REPLACE INTO ${table} (${keys}) VALUES (${placeholders})`,
      values
    );
  }

  async getAll(table: string): Promise<any[]> {
    return await this.db.getAllAsync(`SELECT * FROM ${table}`);
  }

  async getOne(table: string, id: string): Promise<any> {
    return await this.db.getFirstAsync(`SELECT * FROM ${table} WHERE id = ?`, [id]);
  }

  async delete(table: string, id: string): Promise<void> {
    await this.db.runAsync(`DELETE FROM ${table} WHERE id = ?`, [id]);
  }

  async update(table: string, id: string, changes: any): Promise<void> {
    const sets = Object.keys(changes).map(k => `${k} = ?`).join(',');
    const values = [...Object.values(changes), id];
    await this.db.runAsync(`UPDATE ${table} SET ${sets} WHERE id = ?`, values);
  }

  async clear(table: string): Promise<void> {
    await this.db.runAsync(`DELETE FROM ${table}`);
  }
}

export const DB = new NativeAdapter();
