import { AIAdapter, AIReminderResult, AIError } from './types';
import * as ort from 'onnxruntime-react-native';
import DeviceInfo from 'react-native-device-info';
import { Asset } from 'expo-asset';
import { NLPParser } from '../services/nlpParser';

export default class NativeAIAdapter implements AIAdapter {
  private session: ort.InferenceSession | null = null;
  isReady = false;
  modelVersion = 'phi-3-mini-4k-int4';

  async loadModel(onProgress?: (pct: number) => void) {
    const totalMem = await DeviceInfo.getTotalMemory();
    // Demand 3GB RAM for stability with Phi-3-mini-4k (quantized)
    if (totalMem < 3_000_000_000) {
      throw {
        code: 'OOM',
        message: 'Device has insufficient RAM for LLM. Standard keywords still work.'
      } as AIError;
    }

    try {
      if (onProgress) onProgress(10);
      const modelAsset = Asset.fromModule(require('../../assets/models/phi3-mini-int4.onnx'));
      await modelAsset.downloadAsync();
      if (onProgress) onProgress(40);
      
      this.session = await ort.InferenceSession.create(modelAsset.localUri!);
      this.isReady = true;
      if (onProgress) onProgress(100);
    } catch (err: any) {
      throw { code: 'MODEL_LOAD', message: err.message } as AIError;
    }
  }

  async parseReminder(text: string): Promise<AIReminderResult> {
    const prompt = `<|system|>\nYou are an AI Natural Language parsing assistant. Extract the reminder title, date, and time from the following user command. If no time is provided, default to tomorrow.\n<|end|>\n<|user|>\n${text}\n<|end|>\n<|assistant|>\n`;
    const rawOutput = await this.runInference(prompt);
    
    // Leverage NLPParser to structured the LLM's raw string output
    const parsed = NLPParser.parse(rawOutput || text);
    
    return {
      title: parsed.title,
      date: parsed.scheduledTime,
      category: parsed.category,
      processedAt: Date.now(),
      modelVersion: this.modelVersion
    };
  }

  private async runInference(prompt: string): Promise<string> {
    if (!this.session) throw { code: 'INFERENCE', message: 'Model session not initialised' };
    
    const inputs = { input_text: new ort.Tensor('string', [prompt], [1]) };
    const outputs = await this.session.run(inputs);
    return String(outputs.output_text.data[0]);
  }

  dispose() {
    if (this.session) this.session.release();
  }
}
