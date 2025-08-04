/**
 * Google Drive URL Utilities
 * Global functions for converting Google Drive URLs to direct download URLs
 */

export interface GoogleDriveUrlInfo {
  fileId: string;
  directDownloadUrl: string;
  isGoogleDriveUrl: boolean;
  originalUrl: string;
}

/**
 * Extracts file ID from various Google Drive URL formats
 * @param url - The Google Drive URL
 * @returns The file ID or null if not a Google Drive URL
 */
export const extractGoogleDriveFileId = (url: string): string | null => {
  if (!url) return null;

  // Pattern 1: /file/d/{fileId}/view
  const pattern1 = /\/file\/d\/([a-zA-Z0-9-_]+)/;
  const match1 = url.match(pattern1);
  if (match1) {
    return match1[1];
  }

  // Pattern 2: /open?id={fileId}
  const pattern2 = /[?&]id=([a-zA-Z0-9-_]+)/;
  const match2 = url.match(pattern2);
  if (match2) {
    return match2[1];
  }

  // Pattern 3: /uc?id={fileId}
  const pattern3 = /\/uc\?id=([a-zA-Z0-9-_]+)/;
  const match3 = url.match(pattern3);
  if (match3) {
    return match3[1];
  }

  return null;
};

/**
 * Converts Google Drive URL to direct download URL
 * @param url - The Google Drive URL
 * @returns Direct download URL or original URL if not a Google Drive URL
 */
export const convertGoogleDriveToDirectUrl = (url: string): string => {
  if (!url) return url;

  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) {
    return url; // Return original URL if not a Google Drive URL
  }

  // Convert to direct download URL
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
};

/**
 * Checks if a URL is a Google Drive URL
 * @param url - The URL to check
 * @returns True if it's a Google Drive URL
 */
export const isGoogleDriveUrl = (url: string): boolean => {
  if (!url) return false;
  return url.includes('drive.google.com') || extractGoogleDriveFileId(url) !== null;
};

/**
 * Gets comprehensive information about a Google Drive URL
 * @param url - The Google Drive URL
 * @returns GoogleDriveUrlInfo object with file ID, direct URL, and flags
 */
export const getGoogleDriveUrlInfo = (url: string): GoogleDriveUrlInfo => {
  const fileId = extractGoogleDriveFileId(url);
  const isGoogleDrive = isGoogleDriveUrl(url);
  
  return {
    fileId: fileId || '',
    directDownloadUrl: isGoogleDrive ? convertGoogleDriveToDirectUrl(url) : url,
    isGoogleDriveUrl: isGoogleDrive,
    originalUrl: url,
  };
};

/**
 * Batch converts multiple Google Drive URLs
 * @param urls - Array of URLs to convert
 * @returns Array of converted URLs
 */
export const batchConvertGoogleDriveUrls = (urls: string[]): string[] => {
  return urls.map(url => convertGoogleDriveToDirectUrl(url));
};

/**
 * Filters and converts only Google Drive URLs from an array
 * @param urls - Array of URLs
 * @returns Object with converted Google Drive URLs and non-Google Drive URLs
 */
export const filterAndConvertGoogleDriveUrls = (urls: string[]): {
  googleDriveUrls: string[];
  otherUrls: string[];
} => {
  const googleDriveUrls: string[] = [];
  const otherUrls: string[] = [];

  urls.forEach(url => {
    if (isGoogleDriveUrl(url)) {
      googleDriveUrls.push(convertGoogleDriveToDirectUrl(url));
    } else {
      otherUrls.push(url);
    }
  });

  return { googleDriveUrls, otherUrls };
};

/**
 * Creates a data URL from Google Drive URL (for use with rn-fetch-blob)
 * @param url - The Google Drive URL
 * @param accessToken - Optional access token for authentication
 * @returns Promise that resolves to data URL or null
 */
export const createGoogleDriveDataUrl = async (
  url: string, 
  accessToken?: string
): Promise<string | null> => {
  try {
    const directUrl = convertGoogleDriveToDirectUrl(url);
    
    // Import rn-fetch-blob dynamically to avoid issues
    const RNFetchBlob = require('rn-fetch-blob');
    
    const headers: any = {
      'Content-Type': 'application/octet-stream',
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await RNFetchBlob.fetch('GET', directUrl, headers);

    if (response.info().status === 200) {
      const base64Data = response.base64();
      const contentType = response.info().headers['Content-Type'] || 'image/jpeg';
      
      // Ensure proper content type
      let finalContentType = contentType;
      if (!contentType.includes('image/')) {
        if (url.includes('.png')) {
          finalContentType = 'image/png';
        } else if (url.includes('.gif')) {
          finalContentType = 'image/gif';
        } else {
          finalContentType = 'image/jpeg';
        }
      }
      
      return `data:${finalContentType};base64,${base64Data}`;
    }
    
    return null;
  } catch (error) {
    console.error('Error creating Google Drive data URL:', error);
    return null;
  }
};

/**
 * Validates if a string is valid base64
 * @param base64String - The base64 string to validate
 * @returns True if valid base64
 */
export const isValidBase64 = (base64String: string): boolean => {
  try {
    if (!base64String || base64String.length === 0) {
      return false;
    }
    
    // Check if it contains only valid base64 characters
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(base64String)) {
      return false;
    }
    
    // Try to decode a small portion to test
    const testData = base64String.substring(0, 100);
    const decoded = Buffer.from(testData, 'base64');
    return decoded.length > 0;
  } catch (error) {
    return false;
  }
};

/**
 * Processes an image URL - converts Google Drive URLs and returns appropriate URL
 * @param url - The image URL
 * @param useDataUrl - Whether to convert to data URL (requires rn-fetch-blob)
 * @param accessToken - Optional access token
 * @returns Promise that resolves to processed URL
 */
export const processImageUrl = async (
  url: string, 
  useDataUrl: boolean = false, 
  accessToken?: string
): Promise<string> => {
  if (!url) return url;

  // If it's a Google Drive URL and we want to use data URL
  if (isGoogleDriveUrl(url) && useDataUrl) {
    const dataUrl = await createGoogleDriveDataUrl(url, accessToken);
    if (dataUrl) {
      return dataUrl;
    }
  }

  // Convert to direct URL if it's Google Drive
  if (isGoogleDriveUrl(url)) {
    return convertGoogleDriveToDirectUrl(url);
  }

  // Return original URL for non-Google Drive URLs
  return url;
};

export default {
  extractGoogleDriveFileId,
  convertGoogleDriveToDirectUrl,
  isGoogleDriveUrl,
  getGoogleDriveUrlInfo,
  batchConvertGoogleDriveUrls,
  filterAndConvertGoogleDriveUrls,
  createGoogleDriveDataUrl,
  isValidBase64,
  processImageUrl,
}; 