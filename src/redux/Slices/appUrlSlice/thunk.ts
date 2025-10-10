import remoteConfig from '@react-native-firebase/remote-config';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { APPURLSLISE } from './appUrlSlice';

export const fetchAppUrls = createAsyncThunk(
  APPURLSLISE + '/fetchAppUrls',
  async (_, { rejectWithValue }) => {
    try {
      await remoteConfig().fetch(0);
      await remoteConfig().activate();

      // ✅ Fetch individual parameters (not groups)
      const keysToFetch = [
        'SAP_AUTHORIZATION',
        'SAP_BASE_URL',
        'SAP_COOKIE',
        'CLIENT_SECRET',
        'GRANT_TYPE',
        'SFDC_CLIENT_ID',
        'SFDC_ENDPOINT',
        'SFDC_TOKEN_ENDPOINT',
      ];

      const fetchedData: Record<string, string> = {};

      keysToFetch.forEach(key => {
        const value = remoteConfig().getValue(key)._value;
        fetchedData[key] = value || '';
      });

      console.log('🔥 Remote Config Values:', fetchedData);
      return fetchedData;
    } catch (error) {
      console.log('❌ Remote Config Fetch Error:', error);
      return rejectWithValue(error.message || 'Remote Config fetch failed');
    }
  },
);
