import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CLIENT_SECRET,
  GRANT_TYPE,
  SFDC_CLIENT_ID,
  SFDC_ENDPOINT,
  SFDC_TOKEN_ENDPOINT,
  SAP_BASE_URL,
  SAP_AUTHORIZATION,
  SAP_COOKIE,
} from '../constants/server_constants';
import {SFDC_AUTH_TOKEN} from '../constants/async_constants';
import {sapApiClient} from './sapApiClient';

let tokenRetrievalAttempts = 0;
const maxTokenRetrievalAttempts = 3;

// Test network connectivity
export const testNetworkConnectivity = async (): Promise<boolean> => {
  try {
    console.log('Testing network connectivity...');
    const response = await axios.get('https://www.google.com', {timeout: 5000});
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
    if (
      error.code === 'NETWORK_ERROR' ||
      error.message.includes('Network Error')
    ) {
      console.log('Network error detected, will retry...');
      tokenRetrievalAttempts++;
      
      if (tokenRetrievalAttempts < maxTokenRetrievalAttempts) {
        console.log(
          `Retrying token refresh (attempt ${
            tokenRetrievalAttempts + 1
          }/${maxTokenRetrievalAttempts})...`,
        );
        // Wait longer between retries for network errors
        await new Promise(resolve =>
          setTimeout(resolve, 2000 * tokenRetrievalAttempts),
        );
        return refreshAccessToken();
      } else {
        console.error(
          'Maximum token retrieval attempts reached due to network errors',
        );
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
  timeout: 30000, 
});

api.interceptors.request.use(
  async (
    config: InternalAxiosRequestConfig,
  ): Promise<InternalAxiosRequestConfig> => {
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
    console.log('configgg---->', config);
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
        console.error(
          'Error refreshing access token in interceptor:',
          refreshError,
        );
        // Continue with the original error
      }
    }
    throw error;
  },
);

// SAP API Functions

// Interface for Statement of Account response
export interface StatementOfAccountResponse {
  d: {
    __metadata: any;
    SalesDocument: string;
    SalesOffice: string;
    SalesOfficeDescription: string;
    CustomerID: string;
    CustomerName: string;
    CoApplicant1ID: string;
    CoApplicant1: string;
    CoApplicant2ID: string;
    CoApplicant2: string;
    CoApplicant3ID: string;
    CoApplicant3: string;
    CoApplicant4ID: string;
    CoApplicant4: string;
    DateOfStatement: string;
    UnitNumber: string;
    UnitType: string;
    NumberOfCarParking: string;
    Area: string;
    AgreementOfSaleDate: string;
    AgreementOfSaleValue: string;
    GSTOnAOS: string;
    GSTValue: string;
    TotalSaleValue: string;
    AdvanceMaintenance: string;
    CorpusFund: string;
    LegalCharges: string;
    ModificationCharges: string;
    InterestPayable: string;
    TransferFee: string;
    OtherCharges: string;
    AdditionalChargesTotal: string;
    TotalCost: string;
    InvoiceAmount: string;
    ReceivedAmmount: string;
    DuePayable: string;
    InterestAmount: string;
    TotalDue: string;
    BookingDate: string;
    Type: string;
  };
}

// Interface for Customer Details response
export interface CustomerDetailsResponse {
  d: {
    __metadata: any;
    Customer: string;
    Name: string;
    DateOfBirth: string;
    Phone: string;
    Email: string;
    Aadhar: string;
    Pan: string;
    Passport: string;
  };
}

// Create SAP API instance
const sapApi = axios.create({
  baseURL: SAP_BASE_URL,
  timeout: 60000, // Increased from 30000 to 60000 (60 seconds) to handle slow server responses
});

// SAP API request interceptor
sapApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    if (config.headers) {
      config.headers['Authorization'] = SAP_AUTHORIZATION;
      config.headers['Cookie'] = SAP_COOKIE;
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('SAP API Request interceptor error:', error);
    return Promise.reject(error);
  },
);

// Get Statement of Account
export const getStatementOfAccount = async (
  documentNumber: string,
): Promise<StatementOfAccountResponse> => {
  const requestId = `stmt_${documentNumber}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  const requestUrl = `/StatementOfAccount?%24DocumentNumber=%27${documentNumber}%27&%24format=json`;
  console.log(`⏱️ [${requestId}] Starting StatementOfAccount fetch for document: ${documentNumber}`);
  console.log(`🔗 [${requestId}] Request URL: ${requestUrl}`);
  
  try {
    const response = await sapApi.get<StatementOfAccountResponse>(requestUrl);
    const duration = Date.now() - startTime;
    console.log(`✅ [${requestId}] StatementOfAccount SUCCESS - Duration: ${duration}ms`);
    console.log(`📊 [${requestId}] Response size: ${JSON.stringify(response.data).length} bytes`);
    
    // Validate response structure
    if (!response.data?.d) {
      console.warn(`⚠️ [${requestId}] Response missing 'd' property - unexpected structure`);
      console.warn(`⚠️ [${requestId}] Response keys:`, Object.keys(response.data || {}));
    }
    
    // Log response headers for debugging
    if (response.headers) {
      console.log(`📋 [${requestId}] Response headers:`, {
        contentType: response.headers['content-type'],
        cacheControl: response.headers['cache-control'],
        server: response.headers['server'],
      });
    }
    
    return response.data;
  } catch (error: any) {
    const duration = Date.now() - startTime;
    
    // Categorize error type
    let errorCategory = 'UNKNOWN';
    if (error?.code === 'ECONNABORTED' || error?.code === 'ERR_NETWORK') {
      errorCategory = error.code === 'ECONNABORTED' ? 'TIMEOUT' : 'NETWORK';
    } else if (error?.response?.status) {
      errorCategory = `HTTP_${error.response.status}`;
    }
    
    console.error(`❌ [${requestId}] StatementOfAccount FAILED - Category: ${errorCategory}, Duration: ${duration}ms`);
    console.error(`❌ [${requestId}] Error type: ${error?.code || 'unknown'}, message: ${error?.message || 'N/A'}`);
    console.error(`❌ [${requestId}] Request URL: ${error?.config?.url || requestUrl}`);
    console.error(`❌ [${requestId}] Timestamp: ${new Date().toISOString()}`);
    
    if (error?.response) {
      console.error(`❌ [${requestId}] Status: ${error.response.status}, StatusText: ${error.response.statusText}`);
      
      // Log full error response body (may contain SAP error details)
      if (error.response.data) {
        console.error(`❌ [${requestId}] Response body:`, typeof error.response.data === 'string' 
          ? error.response.data.substring(0, 500) 
          : error.response.data);
      }
      
      // Log response headers
      if (error.response.headers) {
        console.error(`❌ [${requestId}] Response headers:`, error.response.headers);
      }
    }
    
    throw error;
  }
};

// Get Customer Details
export const getCustomerDetails = async (
  customerId: string,
  salesOffice?: string | null,
): Promise<CustomerDetailsResponse> => {
  const requestId = `cust_${customerId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`⏱️ [${requestId}] Starting CustomerDetails fetch for customerId: ${customerId}, salesOffice: ${salesOffice || 'default'}`);
  
  try {
    // Use the new dynamic SAP client with salesOffice parameter
    const data = await sapApiClient.getCustomerDetails(customerId, salesOffice);
    const duration = Date.now() - startTime;
    console.log(`✅ [${requestId}] CustomerDetails SUCCESS - Duration: ${duration}ms`);
    return data;
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error(`❌ [${requestId}] CustomerDetails FAILED - Duration: ${duration}ms`);
    console.error(`❌ [${requestId}] Error type: ${error?.code || 'unknown'}, message: ${error?.message || 'N/A'}`);
    if (error?.response) {
      console.error(`❌ [${requestId}] Status: ${error.response.status}, StatusText: ${error.response.statusText}`);
    }
    throw error;
  }
};
