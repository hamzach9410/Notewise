import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LucideIcon, Mic, MicOff, Square } from 'lucide-react-native';
import Animated, { useAnimatedStyle, withRepeat, withSequence, withTiming, withDelay } from 'react-native-reanimated';
import { voiceService } from '../services/voiceService';
import { NLPParser, ParsedReminder } from '../services/nlpParser';

interface VoiceInputProps {
  onReminder: (parsed: ParsedReminder) => void;
}

/**
 * Visualizer and controller for voice-activated reminder creation.
 * Provides real-time feedback and initiates NLP parsing on completion.
 */
export const VoiceInput: React.FC<VoiceInputProps> = ({ onReminder }) => {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  // Pulse animation for the recording state
  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: isListening ? withRepeat(withSequence(withTiming(1.2, { duration: 500 }), withTiming(1, { duration: 500 })), -1, true) : 1 }],
      opacity: isListening ? withRepeat(withSequence(withTiming(0.8, { duration: 500 }), withTiming(0.4, { duration: 500 })), -1, true) : 0,
    };
  }, [isListening]);

  const toggleListening = () => {
    if (!voiceService.isSupported()) {
      if (Platform.OS !== 'web') {
        Alert.alert('Native Recognition', 'Native voice recognition is currently limited to browser environments in this build. Please type your reminder.');
      } else {
        Alert.alert('Unsupported', t('voice.unsupported'));
      }
      return;
    }

    if (!isListening) {
      setTranscript('');
      setIsListening(true);
      voiceService.startListening((text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          setIsListening(false);
          const parsed = NLPParser.parse(text);
          onReminder(parsed);
        }
      });
    } else {
      voiceService.stopListening();
      setIsListening(false);
    }
  };

  return (
    <View className="mb-8 p-8 bg-white/5 rounded-[32px] border border-white/10">
      <View className="items-center justify-center mb-8">
        <View className="relative items-center justify-center">
          {/* Animated Background Pulse */}
          <Animated.View 
            className="absolute w-24 h-24 bg-aiPurple rounded-full" 
            style={pulseStyle}
          />
          
          <TouchableOpacity
            onPress={toggleListening}
            activeOpacity={0.8}
            className={`w-20 h-20 rounded-full items-center justify-center z-10 ${isListening ? 'bg-aiSlate-800 border-2 border-aiPurple' : 'bg-aiPurple'}`}
            style={{ shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 12 }}
          >
            {isListening ? (
              <Square color="#f43f5e" size={24} fill="#f43f5e" />
            ) : (
              <Mic color="white" size={32} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View className="items-center px-4">
        {isListening ? (
          <View className="items-center">
            <Text className="text-aiPurple-light font-black uppercase tracking-[0.3em] text-xs mb-4">Capturing Intelligence...</Text>
            <Text className="text-white text-xl font-bold text-center italic opacity-90 leading-tight">
              "{transcript || 'Listening for your voice...'}"
            </Text>
          </View>
        ) : (
          <View className="items-center">
            <Text className="text-aiSlate-400 font-black uppercase tracking-[0.2em] text-[10px] mb-2">{t('voice.title')}</Text>
            <Text className="text-aiSlate-500 text-center text-sm font-medium leading-relaxed px-6">
              Tap the crystal to initiate secure voice processing for your next reminder.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};
