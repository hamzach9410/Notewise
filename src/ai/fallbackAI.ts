import { AIAdapter, AIReminderResult } from './types';
import { NLPParser } from '../services/nlpParser';

export default class FallbackAI implements AIAdapter {
  isReady = true;
  modelVersion = 'fallback-nlp-v1';

  async loadModel() { return Promise.resolve(); }

  async parseReminder(text: string): Promise<AIReminderResult> {
    const parsed = NLPParser.parse(text);
    return {
      title: parsed.title,
      date: parsed.scheduledTime,
      category: parsed.category,
      processedAt: Date.now(),
      modelVersion: this.modelVersion
    };
  }

  dispose() {}
}
