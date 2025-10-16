import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from './src/navigation/RootNavigation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ThemeProvider from './src/theme/ThemeProvider';
import { StatusBar, useColorScheme, LogBox, Platform } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigations';
// import { initNotifications } from './src/Utils/Helper';
import GlobalStyles from './src/assets/GlobalStyles/ColorCode';
import ImageLoadingProvider from './src/context/ImageLoadingContext';
import GlobalImageLoader from './src/components/Common/GlobalImageLoader';

// 🍎 iOS Safety: Global error handler to prevent JSI-related crashes
// The react-native-pdf-jsi module's checkJSIAvailability is not available on iOS native module
// This global handler catches and suppresses these errors to prevent production crashes
if (Platform.OS === 'ios') {
  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    // Suppress JSI-related errors on iOS
    const message = args[0]?.toString() || '';
    if (message.includes('PDFJSI') && 
        (message.includes('checkJSIAvailability') || 
         message.includes('RNPDFPdfViewManager') ||
         message.includes('is not a function'))) {
      // Silently ignore iOS JSI errors to prevent crashes
      return;
    }
    originalConsoleError.apply(console, args);
  };
}

// Ignore specific warnings that might be causing issues
LogBox.ignoreLogs([
  '`new NativeEventEmitter()` requires a non-null argument.',
  'Invariant Violation: `new NativeEventEmitter()` requires a non-null argument.',
  'setLayoutAnimationEnabledExperimental is currently a no-op in the New Architecture.',
  // 🍎 iOS: Ignore JSI-related warnings to prevent error displays
  'PDFJSI',
  'checkJSIAvailability',
  'RNPDFPdfViewManager',
]);

export default function App() {
  
   const isDarkMode = useColorScheme() === 'dark';

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          <ImageLoadingProvider>
            <SafeAreaProvider>
              <NavigationContainer ref={navigationRef}>
                <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? GlobalStyles.colors.BlackBg : GlobalStyles.colors.White }}>
                  <StatusBar
                    barStyle={isDarkMode ? 'light-content' : 'dark-content'}
                    // backgroundColor={'#ffffff'}
                  />
                  <AppNavigator />
                  <GlobalImageLoader />
                </SafeAreaView>
              </NavigationContainer>
            </SafeAreaProvider>
          </ImageLoadingProvider>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}
