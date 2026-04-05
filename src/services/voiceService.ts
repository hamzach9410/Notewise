import { Platform } from 'react-native';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import { logger } from '../utils/logger';

/**
 * Service for speech recognition:
 * - Uses WebSpeech API for browser.
 * - Uses @react-native-voice/voice for Android/iOS.
 */
export class VoiceService {
  private isListening = false;
  private currentLanguage: string = 'en-US';
  private onResultCallback: ((text: string, isFinal: boolean) => void) | null = null;

  constructor() {
    if (Platform.OS !== 'web') {
      this.setupNativeListeners();
    }
  }

  private setupNativeListeners() {
    Voice.onSpeechStart = () => {
      this.isListening = true;
      logger.info('Native speech recognition started');
    };
    
    Voice.onSpeechEnd = () => {
      this.isListening = false;
      logger.info('Native speech recognition ended');
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      logger.error('Native speech recognition error:', e.error);
      this.isListening = false;
    };

    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        const transcript = e.value[0];
        if (this.onResultCallback) {
          this.onResultCallback(transcript, true);
        }
      }
    };

    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        const transcript = e.value[0];
        if (this.onResultCallback) {
          this.onResultCallback(transcript, false);
        }
      }
    };
  }

  /**
   * Set the recognition language dynamically.
   */
  setLanguage(lang: string): void {
    this.currentLanguage = lang;
  }

  /**
   * Start listening for speech input.
   */
  async startListening(
    onResult: (text: string, isFinal: boolean) => void,
    lang?: string
  ): Promise<void> {
    if (this.isListening) return;

    const targetLang = lang ?? this.currentLanguage;
    this.onResultCallback = onResult;

    if (Platform.OS === 'web') {
      this.startWebListening(onResult, targetLang);
    } else {
      try {
        await Voice.start(targetLang);
        this.isListening = true;
      } catch (e) {
        logger.error('Failed to start native voice:', e);
      }
    }
  }

  private startWebListening(onResult: (text: string, isFinal: boolean) => void, lang: string) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          onResult(transcript.trim(), true);
        } else {
          interimTranscript += transcript;
        }
      }
      if (interimTranscript) onResult(interimTranscript, false);
    };

    recognition.onend = () => { this.isListening = false; };
    recognition.start();
    this.isListening = true;
  }

  /** Stop listening. */
  async stopListening(): Promise<void> {
    if (!this.isListening) return;
    
    if (Platform.OS === 'web') {
      // Handled by web instance or end
    } else {
      try {
        await Voice.stop();
        this.isListening = false;
      } catch (e) {
        logger.error('Failed to stop native voice:', e);
      }
    }
  }

  get listening(): boolean {
    return this.isListening;
  }

  isSupported(): boolean {
    return Platform.OS === 'web' ? !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : true;
  }
}

export const voiceService = new VoiceService();
