/**
 * One-time utility to clear old SAP cache
 * Run this once after updating the sapApiClient data structure
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const clearOldSAPCache = async (): Promise<void> => {
  try {
    // console.log('🧹 Clearing old SAP cache with wrong data structure...');
    
    const keys = await AsyncStorage.getAllKeys();
    const sapCacheKeys = keys.filter(k => k.startsWith('@sap_api_cache:'));
    
    if (sapCacheKeys.length > 0) {
      await AsyncStorage.multiRemove(sapCacheKeys);
      // console.log('✅ Cleared', sapCacheKeys.length, 'SAP cache entries');
      // console.log('✅ Fresh data will be fetched with correct structure on next load');
    } else {
      // console.log('ℹ️ No SAP cache found to clear');
    }
  } catch (error) {
    console.error('❌ Error clearing SAP cache:', error);
  }
};

// You can also export this for use in App.tsx
export default clearOldSAPCache;

