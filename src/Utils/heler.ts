// src/utils/endpointHelper.ts
import store from '../redux/store';

/**
 * Safely retrieves an endpoint URL from the Redux store based on a given key.
 * 
 * @param key - The key for the endpoint you want to retrieve.
 * @returns The endpoint URL as a string, or an empty string if not found.
 */
export const handleEndPoint = (key?: string): string => {
  if (!key) return '';

  try {
    const state = store?.getState();
    const appUrls = state?.appUrls?.appUrls || {};
    return appUrls[key] || '';
  } catch (error) {
    console.error('Error fetching endpoint:', error);
    return '';
  }
};


