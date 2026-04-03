const isDev = process.env.NODE_ENV === 'development';

export const logger = {
  info: (msg: string, data?: any) => {
    if (isDev) console.log(`[AIReminder INFO] ${msg}`, data || '');
  },
  warn: (msg: string, data?: any) => {
    if (isDev) console.warn(`[AIReminder WARN] ${msg}`, data || '');
  },
  error: (msg: string, error?: any) => {
    if (isDev) console.error(`[AIReminder ERROR] ${msg}`, error || '');
  },
  ai: (msg: string, timeTakenMs?: number) => {
    if (isDev) {
      const timeStr = timeTakenMs ? ` (${timeTakenMs}ms)` : '';
      console.log(`%c[AIReminder AI] ${msg}${timeStr}`, 'color: #8B5CF6; font-weight: bold;');
    }
  }
};
