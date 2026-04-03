import { CronEngine } from '../src/services/cronEngine';

describe('CronEngine', () => {
  const baseDate = new Date('2024-04-02T10:00:00'); // Tuesday

  test('calculates next daily run correctly', () => {
    // 9:00 AM daily
    const rule = '0 9 * * *';
    const nextRun = CronEngine.getNextRunAt(rule, baseDate);
    
    // Expecting 9:00 AM on the next day (Wednesday)
    expect(nextRun.getHours()).toBe(9);
    expect(nextRun.getMinutes()).toBe(0);
    expect(nextRun.getDate()).toBe(3);
  });

  test('calculates next weekly run correctly', () => {
    // 9:00 AM every Monday (1)
    const rule = '0 9 * * 1';
    const nextRun = CronEngine.getNextRunAt(rule, baseDate);
    
    // Tuesday -> Monday is 6 days later
    expect(nextRun.getDay()).toBe(1);
    expect(nextRun.getDate()).toBe(8);
  });

  test('calculates next monthly run correctly', () => {
    // 9:00 AM on the 10th of every month
    const rule = '0 9 10 * *';
    const nextRun = CronEngine.getNextRunAt(rule, baseDate);
    
    expect(nextRun.getDate()).toBe(10);
    expect(nextRun.getMonth()).toBe(3); // April is 3 (0-indexed)
  });

  test('handles intervals correctly', () => {
    // Every 5 minutes
    const rule = '*/5 * * * *';
    const testDate = new Date('2024-04-02T10:01:00');
    const nextRun = CronEngine.getNextRunAt(rule, testDate);
    
    expect(nextRun.getMinutes()).toBe(5);
  });

  test('generateRule for daily', () => {
    const time = new Date('2024-04-02T09:30:00');
    const rule = CronEngine.generateRule('daily', time);
    expect(rule).toBe('30 9 * * *');
  });
});
