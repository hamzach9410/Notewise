export type AIErrorCode = 'OOM' | 'MODEL_LOAD' | 'INFERENCE' | 'TIMEOUT';

export interface AIError {
  code: AIErrorCode;
  message: string;
}

export interface AIReminderResult {
  title: string;
  date: Date;
  category: string;
  processedAt: number;
  modelVersion: string;
}

export interface AIAdapter {
  isReady: boolean;
  modelVersion: string;
  loadModel(onProgress?: (pct: number) => void): Promise<void>;
  parseReminder(text: string): Promise<AIReminderResult>; 
  dispose(): void;
}
