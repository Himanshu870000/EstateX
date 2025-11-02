/**
 * SAP API Client
 * Centralized client for all SAP API calls with caching, retry, and deduplication
 */

import axios, { AxiosInstance } from 'axios';
import { 
  getSAPConfig,
  getSAPInstance,
  SAPInstance,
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
  /**
   * Create an axios instance with the appropriate SAP configuration
   * @param salesOffice - The salesOffice value to determine which SAP instance to use
   */
  private createAxiosInstance(salesOffice?: string | null): AxiosInstance {
    // Get the appropriate SAP configuration based on salesOffice
    const sapConfig = getSAPConfig(salesOffice);
    const instance = getSAPInstance(salesOffice);
    
    // console.log(`🔧 Creating SAP client for instance: ${instance}`);
    
    const axiosInstance = axios.create({
      timeout: 120000, // 120 seconds (2 minutes) - increased for large files
      maxContentLength: Infinity, // Remove content length limit for large PDFs
      maxBodyLength: Infinity, // Remove body length limit
      headers: {
        'Authorization': sapConfig.AUTHORIZATION,
        'Cookie': sapConfig.COOKIE,
        'Content-Type': 'application/json',
      }
    });
    
    // Add request interceptor for logging
    axiosInstance.interceptors.request.use(
      config => {
        // console.log(`🌐 SAP API Request [${instance}]: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      error => Promise.reject(error)
    );
    
    // Add response interceptor for logging
    axiosInstance.interceptors.response.use(
      response => {
        // console.log(`✅ SAP API Response [${instance}]: ${response.status} ${response.config.url}`);
        return response;
      },
      error => {
        console.error(`❌ SAP API Error [${instance}]: ${error.message}`);
        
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
    
    return axiosInstance;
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
      // console.log('📡 Request deduplication active for:', cacheKey);
      return inFlightRequests.get(cacheKey)!;
    }
    
    // Execute request with retry logic
    const requestPromise = (async () => {
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          // console.log(`📌 Attempt ${attempt + 1}/${maxRetries + 1} for ${cacheKey}`);
          
          const result = await apiCall();
          
          // Cache successful result
          if (useCache) {
            await sapCache.set(cacheKey, result, cacheTTL);
          }
          
          // console.log(`✅ Success on attempt ${attempt + 1} for ${cacheKey}`);
          return result;
          
        } catch (error: any) {
          console.error(`❌ Attempt ${attempt + 1} failed for ${cacheKey}:`, error.message);
          
          // If last attempt, throw error
          if (attempt === maxRetries) {
            throw error;
          }
          
          // Retry with delay
          const delay = retryDelays[attempt] || retryDelays[retryDelays.length - 1];
          // console.log(`🔄 Retrying in ${delay}ms...`);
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
   * @param documentNumber - The SAP document number
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param useCache - Whether to use cache
   */
  async getInvoiceDetails(documentNumber: string, salesOffice?: string | null, useCache: boolean = true) {
    const cacheKey = `invoice:${documentNumber}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        // Use URL-encoded format like Postman (working format)
        const url = `${sapConfig.INVOICE_DETAILS_URL}?%24DocumentNumber=%27${documentNumber}%27`;
        
        // console.log(`🔍 SAP Invoice Details [${instance}] URL: ${url}`);
        
        // Create axios instance with correct configuration
        const axiosInstance = this.createAxiosInstance(salesOffice);
        
        const response = await axiosInstance.get(url);
        
        // console.log(`🔍 SAP Invoice Details Response [${instance}]:`, {
        //   status: response.status,
        //   statusText: response.statusText,
        //   dataKeys: Object.keys(response.data || {}),
        //   hasInvoiceDetailsSet: !!response.data?.InvoiceDetailsSet
        // });
        
        // Extract invoice details from the response
        const data = response.data?.InvoiceDetailsSet;
        if (!data) {
          console.error('❌ Invalid SAP response format for invoice details:', response.data);
          throw new Error(`Invalid SAP response format for document ${documentNumber}. SAP may not have data for this document.`);
        }
        
        // Extract the InvoiceDetails array from InvoiceDetailsSet
        const invoiceDetails = data.InvoiceDetails || [];
        
        // console.log(`🔍 Extracted invoice details:`, {
        //   count: Array.isArray(invoiceDetails) ? invoiceDetails.length : 1,
        //   isArray: Array.isArray(invoiceDetails),
        //   sample: Array.isArray(invoiceDetails) ? invoiceDetails[0] : invoiceDetails
        //   });
        
        // Handle both single object and array responses
        if (Array.isArray(invoiceDetails)) {
          return invoiceDetails;
        } else {
          return [invoiceDetails];
        }
      },
      { useCache }
    );
  }
  
  /**
   * Fetch statement of account
   * @param documentNumber - The SAP document number
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param useCache - Whether to use cache
   */
  async getStatementOfAccount(documentNumber: string, salesOffice?: string | null, useCache: boolean = true) {
    const cacheKey = `statement:${documentNumber}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        // Use URL-encoded format like Postman (working format)
        const url = `${sapConfig.STATEMENT_URL}?%24DocumentNumber=%27${documentNumber}%27&%24format=json`;
        
        // console.log(`🔍 SAP Statement [${instance}] URL: ${url}`);
        
        // Create axios instance with correct configuration
        const axiosInstance = this.createAxiosInstance(salesOffice);
        
        const response = await axiosInstance.get(url);
        // console.log(`🔍 SAP Statement Response [${instance}]:`, {
        //   status: response.status,
        //   dataKeys: Object.keys(response.data || {}),
        //   hasData: !!response.data?.d
        // });
        return response.data?.d || null;
      },
      { useCache }
    );
  }
  
  /**
   * Fetch payment details
   * @param documentNumber - The SAP document number
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param useCache - Whether to use cache
   */
  async getPaymentDetails(documentNumber: string, salesOffice?: string | null, useCache: boolean = true) {
    const cacheKey = `payment:${documentNumber}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        // Use URL-encoded format like Postman (working format)
        const url = `${sapConfig.PAYMENT_DETAILS_URL}?%24DocumentNumber=%27${documentNumber}%27`;
        
        // console.log(`🔍 SAP Payment Details [${instance}] URL: ${url}`);
        
        // Create axios instance with correct configuration
        const axiosInstance = this.createAxiosInstance(salesOffice);
        
        const response = await axiosInstance.get(url);
        // console.log(`🔍 SAP Payment Details Response [${instance}]:`, {
        //   status: response.status,
        //   dataKeys: Object.keys(response.data || {}),
        //   hasPaymentDetailsSet: !!response.data?.PaymentDetailsSet
        // });
        
        const data = response.data?.PaymentDetailsSet;
        
        if (!data) {
          console.error('❌ Invalid SAP response format for payment details:', response.data);
          throw new Error('Invalid SAP response format for payment details');
        }
        
        // Extract the PaymentDetails array from PaymentDetailsSet
        const paymentDetails = data.PaymentDetails || [];
        
        // console.log(`🔍 Extracted payment details:`, {
        //   count: Array.isArray(paymentDetails) ? paymentDetails.length : 1,
        //   isArray: Array.isArray(paymentDetails),
        //   sample: Array.isArray(paymentDetails) ? paymentDetails[0] : paymentDetails
        //   });
        
        // Handle both single object and array responses
        if (Array.isArray(paymentDetails)) {
          return paymentDetails;
        } else {
          return [paymentDetails];
        }
      },
      { useCache }
    );
  }
  
  /**
   * Fetch booking documents (PDF)
   * Note: PDFs are typically not cached in memory due to size
   * @param receiptNo - The receipt number
   * @param documentType - The document type
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param bookingId - Optional booking ID
   * @param useCache - Whether to use cache
   */
  // Method to get all documents for a document number (without specific document type)
  async getAllDocuments(documentNumber: string, salesOffice?: string | null, useCache: boolean = true) {
    const cacheKey = `alldocuments:${documentNumber}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        // Use the simple URL format like the old thunk
        const url = `${sapConfig.BOOKING_DOCUMENTS_URL}?$DocumentNumber='${documentNumber}'`;
        
        // console.log(`🔍 SAP All Documents [${instance}] URL: ${url}`);
        
        const axiosInstance = this.createAxiosInstance(salesOffice);
        const response = await axiosInstance.get(url);
        
        // console.log(`✅ SAP All Documents Response [${instance}]:`, {
        //   status: response.status,
        //   dataKeys: Object.keys(response.data || {}),
        //   hasBookingDocumentListSet: !!response.data?.BookingDocumentListSet,
        //   bookingDocumentListSetKeys: response.data?.BookingDocumentListSet ? Object.keys(response.data.BookingDocumentListSet) : 'null',
        //   bookingDocumentList: response.data?.BookingDocumentListSet?.BookingDocumentList,
        //   bookingDocumentListLength: response.data?.BookingDocumentListSet?.BookingDocumentList?.length || 0
        // });
        
        return response.data;
      },
      { useCache }
    );
  }

  async getBookingDocuments(
    receiptNo: string, 
    documentType: string, 
    salesOffice?: string | null,
    bookingId: string = '',
    useCache: boolean = false
  ) {
    const cacheKey = `document:${receiptNo}:${documentType}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        // Use URL-encoded format like Postman (working format)
        const url = `${sapConfig.BOOKING_DOCUMENTS_URL}?%24DocumentNumber=%27${receiptNo}%27&DocumentType=%27${documentType}%27&BookingID=%27${bookingId}%27`;
        
        // console.log(`🔍 SAP Booking Documents [${instance}] URL: ${url}`);
        
        // Create axios instance with correct configuration
        const axiosInstance = this.createAxiosInstance(salesOffice);
        
        const response = await axiosInstance.get(url);
        // console.log(`🔍 SAP Booking Documents Response [${instance}]:`, {
        //   status: response.status,
        //   dataKeys: Object.keys(response.data || {}),
        //   hasData: !!response.data?.d
        // });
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
   * @param documentNumbers - Array of document numbers
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param useCache - Whether to use cache
   */
  async batchGetInvoiceDetails(documentNumbers: string[], salesOffice?: string | null, useCache: boolean = true) {
    // console.log(`📦 Batch fetching ${documentNumbers.length} invoice details`);
    
    const startTime = Date.now();
    
    // Use Promise.allSettled to handle partial failures
    const results = await Promise.allSettled(
      documentNumbers.map(docNum => this.getInvoiceDetails(docNum, salesOffice, useCache))
    );
    
    const duration = Date.now() - startTime;
    // console.log(`📦 Batch fetch completed in ${duration}ms`);
    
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
   * Get customer details by customer ID
   * @param customerId - The customer ID
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   * @param useCache - Whether to use cache
   */
  async getCustomerDetails(customerId: string, salesOffice?: string | null, useCache: boolean = true) {
    const cacheKey = `customer:${customerId}:${salesOffice || 'default'}`;
    
    return this.executeWithRetry(
      cacheKey,
      async () => {
        // Get the appropriate SAP configuration
        const sapConfig = getSAPConfig(salesOffice);
        const instance = getSAPInstance(salesOffice);
        
        const url = `${sapConfig.BASE_URL}/CustomerDetails?$Customer='${customerId}'`;
        
        // console.log(`🔍 SAP Customer Details [${instance}] URL: ${url}`);
        
        const axiosInstance = this.createAxiosInstance(salesOffice);
        const response = await axiosInstance.get(url);
        
        console.log(`✅ SAP Customer Details Response [${instance}]:`, {
          status: response.status,
          customerId,
          dataKeys: Object.keys(response.data || {}),
          dKeys: response.data?.d ? Object.keys(response.data.d) : [],
          hasData: !!response.data,
          hasD: !!response.data?.d,
        });
        console.log(`🔍 SAP Customer Details Full Response Data:`, response.data);
        
        return response.data;
      },
      { useCache }
    );
  }

  /**
   * Test SAP API connectivity
   * @param documentNumber - Test document number
   * @param salesOffice - The salesOffice to determine which SAP instance to use
   */
  async testConnectivity(documentNumber: string = '3000006097', salesOffice?: string | null) {
    // console.log('🧪 Testing SAP API connectivity...');
    
    try {
      // Get the appropriate SAP configuration
      const sapConfig = getSAPConfig(salesOffice);
      const instance = getSAPInstance(salesOffice);
      
      // Test basic connectivity with a simple request (URL-encoded format)
      const testUrl = `${sapConfig.BASE_URL}/InvoiceDetails?%24DocumentNumber=%27${documentNumber}%27`;
      // console.log(`🧪 Test URL [${instance}]:`, testUrl);
      
      // Create axios instance with correct configuration
      const axiosInstance = this.createAxiosInstance(salesOffice);
      
      const response = await axiosInstance.get(testUrl, {
        timeout: 10000, // 10 second timeout for test
        validateStatus: (status) => status < 500 // Accept any status < 500 for testing
      });
      
      // console.log(`🧪 Test Response [${instance}]:`, {
      //   status: response.status,
      //   statusText: response.statusText,
      //   headers: Object.keys(response.headers),
      //   dataKeys: Object.keys(response.data || {}),
      //   hasInvoiceDetailsSet: !!response.data?.InvoiceDetailsSet
      //   });
      
      return {
        success: true,
        status: response.status,
        data: response.data,
        instance,
        message: `SAP API is reachable [${instance}]. Status: ${response.status}`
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

  /**
   * Fetch PDF document using BookingDocuments endpoint
   * Returns the base64 content from the SAP JSON response
   */
  async fetchPDFDocument(receiptNo: string, documentType: string = 'REC', bookingId: string, salesOffice?: string | null): Promise<string> {
    // Validate input parameters
    if (!receiptNo || receiptNo.trim() === '') {
      throw new Error('Receipt number is required');
    }

    if (!documentType || documentType.trim() === '') {
      throw new Error('Document type is required');
    }

    if (!bookingId || bookingId.trim() === '') {
      throw new Error('Booking ID is required');
    }

    // Get the appropriate SAP configuration
    const sapConfig = getSAPConfig(salesOffice);
    const instance = getSAPInstance(salesOffice);

    // Use URL-encoded format like Postman (working format)
    const url = `${sapConfig.BOOKING_DOCUMENTS_URL}?%24DocumentNumber=%27${receiptNo}%27&DocumentType=%27${documentType}%27&BookingID=%27${bookingId}%27`;

    // console.log(`🔍 SAP PDF Document [${instance}] URL: ${url}`);

    const axiosInstance = this.createAxiosInstance(salesOffice);
    
    // Get JSON response with base64 content
    // Increased timeout for large files (35MB+) - 2 minutes should be sufficient
    const response = await axiosInstance.get(url, {
      timeout: 120000, // 120 seconds (2 minutes) timeout for large PDF files
      maxContentLength: Infinity, // Remove content length limit
      maxBodyLength: Infinity // Remove body length limit
    });

    // console.log(`✅ SAP PDF Document Response [${instance}]:`, {
    //   status: response.status,
    //   contentType: response.headers['content-type'],
    //   hasData: !!response.data?.d,
    //   hasContent: !!response.data?.d?.Content,
    //   contentLength: response.data?.d?.Content?.length || 0,
    //   contentSizeMB: response.data?.d?.Content ? (response.data.d.Content.length / (1024 * 1024)).toFixed(2) : 0
    //   });

    // Extract base64 content from JSON response
    const base64Content = response.data?.d?.Content;
    
    if (!base64Content || typeof base64Content !== 'string') {
      console.error(`❌ SAP PDF Document [${instance}]: Invalid response structure`, {
        hasData: !!response.data,
        hasD: !!response.data?.d,
        dKeys: response.data?.d ? Object.keys(response.data.d) : [],
        contentType: typeof response.data?.d?.Content
      });
      throw new Error('Invalid or missing PDF content in SAP response');
    }
    
    // console.log(`✅ SAP PDF Document [${instance}]: Base64 content extracted (${(base64Content.length / (1024 * 1024)).toFixed(2)} MB)`);

    return base64Content;
  }
}

// Export singleton instance
export const sapApiClient = new SAPAPIClient();

