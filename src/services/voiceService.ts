import { Platform } from 'react-native';

/**
 * Service for speech recognition using the WebSpeech API (browser/web).
 * Accepts a language BCP-47 tag so it can serve any locale:
 *   'en-US' (English), 'ur-PK' (Urdu), 'hi-IN' (Hindi), 'pa-PK' (Punjabi), etc.
 */
export class VoiceService {
  private recognition: any = null;
  private isListening = false;
  private currentLanguage: string = 'en-US';

  constructor() {
    if (Platform.OS === 'web') {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
      }
    }
  }

  /**
   * Set the recognition language dynamically.
   * Call this whenever the user changes their language preference.
   * @param lang BCP-47 language tag, e.g. 'ur-PK', 'hi-IN', 'en-US'
   */
  setLanguage(lang: string): void {
    this.currentLanguage = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  }

  /**
   * Start listening for speech input.
   * @param lang Optional override language for this session.
   */
  startListening(
    onResult: (text: string, isFinal: boolean) => void,
    lang?: string
  ): void {
    if (!this.recognition) {
      console.warn('Speech Recognition not supported on this platform/browser');
      return;
    }
    if (this.isListening) return;

    // Apply language — use session override if provided, otherwise persisted setting
    this.recognition.lang = lang ?? this.currentLanguage;
    this.isListening = true;

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        onResult(interimTranscript, false);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  /** Stop listening. */
  stopListening(): void {
    if (this.isListening && this.recognition) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  get listening(): boolean {
    return this.isListening;
  }

  /** Returns true if speech recognition is supported on the current device. */
  isSupported(): boolean {
    return !!this.recognition;
  }
}

// Singleton instance — language can be updated at runtime via voiceService.setLanguage()
export const voiceService = new VoiceService();
