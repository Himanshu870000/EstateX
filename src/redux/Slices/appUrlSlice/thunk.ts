import remoteConfig from '@react-native-firebase/remote-config';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { APPURLSLISE } from './appUrlSlice';

export const fetchAppUrls = createAsyncThunk(
  `${APPURLSLISE}/fetchAppUrls`,
  async (_, { rejectWithValue }) => {
    try {
      // console.log('🔄 Fetching Remote Configs...');

      // Fetch and activate remote config in one step
      const activated = await remoteConfig().fetchAndActivate();
      // console.log('✅ Remote Config activated:', activated);

      // Get all remote config values
      const remoteConfigs = remoteConfig().getAll();
      // console.log('📦 Raw remote configs:', remoteConfigs);

      // Flatten structure
      const flattened = {};
      for (const key in remoteConfigs) {
        flattened[key] = remoteConfigs[key]?._value || '';
      }

      // console.log('🧩 Flattened remote configs:', flattened);
      return flattened;
    } catch (error) {
      console.error('❌ Error fetching remote configs:', error);
      return rejectWithValue(error?.message || 'Failed to fetch remote configs');
    }
  }
);
