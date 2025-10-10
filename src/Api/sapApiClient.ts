/**
 * SAP API Client
 * Centralized client for all SAP API calls with caching, retry, and deduplication
 */

import axios, { AxiosInstance } from 'axios';
import { 
  SAP_BASE_URL, 
  SAP_INVOICE_DETAILS_URL,
  SAP_STATEMENT_URL,
  SAP_PAYMENT_DETAILS_URL,
  SAP_BOOKING_DOCUMENTS_URL,
  SAP_USERNAME,
  SAP_PASSWORD,
  SAP_AUTHORIZATION,
  SAP_COOKIE
} from '../constants/server_constants';
import { sapCache } from './sapApiCache';

// Request deduplication map - prevents duplicate simultaneous requests
const inFlightRequests = new Map<string, Promise<any>>();

interface RetryOptions {
  useCache?: boolean;
  cacheTTL?: number;
  maxRetries?: number;
  retryDelays?: number[];
}

class SAPAPIClient {
  private axiosInstance: AxiosInstance;
  
  constructor() {
    // Create axios instance with default config
    // Use the exact same format as working Postman request
    const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
    
    this.axiosInstance = axios.create({
      timeout: 20000,
      headers: {
        'Authorization': `Basic ${credentials}`,
        // Using the working cookie from Postman
        'Cookie': 'SAP_SESSIONID_RD1_300=dcf5UTNWTlJmzr3vopLqvx5zNnulqBHwi2sROYEGlFM%3d; sap-usercontext=sap-client=300',
        'Content-Type': 'application/json',
      }
    });
    
    // Add request interceptor for logging
    this.axiosInstance.interceptors.request.use(
      config => {
        console.log(`🌐 SAP API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      error => Promise.reject(error)
    );
    
    // Add response interceptor for logging
    this.axiosInstance.interceptors.response.use(
      response => {
        console.log(`✅ SAP API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      error => {
        console.error(`❌ SAP API Error: ${error.message}`);
        
        // Log detailed error information for debugging
        if (error.response) {
          console.error('❌ SAP Error Response:', {
            status: error.response.status,
            statusText: error.response.statusText,
            data: typeof error.response.data === 'string' 
              ? error.response.data.substring(0, 500) 
              : error.response.data,
            headers: error.response.headers
          });
        } else if (error.request) {
          console.error('❌ SAP No Response received:', error.request);
        } else {
          console.error('❌ SAP Request setup error:', error.message);
        }
        
        // Add specific handling for 500 errors
        if (error.response?.status === 500) {
          console.error('🚨 SAP Server Error (500): This document may not exist in SAP or there is a server-side issue.');
          console.error('💡 Solution: Check if the SapId is correct in Salesforce or test with a different document number.');
        }
        
        return Promise.reject(error);
      }
    );
  }
  
  /**
   * Execute API call with retry, caching, and deduplication
   */
  private async executeWithRetry<T>(
    cacheKey: string,
    apiCall: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const {
      useCache = true,
      cacheTTL = 5 * 60 * 1000, // 5 minutes default
      maxRetries = 2,
      retryDelays = [2000, 3000] // 2s, 3s
    } = options;
    
    // Check cache first
    if (useCache) {
      const cached = await sapCache.get<T>(cacheKey);
      if (cached !== null) {
        return cached;
      }
    }
    
    // Check if request is already in flight (request deduplication)
    if (inFlightRequests.has(cacheKey)) {
      console.log('📡 Request deduplication active for:', cacheKey);
      return inFlightRequests.get(cacheKey)!;
    }
    
    // Execute request with retry logic
    const requestPromise = (async () => {
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          console.log(`📌 Attempt ${attempt + 1}/${maxRetries + 1} for ${cacheKey}`);
          
          const result = await apiCall();
          
          // Cache successful result
          if (useCache) {
            await sapCache.set(cacheKey, result, cacheTTL);
          }
          
          console.log(`✅ Success on attempt ${attempt + 1} for ${cacheKey}`);
          return result;
          
        } catch (error: any) {
          console.error(`❌ Attempt ${attempt + 1} failed for ${cacheKey}:`, error.message);
          
          // If last attempt, throw error
          if (attempt === maxRetries) {
            throw error;
          }
          
          // Retry with delay
          const delay = retryDelays[attempt] || retryDelays[retryDelays.length - 1];
          console.log(`🔄 Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
      
      throw new Error('Unexpected error in retry logic');
    })();
    
    // Store in-flight request
    inFlightRequests.set(cacheKey, requestPromise);
    
    try {
      const result = await requestPromise;
      return result;
    } finally {
      // Clean up in-flight request
      inFlightRequests.delete(cacheKey);
    }
  }
  
  /**
   * Fetch invoice details for a document number
   */
  async getInvoiceDetails(documentNumber: string, useCache: boolean = true) {
    const cacheKey = `invoice:${documentNumber}`;
    // Use URL-encoded format like Postman (working format)
    const url = `${SAP_INVOICE_DETAILS_URL}?%24DocumentNumber=%27${documentNumber}%27`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        console.log(`🔍 SAP Invoice Details URL: ${url}`);
        console.log(`🔍 SAP Invoice Details Headers:`, {
          Authorization: typeof this.axiosInstance.defaults.headers.Authorization === 'string' 
            ? this.axiosInstance.defaults.headers.Authorization.substring(0, 50) + '...' 
            : this.axiosInstance.defaults.headers.Authorization,
          Cookie: typeof this.axiosInstance.defaults.headers.Cookie === 'string' 
            ? this.axiosInstance.defaults.headers.Cookie.substring(0, 50) + '...' 
            : this.axiosInstance.defaults.headers.Cookie,
          'Content-Type': this.axiosInstance.defaults.headers['Content-Type']
        });
        
        const response = await this.axiosInstance.get(url);
        
        console.log(`🔍 SAP Invoice Details Response:`, {
          status: response.status,
          statusText: response.statusText,
          dataKeys: Object.keys(response.data || {}),
          hasInvoiceDetailsSet: !!response.data?.InvoiceDetailsSet
        });
        
        // Extract invoice details from the response
        const data = response.data?.InvoiceDetailsSet;
        if (!data) {
          console.error('❌ Invalid SAP response format for invoice details:', response.data);
          throw new Error(`Invalid SAP response format for document ${documentNumber}. SAP may not have data for this document.`);
        }
        
        // Extract the InvoiceDetails array from InvoiceDetailsSet
        const invoiceDetails = data.InvoiceDetails || [];
        
        console.log(`🔍 Extracted invoice details:`, {
          count: Array.isArray(invoiceDetails) ? invoiceDetails.length : 1,
          isArray: Array.isArray(invoiceDetails),
          sample: Array.isArray(invoiceDetails) ? invoiceDetails[0] : invoiceDetails
        });
        
        // Handle both single object and array responses
        if (Array.isArray(invoiceDetails)) {
          return invoiceDetails;
        } else {
          return [invoiceDetails];
        }
      },
      { useCache, cacheTTL: 5 * 60 * 1000 } // 5 minutes
    );
  }
  
  /**
   * Fetch statement of account
   */
  async getStatementOfAccount(documentNumber: string, useCache: boolean = true) {
    const cacheKey = `statement:${documentNumber}`;
    // Use URL-encoded format like Postman (working format)
    const url = `${SAP_STATEMENT_URL}?%24DocumentNumber=%27${documentNumber}%27&%24format=json`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        console.log(`🔍 SAP Statement URL: ${url}`);
        const response = await this.axiosInstance.get(url);
        console.log(`🔍 SAP Statement Response:`, {
          status: response.status,
          dataKeys: Object.keys(response.data || {}),
          hasData: !!response.data?.d
        });
        return response.data?.d || null;
      },
      { useCache, cacheTTL: 5 * 60 * 1000 }
    );
  }
  
  /**
   * Fetch payment details
   */
  async getPaymentDetails(documentNumber: string, useCache: boolean = true) {
    const cacheKey = `payment:${documentNumber}`;
    // Use URL-encoded format like Postman (working format)
    const url = `${SAP_PAYMENT_DETAILS_URL}?%24DocumentNumber=%27${documentNumber}%27`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        console.log(`🔍 SAP Payment Details URL: ${url}`);
        const response = await this.axiosInstance.get(url);
        console.log(`🔍 SAP Payment Details Response:`, {
          status: response.status,
          dataKeys: Object.keys(response.data || {}),
          hasPaymentDetailsSet: !!response.data?.PaymentDetailsSet
        });
        
        const data = response.data?.PaymentDetailsSet;
        
        if (!data) {
          console.error('❌ Invalid SAP response format for payment details:', response.data);
          throw new Error('Invalid SAP response format for payment details');
        }
        
        // Extract the PaymentDetails array from PaymentDetailsSet
        const paymentDetails = data.PaymentDetails || [];
        
        console.log(`🔍 Extracted payment details:`, {
          count: Array.isArray(paymentDetails) ? paymentDetails.length : 1,
          isArray: Array.isArray(paymentDetails),
          sample: Array.isArray(paymentDetails) ? paymentDetails[0] : paymentDetails
        });
        
        // Handle both single object and array responses
        if (Array.isArray(paymentDetails)) {
          return paymentDetails;
        } else {
          return [paymentDetails];
        }
      },
      { useCache, cacheTTL: 5 * 60 * 1000 }
    );
  }
  
  /**
   * Fetch booking documents (PDF)
   * Note: PDFs are typically not cached in memory due to size
   */
  async getBookingDocuments(
    receiptNo: string, 
    documentType: string, 
    bookingId: string = '',
    useCache: boolean = false
  ) {
    const cacheKey = `document:${receiptNo}:${documentType}`;
    // Use URL-encoded format like Postman (working format)
    const url = `${SAP_BOOKING_DOCUMENTS_URL}?%24DocumentNumber=%27${receiptNo}%27&DocumentType=%27${documentType}%27&BookingID=%27${bookingId}%27`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        console.log(`🔍 SAP Booking Documents URL: ${url}`);
        const response = await this.axiosInstance.get(url);
        console.log(`🔍 SAP Booking Documents Response:`, {
          status: response.status,
          dataKeys: Object.keys(response.data || {}),
          hasData: !!response.data?.d
        });
        return response.data?.d;
      },
      { 
        useCache,
        maxRetries: 2,
        retryDelays: [3000, 5000], // Longer delays for PDF requests
        cacheTTL: 10 * 60 * 1000 // 10 minutes if cached
      }
    );
  }
  
  /**
   * Batch fetch invoice details for multiple document numbers
   * Uses Promise.allSettled to handle partial failures gracefully
   */
  async batchGetInvoiceDetails(documentNumbers: string[], useCache: boolean = true) {
    console.log(`📦 Batch fetching ${documentNumbers.length} invoice details`);
    
    const startTime = Date.now();
    
    // Use Promise.allSettled to handle partial failures
    const results = await Promise.allSettled(
      documentNumbers.map(docNum => this.getInvoiceDetails(docNum, useCache))
    );
    
    const duration = Date.now() - startTime;
    console.log(`📦 Batch fetch completed in ${duration}ms`);
    
    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return { 
          documentNumber: documentNumbers[index], 
          data: result.value, 
          error: null 
        };
      } else {
        console.error(`Failed to fetch invoice for ${documentNumbers[index]}:`, result.reason);
        return { 
          documentNumber: documentNumbers[index], 
          data: null, 
          error: result.reason?.message || 'Unknown error'
        };
      }
    });
  }
  
  /**
   * Clear cache for specific patterns
   */
  async clearCache(pattern?: string) {
    if (pattern) {
      await sapCache.invalidate(pattern);
    } else {
      await sapCache.clear();
    }
  }
  
  /**
   * Get cache statistics
   */
  getCacheStats() {
    return sapCache.getStats();
  }
  
  /**
   * Test SAP API connectivity
   */
  async testConnectivity(documentNumber: string = '3000006097') {
    console.log('🧪 Testing SAP API connectivity...');
    
    try {
      // Test basic connectivity with a simple request (URL-encoded format)
      const testUrl = `${SAP_BASE_URL}/InvoiceDetails?%24DocumentNumber=%27${documentNumber}%27`;
      console.log('🧪 Test URL:', testUrl);
      
      const response = await this.axiosInstance.get(testUrl, {
        timeout: 10000, // 10 second timeout for test
        validateStatus: (status) => status < 500 // Accept any status < 500 for testing
      });
      
      console.log('🧪 Test Response:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.keys(response.headers),
        dataKeys: Object.keys(response.data || {}),
        hasInvoiceDetailsSet: !!response.data?.InvoiceDetailsSet
      });
      
      return {
        success: true,
        status: response.status,
        data: response.data,
        message: `SAP API is reachable. Status: ${response.status}`
      };
      
    } catch (error: any) {
      console.error('🧪 Test failed:', error);
      return {
        success: false,
        error: error.message,
        message: `SAP API test failed: ${error.message}`
      };
    }
  }
}

// Export singleton instance
export const sapApiClient = new SAPAPIClient();

