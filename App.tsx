import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from './src/navigation/RootNavigation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ThemeProvider from './src/theme/ThemeProvider';
import { StatusBar, useColorScheme, LogBox } from 'react-native';
import { refreshAccessToken } from './src/Api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SFDC_AUTH_TOKEN } from './src/constants/async_constants';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigations';
// import { initNotifications } from './src/Utils/Helper';
import GlobalStyles from './src/assets/GlobalStyles/ColorCode';
import ImageLoadingProvider from './src/context/ImageLoadingContext';
import GlobalImageLoader from './src/components/Common/GlobalImageLoader';
import { clearOldSAPCache } from './src/Utils/clearSapCache';

// Ignore specific warnings that might be causing issues
LogBox.ignoreLogs([
  '`new NativeEventEmitter()` requires a non-null argument.',
  'Invariant Violation: `new NativeEventEmitter()` requires a non-null argument.',
  'setLayoutAnimationEnabledExperimental is currently a no-op in the New Architecture.',
]);

export default function App() {
  useEffect(() => {
    const getToken = async () => {
      try {
        console.log('App: Starting token refresh...');
        await refreshAccessToken();
        console.log('App: Access token refreshed on app start.');

        const token = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
        console.log('App: Retrieved token from AsyncStorage:', token ? 'Token exists' : 'No token found');
      } catch (error) {
        console.error('App: Error during token refresh or retrieval:', error);
        // Don't block the app if token refresh fails
      }
    };

    const initializeApp = async () => {
      // Clear old SAP cache (one-time fix for data structure change)
      await clearOldSAPCache();
      
      // Then refresh token
      getToken();
    };

    // Add a small delay to ensure the app is fully loaded
    const timer = setTimeout(() => {
      initializeApp();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);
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
