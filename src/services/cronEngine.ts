/**
 * CronEngine handles the logic for recurring reminders using a simplified CRON-like format.
 * Format: "minute hour day month dayOfWeek" (e.g., "0 9 * * 1" for 9:00 AM every Monday)
 */
export class CronEngine {
  /**
   * Calculates the next execution timestamp based on a rule and current (or specific) time.
   * @param rule CRON rule string
   * @param fromDate Starting date for calculation (defaults to now)
   * @returns Next Date or null if rule is invalid
   */
  static getNextRunAt(rule: string, fromDate: Date = new Date()): Date {
    const parts = rule.split(' ');
    if (parts.length !== 5) return new Date(fromDate.getTime() + 24 * 60 * 60 * 1000); // Fallback to +24h

    const [min, hour, day, month, dayOfWeek] = parts;
    const next = new Date(fromDate.getTime());
    next.setSeconds(0);
    next.setMilliseconds(0);

    // Keep advancing time by 1 minute until all criteria match
    // Simple but robust approach for client-side usage (max 1 year search)
    const limit = new Date(next.getTime());
    limit.setFullYear(limit.getFullYear() + 1);

    while (next <= limit) {
      next.setMinutes(next.getMinutes() + 1);

      if (!this.match(next.getMinutes(), min)) continue;
      if (!this.match(next.getHours(), hour)) continue;
      if (!this.match(next.getDate(), day)) continue;
      if (!this.match(next.getMonth() + 1, month)) continue;
      if (!this.match(next.getDay(), dayOfWeek)) continue;

      return next;
    }

    return new Date(fromDate.getTime() + 24 * 60 * 60 * 1000); // Fallback
  }

  private static match(value: number, pattern: string): boolean {
    if (pattern === '*') return true;
    
    // Support lists: "1,3,5"
    if (pattern.includes(',')) {
      return pattern.split(',').map(Number).includes(value);
    }
    
    // Support ranges: "1-5"
    if (pattern.includes('-')) {
      const [start, end] = pattern.split('-').map(Number);
      return value >= start && value <= end;
    }

    // Support intervals: "*/5"
    if (pattern.startsWith('*/')) {
      const interval = parseInt(pattern.replace('*/', ''), 10);
      return value % interval === 0;
    }

    return parseInt(pattern, 10) === value;
  }

  /**
   * Helper to generate a rule from user-friendly parameters.
   */
  static generateRule(type: 'daily' | 'weekly' | 'monthly', time: Date, options?: any): string {
    const min = time.getMinutes();
    const hr = time.getHours();
    
    switch (type) {
      case 'daily':
        return `${min} ${hr} * * *`;
      case 'weekly':
        const days = options?.days?.join(',') || time.getDay();
        return `${min} ${hr} * * ${days}`;
      case 'monthly':
        const dom = options?.dayOfMonth || time.getDate();
        return `${min} ${hr} ${dom} * *`;
      default:
        return `${min} ${hr} * * *`;
    }
  }
}
