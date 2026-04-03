import FallbackAI from '../src/ai/fallbackAI';

describe('FallbackAI', () => {
  const ai = new FallbackAI();
  const testNote = "Remember to call John tomorrow at 3pm";

  test('should parse reminder text correctly', async () => {
    const result = await ai.parseReminder(testNote);
    expect(result).toBeDefined();
    expect(result.title).toContain('call John');
    expect(result.date).toBeInstanceOf(Date);
    // Since it's a call, it might be classified as work or personal
    expect(['work', 'personal']).toContain(result.category);
    expect(result.modelVersion).toBe(ai.modelVersion);
  });
});
