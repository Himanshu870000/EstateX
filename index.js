/**
 * @format
 */

import {AppRegistry, LogBox} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// Ignore specific warnings that might be causing issues
LogBox.ignoreLogs([
  '`new NativeEventEmitter()` requires a non-null argument.',
  'Invariant Violation: `new NativeEventEmitter()` requires a non-null argument.',
  'Warning: Failed prop type: Invalid prop `source` supplied to `Image`.',
]);

// Ensure the app is properly registered
if (appName) {
  AppRegistry.registerComponent(appName, () => App);
} else {
  console.error('App name is not defined in app.json');
  AppRegistry.registerComponent('Ramky', () => App);
}
