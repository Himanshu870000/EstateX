import 'react-native-gesture-handler';
import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {navigationRef} from './src/navigation/RootNavigation';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {
  StatusBar,
  useColorScheme,
  LogBox,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import store, {persistor} from './src/redux/store';
import ThemeProvider from './src/theme/ThemeProvider';
import AppNavigator from './src/navigation/AppNavigations';
import GlobalStyles from './src/assets/GlobalStyles/ColorCode';
import ImageLoadingProvider from './src/context/ImageLoadingContext';
import GlobalImageLoader from './src/components/Common/GlobalImageLoader';
import RNFetchBlob from 'react-native-blob-util';
import FileViewer from 'react-native-file-viewer';
import notifee, {EventType, AndroidImportance} from '@notifee/react-native';

// -------------------------------
// 🟢 Request Notification Permission (Android 13+)
// -------------------------------
async function requestNotificationPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    console.log('🔔 Notification permission:', granted);
  } else if (Platform.OS === 'ios') {
    await notifee.requestPermission();
  }
}

// -------------------------------
// 🟢 Ignore Unnecessary Warnings
// -------------------------------
LogBox.ignoreLogs([
  '`new NativeEventEmitter()` requires a non-null argument.',
  'Invariant Violation: `new NativeEventEmitter()` requires a non-null argument.',
  'setLayoutAnimationEnabledExperimental is currently a no-op in the New Architecture.',
  'PDFJSI',
  'checkJSIAvailability',
  'RNPDFPdfViewManager',
]);

// -------------------------------
// 🟢 iOS: Gracefully Handle JSI Errors
// -------------------------------
if (Platform.OS === 'ios') {
  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    const message = args[0]?.toString() || '';
    if (
      message.includes('PDFJSI') ||
      message.includes('checkJSIAvailability') ||
      message.includes('RNPDFPdfViewManager')
    ) {
      return; // Ignore harmless JSI warnings
    }
    originalConsoleError.apply(console, args);
  };
}

// -------------------------------
// 🟢 Handle Notification Tap
// -------------------------------
async function handleNotificationPress(notification: any) {
  try {
    const filePath =
      notification?.data?.filePath ||
      notification?.filePath ||
      notification?.notification?.data?.filePath;

    if (!filePath) {
      console.log('ℹ️ No file path found in notification payload');
      return;
    }

    console.log('📂 Opening file:', filePath);

    if (Platform.OS === 'android') {
      RNFetchBlob.android.actionViewIntent(filePath, 'application/pdf');
    } else {
      await FileViewer.open(filePath);
    }
  } catch (error) {
    console.log('❌ Failed to open file:', error);
  }
}

// -------------------------------
// 🟢 Main App Component
// -------------------------------
export default function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    (async () => {
      await requestNotificationPermission();

      // Create Notification Channel for Android
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'download-channel',
          name: 'Download Notifications',
          importance: AndroidImportance.HIGH,
        });
      }

      // Listen for notification events
      const unsubscribe = notifee.onForegroundEvent(({type, detail}) => {
        if (type === EventType.PRESS) {
          handleNotificationPress(detail.notification);
        }
      });

      // Handle background or quit-state taps
      notifee.onBackgroundEvent(async ({type, detail}) => {
        if (type === EventType.PRESS) {
          await handleNotificationPress(detail.notification);
        }
      });

      return unsubscribe;
    })();
  }, []);

  // -------------------------------
  // 🟣 UI + Theme Providers
  // -------------------------------
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          <ImageLoadingProvider>
            <SafeAreaProvider>
              <NavigationContainer ref={navigationRef}>
                <SafeAreaView
                  style={{
                    flex: 1,
                    backgroundColor: isDarkMode
                      ? GlobalStyles.colors.BlackBg
                      : GlobalStyles.colors.White,
                  }}>
                  <StatusBar
                    barStyle={isDarkMode ? 'light-content' : 'dark-content'}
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
