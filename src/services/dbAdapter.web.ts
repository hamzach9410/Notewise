import Dexie from 'dexie';

export interface IDBAdapter {
  save(table: string, data: any): Promise<void>;
  getAll(table: string): Promise<any[]>;
  getOne(table: string, id: string): Promise<any>;
  delete(table: string, id: string): Promise<void>;
  update(table: string, id: string, changes: any): Promise<void>;
  clear(table: string): Promise<void>;
}

/** 
 * Web Adapter using Dexie (IndexedDB)
 */
class WebAdapter implements IDBAdapter {
  private db: Dexie;

  constructor() {
    this.db = new Dexie('NoteWiseDB');
    this.db.version(1).stores({
      reminders: 'id, [status+scheduledTime], scheduledTime, status',
      preferences: 'phoneNumber',
      jobs: 'id, runAt, status'
    });
  }

  async save(table: string, data: any): Promise<void> {
    await (this.db as any)[table].put(data);
  }

  async getAll(table: string): Promise<any[]> {
    return await (this.db as any)[table].toArray();
  }

  async getOne(table: string, id: string): Promise<any> {
    return await (this.db as any)[table].get(id);
  }

  async delete(table: string, id: string): Promise<void> {
    await (this.db as any)[table].delete(id);
  }

  async update(table: string, id: string, changes: any): Promise<void> {
    await (this.db as any)[table].update(id, changes);
  }

  async clear(table: string): Promise<void> {
    await (this.db as any)[table].clear();
  }
}

export const DB = new WebAdapter();
