import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

interface LogoProps {
  size?: number;
  isDark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 80, isDark = true }) => {
  const primaryColor = '#8b5cf6'; // aiPurple
  const secondaryColor = isDark ? '#ffffff' : '#0f172a'; // White or Slate-900

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={primaryColor} stopOpacity="1" />
            <Stop offset="100%" stopColor="#6d28d9" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        
        {/* Main Notebook Body */}
        <Rect 
          x="15" 
          y="10" 
          width="70" 
          height="80" 
          rx="12" 
          fill={isDark ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.05)"}
          stroke={secondaryColor}
          strokeWidth="2.5"
        />
        
        {/* Binding Rings */}
        <Circle cx="25" cy="25" r="4" fill={primaryColor} />
        <Circle cx="25" cy="45" r="4" fill={primaryColor} />
        <Circle cx="25" cy="65" r="4" fill={primaryColor} />
        
        {/* Paper Lines */}
        <Path d="M40 30H75" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" opacity={0.3} />
        <Path d="M40 45H75" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" opacity={0.3} />
        <Path d="M40 60H75" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" opacity={0.3} />
        <Path d="M40 75H60" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" opacity={0.3} />
        
        {/* Accent "Checkmark" or Pen stroke */}
        <Path 
          d="M60 20L85 45L75 55" 
          stroke="url(#grad)" 
          strokeWidth="4" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
      </Svg>
    </View>
  );
};
