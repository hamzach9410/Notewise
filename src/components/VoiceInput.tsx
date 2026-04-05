import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Mic, MicOff, Square, Zap } from 'lucide-react-native';
import Animated, { useAnimatedStyle, withRepeat, withSequence, withTiming, useSharedValue, withSpring } from 'react-native-reanimated';
import { voiceService } from '../services/voiceService';
import { NLPParser, ParsedReminder } from '../services/nlpParser';

interface VoiceInputProps {
  onReminder: (parsed: ParsedReminder) => void;
}

/**
 * Premium Voice Input Controller for NoteWise Vault.
 * Features native Android recognition and real-time visual feedback.
 */
export const VoiceInput: React.FC<VoiceInputProps> = ({ onReminder }) => {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const scale = useSharedValue(1);

  useEffect(() => {
    return () => {
      voiceService.stopListening();
    };
  }, []);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: withSpring(isListening ? 1.4 : 1) }],
      opacity: isListening ? withRepeat(withSequence(withTiming(0.6, { duration: 500 }), withTiming(0.2, { duration: 500 })), -1, true) : 0,
    };
  }, [isListening]);

  const barStyles = [useSharedValue(1), useSharedValue(1), useSharedValue(1), useSharedValue(1), useSharedValue(1)].map((sv, i) => 
    useAnimatedStyle(() => ({
      height: withRepeat(withTiming(isListening ? 10 + Math.random() * 30 : 4, { duration: 300 + i * 50 }), -1, true),
      width: 4,
      backgroundColor: '#a78bfa',
      borderRadius: 2,
      marginHorizontal: 2,
    }))
  );

  const toggleListening = async () => {
    if (!voiceService.isSupported()) {
      Alert.alert('Unsupported', t('voice.unsupported') || 'Speech recognition is not available on this device.');
      return;
    }

    if (!isListening) {
      setTranscript('');
      setIsListening(true);
      try {
        await voiceService.startListening((text, isFinal) => {
          setTranscript(text);
          if (isFinal) {
            setIsListening(false);
            const parsed = NLPParser.parse(text);
            onReminder(parsed);
          }
        });
      } catch (e) {
        setIsListening(false);
        Alert.alert('Error', 'Could not start voice recognition.');
      }
    } else {
      await voiceService.stopListening();
      setIsListening(false);
    }
  };

  return (
    <View className={`p-8 ${isListening ? 'bg-aiPurple/10 border-aiPurple/20' : 'bg-white/5 border-white/5'} rounded-[40px] border shadow-2xl`}>
      <View className="items-center justify-center mb-8">
        <View className="relative items-center justify-center">
          {/* Animated Background Pulse */}
          <Animated.View 
            className="absolute w-24 h-24 bg-aiPurple rounded-full opacity-20" 
            style={pulseStyle}
          />
          
          <TouchableOpacity
            onPress={toggleListening}
            activeOpacity={0.8}
            className={`w-20 h-20 rounded-[28px] items-center justify-center z-10 ${isListening ? 'bg-aiSlate-900 border-2 border-aiPurple shadow-aiPurple/50' : 'bg-aiPurple shadow-aiPurple/30'}`}
            style={{ elevation: 15 }}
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
          <View className="items-center w-full">
            <View className="flex-row items-center mb-6">
              {barStyles.map((style, i) => <Animated.View key={i} style={style} />)}
            </View>
            <Text className="text-aiPurple-light font-black uppercase tracking-[0.3em] text-[8px] mb-4">Capturing Intelligence...</Text>
            <Text className={`text-white text-lg font-bold text-center leading-tight ${transcript ? 'opacity-100' : 'opacity-40 italic'}`}>
              {transcript || 'Listening... Speak now'}
            </Text>
          </View>
        ) : (
          <View className="items-center">
            <View className="flex-row items-center mb-3">
              <Zap size={12} color="#a78bfa" className="mr-2" />
              <Text className="text-aiSlate-400 font-black uppercase tracking-[0.2em] text-[10px]">{t('voice.title') || 'Voice Command'}</Text>
            </View>
            <Text className="text-aiSlate-500 text-center text-xs font-medium leading-relaxed px-6 opacity-80">
              Tap the crystal to initiate secure native voice processing for your next reminder.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};
