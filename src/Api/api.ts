import axios, {AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CLIENT_SECRET,
  GRANT_TYPE,
  SFDC_CLIENT_ID,
  SFDC_ENDPOINT,
  SFDC_TOKEN_ENDPOINT,
} from '../constants/server_constants';
import {SFDC_AUTH_TOKEN} from '../constants/async_constants';

let tokenRetrievalAttempts = 0;
const maxTokenRetrievalAttempts = 3;

// Test network connectivity
export const testNetworkConnectivity = async (): Promise<boolean> => {
  try {
    console.log('Testing network connectivity...');
    const response = await axios.get('https://www.google.com', { timeout: 5000 });
    console.log('Network connectivity test successful');
    return true;
  } catch (error) {
    console.error('Network connectivity test failed:', error);
    return false;
  }
};

export const refreshAccessToken = async (): Promise<void> => {
  try {
    console.log('Attempting to refresh access token...');
    
    // Test network connectivity first
    const isNetworkAvailable = await testNetworkConnectivity();
    if (!isNetworkAvailable) {
      console.log('Network not available, skipping token refresh');
      return;
    }
    
    const response = await axios.post(
      SFDC_TOKEN_ENDPOINT,
      {
        client_id: SFDC_CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: GRANT_TYPE,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 10000, // 10 second timeout
      },
    );

    console.log('SFDC token response: ', response.data);
    if (response?.data?.access_token) {
      console.log('Setting access token');
      await AsyncStorage.setItem(SFDC_AUTH_TOKEN, response.data.access_token);
      tokenRetrievalAttempts = 0; // Reset attempts on success
    } else {
      console.error('No access token in response');
    }
  } catch (error: any) {
    console.error('Error refreshing access token:', error.message);
    
    // Check if it's a network error
    if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      console.log('Network error detected, will retry...');
      tokenRetrievalAttempts++;
      
      if (tokenRetrievalAttempts < maxTokenRetrievalAttempts) {
        console.log(`Retrying token refresh (attempt ${tokenRetrievalAttempts + 1}/${maxTokenRetrievalAttempts})...`);
        // Wait longer between retries for network errors
        await new Promise(resolve => setTimeout(resolve, 2000 * tokenRetrievalAttempts));
        return refreshAccessToken();
      } else {
        console.error('Maximum token retrieval attempts reached due to network errors');
        // Don't throw error, just log it
        return;
      }
    } else {
      // For other errors, don't retry
      console.error('Non-network error during token refresh:', error.message);
      return;
    }
  }
};

export const api = axios.create({
  baseURL: SFDC_ENDPOINT,
  timeout: 30000, // 30 second timeout for API calls
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    try {
      const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
      console.log('accessToken====>>>>>', accessToken);
      if (config.headers) {
        config.headers['Authorization'] = `Bearer ${accessToken}`;
        config.headers['Content-Type'] = 'application/json';
      }
    } catch (error) {
      console.error('Error getting access token from storage:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  async (error: AxiosError): Promise<any> => {
    if (error.response && error.response.status === 401) {
      console.log('--- inside response interceptor - 401 error');
      try {
        await refreshAccessToken();
        // Get the fresh token
        const freshToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
        if (freshToken && error.config) {
          // Update the request with fresh token
          if (error.config.headers) {
            error.config.headers['Authorization'] = `Bearer ${freshToken}`;
          }
          return api(error.config as AxiosRequestConfig);
        }
      } catch (refreshError) {
        console.error('Error refreshing access token in interceptor:', refreshError);
        // Continue with the original error
      }
    }
    throw error;
  },
);
