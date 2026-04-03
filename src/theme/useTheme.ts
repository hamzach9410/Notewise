import { useColorScheme } from 'react-native';
import { colors } from './colors';
import { typography } from './typography';

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  
  const themeColors = isDark ? colors.dark : colors.light;

  return {
    isDark,
    scheme,
    colors: themeColors,
    brand: {
      primary: colors.primary,
      aiPurple: colors.aiPurple,
      secondary: colors.secondary,
    },
    typography,
    // Helper to conditionally apply styles
    select: <T>(light: T, dark: T): T => (isDark ? dark : light),
  };
}
