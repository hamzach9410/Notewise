import { AIAdapter, AIReminderResult } from './types';

export default class WebAIAdapter implements AIAdapter {
  private worker: Worker | null = null;
  isReady = false;
  modelVersion = 'distilbart-cnn-6-6-wasm';

  async loadModel(onProgress?: (pct: number) => void) {
    return new Promise<void>((resolve, reject) => {
      this.worker = new Worker(new URL('./aiWorker.web.ts', import.meta.url));
      
      this.worker.onmessage = (e) => {
        const { type, pct, message, result } = e.data;
        if (type === 'PROGRESS' && onProgress) onProgress(pct);
        if (type === 'READY') { this.isReady = true; resolve(); }
        if (type === 'ERROR') reject(new Error(message));
        if (type === 'RESULT') {
          // Handled in postAndWait
        }
      };

      this.worker.postMessage({ type: 'LOAD' });
    });
  }

  async parseReminder(text: string): Promise<AIReminderResult> {
    return this.postAndWait('PARSE_REMINDER', text);
  }

  private async postAndWait(type: string, text: string): Promise<AIReminderResult> {
    if (!this.worker) throw new Error('Worker not initialised');
    return new Promise((resolve) => {
      const wait = (e: MessageEvent) => {
        if (e.data.type === 'RESULT') {
          this.worker?.removeEventListener('message', wait);
          resolve(e.data.result);
        }
      };
      this.worker?.addEventListener('message', wait);
      this.worker?.postMessage({ type, text });
    });
  }

  dispose() {
    this.worker?.terminate();
  }
}
