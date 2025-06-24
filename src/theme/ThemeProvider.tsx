import React, { createContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from './theme';
import { typography } from './typography';

export const ThemeContext = createContext<any>(null);

const ThemeProvider = ({ children }: any) => {
  const systemTheme = useColorScheme(); // 'light' or 'dark'
  const isLightTheme = systemTheme === 'light';

  const selectedTheme = useMemo(
    () => (isLightTheme ? lightTheme : darkTheme),
    [systemTheme]
  );

  const theme = {
    colors: selectedTheme,
    typography,
    isLightTheme,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
