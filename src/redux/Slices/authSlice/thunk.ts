import {createAsyncThunk} from '@reduxjs/toolkit';
import {api as SF_APIS} from '../../../Api/api';
import {USER} from './authSlice';
import RNFetchBlob from "react-native-blob-util";
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebase } from '@react-native-firebase/firestore';
import { firestore } from '../../../config/firebaseConfig';


// SAP API Credentials
const SAP_USERNAME = 'sb-f3945bb7-eadf-4b64-bbc4-a3ccb47173b5!b405227|it-rt-ramky-test-tyduy8ui!b182722';
const SAP_PASSWORD = 'c4cb8013-d03c-4ac3-9aee-53d4736d4d4e$mhe2SgyX6QtlxJMX4p_gDJhAJLlN5ZJ5n0cjDauHdyA=';
const SAP_BASE_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/InvoiceDetails';
const SAP_PDF_BASE_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test';
const SAP_STATEMENT_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/StatementOfAccount';
const SAP_PAYMENT_DETAILS_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/PaymentDetails';
const SAP_BOOKING_DOCUMENTS_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments';

// Standardized SAP API Retry Configuration
const SAP_RETRY_CONFIG = {
  MAX_RETRIES: 2,
  RETRY_DELAYS: [2000, 3000], // 2s, 3s delays
  TIMEOUTS: [20000, 25000, 20000], // Progressive timeouts: 20s, 25s, 20s
  PDF_TIMEOUTS: [25000, 30000, 25000], // Longer timeouts for PDF files: 25s, 30s, 25s
};

// Standardized SAP API Retry Function
export const executeSapApiWithRetry = async <T>(
  apiCall: () => Promise<T>,
  apiName: string,
  isPdfRequest: boolean = false
): Promise<T> => {
  const { MAX_RETRIES, RETRY_DELAYS, TIMEOUTS, PDF_TIMEOUTS } = SAP_RETRY_CONFIG;
  const timeouts = isPdfRequest ? PDF_TIMEOUTS : TIMEOUTS;
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 ${apiName} - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`);
      
      const result = await apiCall();
      console.log(`✅ ${apiName} - Success on attempt ${attempt + 1}`);
      return result;
      
    } catch (error: any) {
      console.error(`📌 ${apiName} Error (Attempt ${attempt + 1}):`, error);
      
      // If it's the last attempt, throw the error
      if (attempt === MAX_RETRIES) {
        console.error(`📌 ${apiName} Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        throw error;
      }
      
      // Calculate retry delay for current attempt
      const retryDelay = RETRY_DELAYS[attempt] || RETRY_DELAYS[RETRY_DELAYS.length - 1];
      const usedTimeout = timeouts[attempt] || timeouts[timeouts.length - 1];
      
      // Handle Axios errors
      if (axios.isAxiosError(error)) {
        // Handle timeout errors
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
          console.log(`🔄 ${apiName} Timeout Error - Retrying in ${retryDelay}ms... (${usedTimeout}ms timeout failed)`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          continue;
        }
        
        // Handle network errors
        if (
          error.code === 'ERR_NETWORK' || 
          error.code === 'NETWORK_ERROR' || 
          error.message === 'Network Error' ||
          error.message.includes('Network Error') ||
          !error.response
        ) {
          console.log(`🔄 ${apiName} Network Error - Retrying in ${retryDelay}ms... (Error: ${error.message})`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          continue;
        }

        // Handle HTTP error responses (4xx, 5xx) - retry these as well
        if (error.response && error.response.status >= 400) {
          console.log(`🔄 ${apiName} HTTP Error ${error.response.status} - Retrying in ${retryDelay}ms... (Error: ${error.message})`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          continue;
        }
      }
      
      // Handle generic errors that might be temporary (parsing, processing, etc.)
      console.log(`🔄 ${apiName} Generic Error - Retrying in ${retryDelay}ms... (Error: ${error.message})`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error(`Unexpected error in ${apiName}`);
};

// Test function to verify SAP credentials match curl
const testSAPCredentials = () => {
  const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
  const expectedCredentials = "c2ItZjM5NDViYjctZWFkZi00YjY0LWJiYzQtYTNjY2I0NzE3M2I1IWI0MDUyMjd8aXQtcnQtcmFta3ktdGVzdC10eWR1eTh1aSFiMTgyNzIyOmM0Y2I4MDEzLWQwM2MtNGFjMy05YWVlLTUzZDQ3MzZkNGQ0ZSRtaGUyU2d5WDZRdGx4Sk1YNHBfZ0RKaEFKTGxONVpKNW4wY2pEYXVIZHlBPQ==";
  
  console.log("🔍 Credential Test:");
  console.log("- Generated:", credentials);
  console.log("- Expected: ", expectedCredentials);
  console.log("- Match:", credentials === expectedCredentials);
  console.log("- Length match:", credentials.length === expectedCredentials.length);
  
  return credentials === expectedCredentials;
};

// Test function to replicate the exact curl request
export const testSAPRequest = createAsyncThunk(
  "user/testSAPRequest",
  async ({ documentNumber, documentType }: { documentNumber: string; documentType: string }, { rejectWithValue }) => {
    try {
      console.log("🧪 Testing exact curl request replication...");
      
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?%24DocumentNumber=%27${documentNumber}%27&DocumentType=%27${documentType}%27&BookingID=%27%27`;
      
      console.log("🌐 Test URL:", url);
      console.log("🔑 Test Credentials:", credentials);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Cookie': 'SAP_SESSIONID_RD1_300=j-tDocUdxKV5PY4ho4fhvKMphGeSwxHwqDMROYEGlFM%3d; sap-usercontext=sap-client=300'
        }
      });
      
      console.log("📡 Test Response:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        ok: response.ok
      });
      
      if (response.ok) {
        const blob = await response.blob();
        console.log("📄 Test Blob:", {
          size: blob.size,
          type: blob.type
        });
        
        // Convert to base64 for comparison
        const arrayBuffer = await blob.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
        
        return {
          success: true,
          status: response.status,
          contentType: blob.type,
          size: blob.size,
          base64Length: base64.length,
          message: "Test request successful"
        };
      } else {
        const errorText = await response.text();
        console.log("❌ Test Error Response:", errorText);
        return {
          success: false,
          status: response.status,
          error: errorText,
          message: "Test request failed"
        };
      }
    } catch (error: any) {
      console.error("❌ Test Request Error:", error);
      return rejectWithValue(error.message || "Test request failed");
    }
  }
);

// Simple test function to verify the changes are working
export const quickSAPTest = createAsyncThunk(
  "user/quickSAPTest",
  async (_, { rejectWithValue }) => {
    try {
      console.log("🚀 QUICK SAP TEST - Testing with document 3000013727, type S01");
      
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?%24DocumentNumber=%273000013727%27&DocumentType=%27S01%27&BookingID=%27%27`;
      
      console.log("🔧 QUICK TEST URL:", url);
      console.log("🔧 QUICK TEST CREDENTIALS:", credentials);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Cookie': 'SAP_SESSIONID_RD1_300=j-tDocUdxKV5PY4ho4fhvKMphGeSwxHwqDMROYEGlFM%3d; sap-usercontext=sap-client=300'
        }
      });
      
      console.log("🔧 QUICK TEST RESULT:", {
        status: response.status,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      return {
        status: response.status,
        ok: response.ok,
        message: response.ok ? "Quick test successful!" : "Quick test failed"
      };
    } catch (error: any) {
      console.error("🔧 QUICK TEST ERROR:", error);
      return rejectWithValue(error.message || "Quick test failed");
    }
  }
);

// Utility function to create a fallback PDF when SAP returns non-PDF content
const createFallbackPDF = (documentNumber: string, documentType: string, errorMessage: string): string => {
  // Create a simple PDF with error information
  // This is a minimal PDF structure that will display an error message
  const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
100 700 Td
(Document Error) Tj
0 -20 Td
(Document: ${documentNumber}) Tj
0 -20 Td
(Type: ${documentType}) Tj
0 -20 Td
(Error: ${errorMessage}) Tj
0 -20 Td
(Please contact support for assistance) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000524 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
617
%%EOF`;

  // Convert to base64
  return btoa(pdfContent);
};

// SAP API Types
export interface SAPInvoiceDetail {
  SalesDocument: string;
  Description: string;
  PaymentDate: string;
  UnPaidAmount: string;
  Amount: string;
  ReceiptNo: string;
  InvoiceID: string;
  DueDate: string;
}

export interface SAPInvoiceResponse {
  InvoiceDetailsSet: {
    InvoiceDetails: SAPInvoiceDetail[];
  };
}

export interface SAPStatementOfAccount {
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
  AdditionalChargesTotal: string;
  TotalCost: string;
  InvoiceAmount: string;
  ReceivedAmmount: string;
  DuePayable: string;
  InterestAmount: string;
  TotalDue: string;
  BookingDate: string;
  Type: string;
}

export interface SAPStatementResponse {
  d: SAPStatementOfAccount;
}

export interface SAPPaymentDetail {
  SalesDocument: string;
  Description: string;
  UnPaidAmount: string;
  Amount: string;
  ReceiptNo: string;
  DueDate: string;
}

export interface SAPPaymentDetailsResponse {
  PaymentDetailsSet: {
    PaymentDetails: SAPPaymentDetail[];
  };
}

const fetchSAPInvoiceDetails = async (documentNumber: string): Promise<SAPInvoiceDetail[]> => {
  // Standardized retry mechanism for SAP APIs
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [2000, 3000]; // 2s, 3s delays
  const TIMEOUTS = [20000, 25000, 20000]; // Progressive timeouts
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 SAP Invoice Details Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
        documentNumber,
        attempt
      });

      // const credentials = await encodeSapCredentials();
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
      
      const url = `${SAP_BASE_URL}?%24DocumentNumber=%27${documentNumber}%27`;
      console.log('🌐 SAP API URL:', url);
      
      const currentTimeout = TIMEOUTS[attempt] || TIMEOUTS[TIMEOUTS.length - 1];
      console.log(`⏱️ Using timeout: ${currentTimeout}ms for attempt ${attempt + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), currentTimeout);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📡 SAP API Response status:', response.status);
      console.log('📡 SAP API Response headers:', response.headers);

      // Handle different response statuses with retry logic
      if (response.status === 500) {
        const errorText = await response.text();
        console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
        }
      }

      if (response.status === 404) {
        throw new Error(`Invoice details not found (404). Document: ${documentNumber}`);
      }

      if (response.status === 401) {
        throw new Error(`Authentication failed (401). Please check SAP credentials.`);
      }

      if (response.status >= 400) {
        const errorText = await response.text();
        console.log("📌 SAP Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
          console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP API error (${response.status}): ${errorText.slice(0, 200)}`);
        }
      }

      const data: SAPInvoiceResponse = await response.json();
      console.log('✅ SAP API Response data:', data);
      
      const invoiceDetails = data.InvoiceDetailsSet?.InvoiceDetails || [];
      console.log('📋 Invoice details extracted:', invoiceDetails);
      
      // Handle case where InvoiceDetails is a single object instead of array
      const invoiceDetailsArray = Array.isArray(invoiceDetails) ? invoiceDetails : [invoiceDetails];
      console.log('📋 Invoice details as array:', invoiceDetailsArray);
      
      if (invoiceDetailsArray.length === 0) {
        console.log('⚠️ No invoice details found in SAP response');
      }
      
      console.log(`🎉 Invoice details fetch completed successfully on attempt ${attempt + 1}`);
      return invoiceDetailsArray;
      
    } catch (error: any) {
      console.error(`📌 SAP Invoice Details Fetch Error (Attempt ${attempt + 1}):`, error);
      
      // Handle AbortError (timeout)
      if (error.name === 'AbortError') {
        console.log(`🔄 Invoice Details Timeout Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Request timeout. Please try again.');
        }
      }
      
      // Handle network errors
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        console.log(`🔄 Invoice Details Network Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
      }
      
      // If it's the last attempt, throw the error
      if (attempt === MAX_RETRIES) {
        console.error(`📌 SAP Invoice Details Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        throw error;
      }
      
      // Generic retry for other errors
      console.log(`🔄 Invoice Details Generic Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error("Unexpected error in SAP invoice details fetch");
};

const fetchSAPStatementOfAccount = async (documentNumber: string): Promise<SAPStatementOfAccount | null> => {
  // Standardized retry mechanism for SAP APIs
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [2000, 3000]; // 2s, 3s delays
  const TIMEOUTS = [20000, 25000, 20000]; // Progressive timeouts
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 SAP Statement Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
        documentNumber,
        attempt
      });

      // const credentials = await encodeSapCredentials();
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
      
      const url = `${SAP_STATEMENT_URL}?%24DocumentNumber=%27${documentNumber}%27&%24format=json`;
      console.log('🌐 SAP Statement API URL:', url);
      
      const currentTimeout = TIMEOUTS[attempt] || TIMEOUTS[TIMEOUTS.length - 1];
      console.log(`⏱️ Using timeout: ${currentTimeout}ms for attempt ${attempt + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), currentTimeout);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📡 SAP Statement API Response status:', response.status);
      console.log('📡 SAP Statement API Response headers:', response.headers);

      // Handle different response statuses with retry logic
      if (response.status === 500) {
        const errorText = await response.text();
        console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
        }
      }

      if (response.status === 404) {
        throw new Error(`Statement not found (404). Document: ${documentNumber}`);
      }

      if (response.status === 401) {
        throw new Error(`Authentication failed (401). Please check SAP credentials.`);
      }

      if (response.status >= 400) {
        const errorText = await response.text();
        console.log("📌 SAP Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
          console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP API error (${response.status}): ${errorText.slice(0, 200)}`);
        }
      }

      const data: SAPStatementResponse = await response.json();
      console.log('✅ SAP Statement API Response data:', data);
      
      const statementData = data.d;
      console.log('📋 Statement data extracted:', statementData);
      
      console.log(`🎉 Statement fetch completed successfully on attempt ${attempt + 1}`);
      return statementData;
      
    } catch (error: any) {
      console.error(`📌 SAP Statement Fetch Error (Attempt ${attempt + 1}):`, error);
      
      // Handle AbortError (timeout)
      if (error.name === 'AbortError') {
        console.log(`🔄 Statement Timeout Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Request timeout. Please try again.');
        }
      }
      
      // Handle network errors
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        console.log(`🔄 Statement Network Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
      }
      
      // If it's the last attempt, return null (this function returns null on error)
      if (attempt === MAX_RETRIES) {
        console.error(`📌 SAP Statement Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        return null;
      }
      
      // Generic retry for other errors
      console.log(`🔄 Statement Generic Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  return null;
};

const fetchSAPPaymentDetails = async (documentNumber: string): Promise<SAPPaymentDetail[]> => {
  // Standardized retry mechanism for SAP APIs
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [2000, 3000]; // 2s, 3s delays
  const TIMEOUTS = [20000, 25000, 20000]; // Progressive timeouts
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 SAP Payment Details Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
        documentNumber,
        attempt
      });

      // const credentials = await encodeSapCredentials();
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
      
      const url = `${SAP_PAYMENT_DETAILS_URL}?%24DocumentNumber=%27${documentNumber}%27`;
      console.log('🌐 SAP Payment Details API URL:', url);
      
      const currentTimeout = TIMEOUTS[attempt] || TIMEOUTS[TIMEOUTS.length - 1];
      console.log(`⏱️ Using timeout: ${currentTimeout}ms for attempt ${attempt + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), currentTimeout);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📡 SAP Payment Details API Response status:', response.status);
      console.log('📡 SAP Payment Details API Response headers:', response.headers);

      // Handle different response statuses with retry logic
      if (response.status === 500) {
        const errorText = await response.text();
        console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
        }
      }

      if (response.status === 404) {
        throw new Error(`Payment details not found (404). Document: ${documentNumber}`);
      }

      if (response.status === 401) {
        throw new Error(`Authentication failed (401). Please check SAP credentials.`);
      }

      if (response.status >= 400) {
        const errorText = await response.text();
        console.log("📌 SAP Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
          console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP API error (${response.status}): ${errorText.slice(0, 200)}`);
        }
      }

      const data: SAPPaymentDetailsResponse = await response.json();
      console.log('✅ SAP Payment Details API Response data:', data);
      
      const paymentDetails = data.PaymentDetailsSet?.PaymentDetails || [];
      console.log('📋 Payment details extracted:', paymentDetails);
      
      // Handle case where PaymentDetails is a single object instead of array
      const paymentDetailsArray = Array.isArray(paymentDetails) ? paymentDetails : [paymentDetails];
      console.log('📋 Payment details as array:', paymentDetailsArray);
      
      if (paymentDetailsArray.length === 0) {
        console.log('⚠️ No payment details found in SAP response');
      }
      
      console.log(`🎉 Payment details fetch completed successfully on attempt ${attempt + 1}`);
      return paymentDetailsArray;
      
    } catch (error: any) {
      console.error(`📌 SAP Payment Details Fetch Error (Attempt ${attempt + 1}):`, error);
      
      // Handle AbortError (timeout)
      if (error.name === 'AbortError') {
        console.log(`🔄 Payment Details Timeout Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Request timeout. Please try again.');
        }
      }
      
      // Handle network errors
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        console.log(`🔄 Payment Details Network Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
      }
      
      // If it's the last attempt, throw the error
      if (attempt === MAX_RETRIES) {
        console.error(`📌 SAP Payment Details Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        throw error;
      }
      
      // Generic retry for other errors
      console.log(`🔄 Payment Details Generic Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error("Unexpected error in SAP payment details fetch");
};

export const getSapDocumentList = createAsyncThunk(
  "user/getSapDocumentList",
  async ({ documentNumber, signal }: { documentNumber: string; signal?: AbortSignal }, { rejectWithValue }) => {
    const MAX_RETRIES = 3;
    const RETRY_DELAYS = [2000, 5000, 10000]; // Progressive delays: 2s, 5s, 10s
    const TIMEOUTS = [20000, 25000, 30000]; // Progressive timeouts: 20s, 25s, 30s
    
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`📌 SAP Document List Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
          documentNumber,
          attempt
        });

        const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
        const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?$DocumentNumber='${documentNumber}'`;

        console.log("🌐 SAP Document List URL:", url);
        console.log("🔑 Credentials (first 50 chars):", credentials.substring(0, 50));

        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log(`⏰ Document list request timeout after ${TIMEOUTS[attempt]}ms on attempt ${attempt + 1}`);
          controller.abort();
        }, TIMEOUTS[attempt]);

        // Combine external signal with timeout signal
        const combinedSignal = signal ? 
          (() => {
            const combinedController = new AbortController();
            signal.addEventListener('abort', () => combinedController.abort());
            controller.signal.addEventListener('abort', () => combinedController.abort());
            return combinedController.signal;
          })() : 
          controller.signal;

        const response = await fetch(url, {
          method: "GET",
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/json",
            "Cookie": "SAP_SESSIONID_RD1_300=bbjX3G3VsmKHhjYUIs4MYQugB82TtBHwgXcROYEGlFM%3d; sap-usercontext=sap-client=300"
          },
          signal: combinedSignal
        });

        // Clear timeout since request completed
        clearTimeout(timeoutId);

        console.log("📡 SAP Document List Response:", {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          ok: response.ok
        });

        // Handle different response statuses with retry logic
        if (response.status === 500) {
          const errorText = await response.text();
          console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
          
          if (attempt < MAX_RETRIES) {
            console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
            continue;
          } else {
            throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
          }
        }

        if (response.status === 404) {
          throw new Error(`Document list not found (404). Document: ${documentNumber}`);
        }

        if (response.status === 401) {
          throw new Error(`Authentication failed (401). Please check SAP credentials.`);
        }

        if (!response.ok) {
          const errorText = await response.text();
          console.log("📌 SAP Error Response:", errorText.slice(0, 500));
          
          if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
            console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
            continue;
          } else {
            throw new Error(`SAP API error (${response.status}): ${errorText.slice(0, 200)}`);
          }
        }

        const data = await response.json();
        console.log("✅ SAP Document List Success:", {
          documentNumber,
          attempt: attempt + 1,
          responseKeys: Object.keys(data),
          hasBookingDocumentListSet: !!data?.BookingDocumentListSet
        });

        // ✅ Extract correctly and handle Content field
        const documents = data?.BookingDocumentListSet?.BookingDocumentList;

        // Ensure it's always an array (sometimes backend sends single object)
        const normalizedDocs = Array.isArray(documents) ? documents : documents ? [documents] : [];

        // Process each document to handle Content field with base64 data
        const processedDocs = normalizedDocs.map((doc: any) => {
          if (doc.Content && typeof doc.Content === 'string') {
            console.log(`📄 Processing document with Content field:`, {
              documentNumber: doc.SalesDocument,
              documentType: doc.DocumentType,
              contentLength: doc.Content.length,
              contentPreview: doc.Content.substring(0, 100) + '...'
            });

            // Validate base64 content size
            const estimatedOriginalSize = (doc.Content.length * 3) / 4;
            const sizeInMB = estimatedOriginalSize / (1024 * 1024);
            
            console.log(`📊 Document size analysis:`, {
              base64Length: doc.Content.length,
              estimatedOriginalSize: Math.round(estimatedOriginalSize),
              sizeInMB: sizeInMB.toFixed(2)
            });

            // If content is too large, we might want to handle it differently
            if (sizeInMB > 5) { // 5MB threshold
              console.warn(`⚠️ Large document detected (${sizeInMB.toFixed(2)}MB):`, {
                documentNumber: doc.SalesDocument,
                documentType: doc.DocumentType
              });
            }

            // Return the document with processed content
            return {
              ...doc,
              hasContent: true,
              contentSize: doc.Content.length,
              estimatedFileSize: Math.round(estimatedOriginalSize)
            };
          }

          return {
            ...doc,
            hasContent: false
          };
        });

        console.log(`📋 Processed ${processedDocs.length} documents:`, 
          processedDocs.map(doc => ({
            documentNumber: doc.SalesDocument,
            documentType: doc.DocumentType,
            hasContent: doc.hasContent,
            contentSize: doc.contentSize
          }))
        );

        // Return the data with processed documents
        return {
          ...data,
          BookingDocumentListSet: {
            ...data.BookingDocumentListSet,
            BookingDocumentList: processedDocs
          },
          processedAt: new Date().toISOString(),
          totalDocuments: processedDocs.length,
          documentsWithContent: processedDocs.filter(doc => doc.hasContent).length
        };

      } catch (error: any) {
        console.error(`📌 SAP Document List Fetch Error (Attempt ${attempt + 1}):`, error);
        
        // Handle abort/timeout errors
        if (error.name === 'AbortError' || error.message?.includes('aborted')) {
          console.log(`📌 Document list request was aborted on attempt ${attempt + 1}`);
          return rejectWithValue("Request was cancelled");
        }
        
        // If it's the last attempt, throw the error
        if (attempt === MAX_RETRIES) {
          console.error(`📌 SAP Document List Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
          return rejectWithValue(error.message || "Failed to fetch SAP document list after multiple attempts");
        }
        
        // For network errors, timeouts, or connection issues, retry with progressive delay
        if (error.message?.includes("timeout") || 
            error.message?.includes("network") || 
            error.message?.includes("fetch") ||
            error.message?.includes("Failed to fetch") ||
            error.message?.includes("Connection") ||
            error.message?.includes("ECONNRESET") ||
            error.message?.includes("ENOTFOUND") ||
            error.message?.includes("ETIMEDOUT")) {
          console.log(`🔄 Network/Connection Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        }
        
        // For other errors, don't retry
        throw error;
      }
    }
    
    // This should never be reached, but just in case
    return rejectWithValue("Unexpected error in SAP document list fetch");
  }
);

export const getSapDocument = createAsyncThunk(
  "user/getSapDocument",
  async (
    { documentNumber, documentType, signal }: { documentNumber: string; documentType: string; signal?: AbortSignal },
    { rejectWithValue }
  ) => {
    const MAX_RETRIES = 3;
    const RETRY_DELAYS = [2000, 5000, 10000]; // Progressive delays: 2s, 5s, 10s
    const TIMEOUTS = [25000, 30000, 35000]; // Progressive timeouts: 25s, 30s, 35s
    
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`📌 SAP Document Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
          documentNumber,
          documentType,
          attempt
        });

        // Test credentials match
        testSAPCredentials();
        
        // Force credential verification
        const expectedCredentials = "c2ItZjM5NDViYjctZWFkZi00YjY0LWJiYzQtYTNjY2I0NzE3M2I1IWI0MDUyMjd8aXQtcnQtcmFta3ktdGVzdC10eWR1eTh1aSFiMTgyNzIyOmM0Y2I4MDEzLWQwM2MtNGFjMy05YWVlLTUzZDQ3MzZkNGQ0ZSRtaGUyU2d5WDZRdGx4Sk1YNHBfZ0RKaEFKTGxONVpKNW4wY2pEYXVIZHlBPQ==";
        const generatedCredentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
        console.log("🔧 CREDENTIAL VERIFICATION:", {
          match: generatedCredentials === expectedCredentials,
          generated: generatedCredentials.substring(0, 50),
          expected: expectedCredentials.substring(0, 50)
        });

        const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
        // Use exact same URL format as working curl
        const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?%24DocumentNumber=%27${documentNumber}%27&DocumentType=%27${documentType}%27&BookingID=%27%27`;
        
        console.log("🔧 FORCE RELOAD CHECK - New URL format:", url);

        console.log("🌐 SAP URL:", url);
        console.log("🔑 Credentials (first 50 chars):", credentials.substring(0, 50));
        console.log("🔍 Testing with exact curl parameters:", {
          documentNumber,
          documentType,
          url,
          credentialsLength: credentials.length
        });

        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log(`⏰ Request timeout after ${TIMEOUTS[attempt]}ms on attempt ${attempt + 1}`);
          controller.abort();
        }, TIMEOUTS[attempt]);

        // Combine external signal with timeout signal
        const combinedSignal = signal ? 
          (() => {
            const combinedController = new AbortController();
            signal.addEventListener('abort', () => combinedController.abort());
            controller.signal.addEventListener('abort', () => combinedController.abort());
            return combinedController.signal;
          })() : 
          controller.signal;

        // Use regular fetch to get JSON response with Content field containing base64
        console.log("🧪 Using regular fetch to get JSON response with Content field...");
        const fetchResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Cookie': 'JSESSIONID=36918DF235FAC2AAF3D0AA11ABC75067; __VCAP_ID__=f1c8acfc-3a79-47ff-5350-badc; SAP_SESSIONID_RD1_300=Dk0OON5UnmBV6LRMLowuh5KpFauT4hHwk0sROYEGlFM%3d; sap-usercontext=sap-client=300'
          },
          signal: combinedSignal
        });

        // Clear timeout since request completed
        clearTimeout(timeoutId);
        
        console.log("📡 SAP Document Response:", {
          status: fetchResponse.status,
          statusText: fetchResponse.statusText,
          headers: Object.fromEntries(fetchResponse.headers.entries()),
          ok: fetchResponse.ok
        });

        const headers = Object.fromEntries(fetchResponse.headers.entries());
        const contentType = headers["content-type"] || "";
        const status = fetchResponse.status;

        console.log("📌 SAP Response:", {
          status,
          contentType,
          headers: Object.keys(headers),
          attempt: attempt + 1
        });

        // Handle different response statuses
        if (status === 500) {
          const rawText = await fetchResponse.text();
          console.log("📌 SAP 500 Error Response:", rawText.slice(0, 500));
          
          if (attempt < MAX_RETRIES) {
            console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
            continue;
          } else {
            throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${rawText.slice(0, 200)}`);
          }
        }

        if (status === 404) {
          throw new Error(`Document not found (404). Document: ${documentNumber}, Type: ${documentType}`);
        }

        if (status === 401) {
          throw new Error(`Authentication failed (401). Please check SAP credentials.`);
        }

        if (status >= 400) {
          const rawText = await fetchResponse.text();
          console.log("📌 SAP Error Response:", rawText.slice(0, 500));
          throw new Error(`SAP API error (${status}): ${rawText.slice(0, 200)}`);
        }

        // Parse JSON response
        const responseData = await fetchResponse.json();
        console.log("📄 SAP JSON Response:", {
          hasD: !!responseData.d,
          hasContent: !!responseData.d?.Content,
          fileName: responseData.d?.FileName,
          fileType: responseData.d?.FileType,
          salesDocument: responseData.d?.SalesDocument,
          documentType: responseData.d?.DocumentType,
          contentLength: responseData.d?.Content?.length || 0
        });

        // Extract base64 content from the JSON response
        const base64Data = responseData.d?.Content;
        
        // Validate base64 content
        if (!base64Data || typeof base64Data !== 'string' || base64Data.length < 100) {
          console.log("📌 Invalid or missing Content field, creating fallback PDF");
          const fallbackPDF = createFallbackPDF(
            documentNumber, 
            documentType, 
            `Document content not available in response`
          );
          return { pdfBase64: fallbackPDF, documentNumber, documentType, isFallback: true };
        }

        // Validate that it's base64 content (basic check)
        try {
          // Try to decode a small portion to verify it's valid base64
          const testDecode = atob(base64Data.substring(0, 100));
          console.log("✅ Base64 content validation successful");
        } catch (base64Error) {
          console.log("📌 Invalid base64 content, creating fallback PDF");
          const fallbackPDF = createFallbackPDF(
            documentNumber, 
            documentType, 
            `Invalid base64 content received`
          );
          return { pdfBase64: fallbackPDF, documentNumber, documentType, isFallback: true };
        }

        console.log("✅ SAP Document Success:", {
          documentNumber,
          documentType,
          base64Length: base64Data.length,
          fileName: responseData.d?.FileName,
          attempt: attempt + 1
        });

        return { 
          pdfBase64: base64Data, 
          documentNumber, 
          documentType, 
          fileName: responseData.d?.FileName,
          isFallback: false 
        };

      } catch (error: any) {
        console.error(`📌 SAP Fetch Error (Attempt ${attempt + 1}):`, error);
        
        // Handle abort/timeout errors
        if (error.name === 'AbortError' || error.message?.includes('aborted')) {
          console.log(`📌 Request was aborted on attempt ${attempt + 1}`);
          return rejectWithValue("Request was cancelled");
        }
        
        // If it's the last attempt, throw the error
        if (attempt === MAX_RETRIES) {
          console.error(`📌 SAP Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
          return rejectWithValue(error.message || "Failed to fetch SAP document after multiple attempts");
        }
        
        // For network errors, timeouts, or connection issues, retry with progressive delay
        if (error.message?.includes("timeout") || 
            error.message?.includes("network") || 
            error.message?.includes("fetch") ||
            error.message?.includes("Failed to fetch") ||
            error.message?.includes("Connection") ||
            error.message?.includes("ECONNRESET") ||
            error.message?.includes("ENOTFOUND") ||
            error.message?.includes("ETIMEDOUT")) {
          console.log(`🔄 Network/Connection Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        }
        
        // For other errors, don't retry
        throw error;
      }
    }
    
    // This should never be reached, but just in case
    return rejectWithValue("Unexpected error in SAP document fetch");
  }
);


export const getStatementAccount = createAsyncThunk(
  "user/getStatementAccount",
  async (documentNumber: string, { rejectWithValue }) => {
    try {
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/StatementOfAccount?$DocumentNumber='${documentNumber}'&$format=json`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`SAP API error: ${response.status} - ${errorText}`);
      }

      // 👇 correct body parsing
      const data = await response.json();
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch SAP documents");
    }
  }
);


// Calculate status based on UnPaidAmount and Amount
const calculateStatus = (unpaidAmount: string, amount: string, daysOverdue: number): string => {
  const unpaid = parseFloat(unpaidAmount);
  const total = parseFloat(amount);
  
  // If overdue, status should be "Overdue" regardless of payment status
  if (daysOverdue > 0) return 'Overdue';
  
  if (unpaid === 0) return 'Paid';
  if (unpaid === total) return 'Unpaid';
  if (unpaid > 0 && unpaid < total) return 'Partially Paid';
  return 'Unknown';
};

// Utility function to format date from YYYYMMDD to DD/MM/YYYY
const formatDate = (dateString: string): string => {
  if (!dateString || dateString === '00000000') return 'N/A';
  
  try {
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    return `${day}/${month}/${year}`;
  } catch (error) {
    return 'N/A';
  }
};

// Calculate days overdue
const calculateDaysOverdue = (dueDate: string, unpaidAmount: string): number => {
  if (!dueDate || dueDate === '00000000' || parseFloat(unpaidAmount) === 0) {
    return 0;
  }

  try {
    const year = parseInt(dueDate.substring(0, 4));
    const month = parseInt(dueDate.substring(4, 6)) - 1; // Month is 0-indexed
    const day = parseInt(dueDate.substring(6, 8));
    
    const dueDateObj = new Date(year, month, day);
    const today = new Date();
    
    const diffTime = today.getTime() - dueDateObj.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
  } catch (error) {
    console.error('Error calculating days overdue:', error);
    return 0;
  }
};

// Map SAP invoice to target structure
const mapSAPInvoiceToTarget = (sapInvoice: SAPInvoiceDetail) => {
  console.log('🔧 Mapping SAP invoice:', sapInvoice);
  
  const daysOverdue = calculateDaysOverdue(sapInvoice.DueDate, sapInvoice.UnPaidAmount);
  console.log('📅 Days overdue calculated:', daysOverdue);
  
  const status = calculateStatus(sapInvoice.UnPaidAmount, sapInvoice.Amount, daysOverdue);
  console.log('🏷️ Status calculated:', status);
  
  const result = {
    unpaid_amount: `₹${sapInvoice.UnPaidAmount}`,
    title: sapInvoice.Description,
    tds_submission: null,
    status: [status],
    receipt_no: sapInvoice.ReceiptNo,
    payment_date: formatDate(sapInvoice.PaymentDate),
    invoice_no: sapInvoice.InvoiceID,
    invoice_date: formatDate(sapInvoice.DueDate),
    document_url: "",
    days_overdue: daysOverdue,
    amount: `₹${sapInvoice.Amount}`,
    actions: {
      view_tds: true,
      view_invoice: true
    }
  };
  
  console.log('✅ Mapped result:', result);
  return result;
};

// Helper function to validate PDF blob
const validatePDFBlob = async (blob: Blob): Promise<void> => {
  if (!blob || blob.size === 0) {
    throw new Error('PDF document is empty or not available');
  }
  
  if (blob.size < 100) { // PDF files are typically larger than 100 bytes
    console.warn('⚠️ PDF blob seems too small, might be empty or invalid');
    // Check if it's actually a PDF by reading the first few bytes
    const arrayBuffer = await blob.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const header = String.fromCharCode.apply(null, Array.from(uint8Array.slice(0, 4)));
    
    if (header !== '%PDF') {
      throw new Error('Invalid PDF document received');
    }
  }
};

// Utility function to fetch PDF document from SAP
const fetchPDFDocument = async (documentNumber: string, documentType: string = 'INV'): Promise<Blob> => {
  // Standardized retry mechanism for SAP APIs
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [2000, 3000]; // 2s, 3s delays
  const TIMEOUTS = [25000, 30000, 25000]; // Progressive timeouts for PDF files
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 SAP PDF Document Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
        documentNumber,
        documentType,
        attempt
      });

      // Validate input parameters
      if (!documentNumber || documentNumber.trim() === '') {
        throw new Error('Document number is required');
      }
      
      if (!documentType || documentType.trim() === '') {
        throw new Error('Document type is required');
      }
      
      console.log('🔍 Starting PDF API call for document:', documentNumber, 'type:', documentType);
    const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
      
      const url = `${SAP_PDF_BASE_URL}/BookingDocuments?%24DocumentNumber=%27${documentNumber}%27&DocumentType=%27${documentType}%27&BookingID=''`;
      console.log('🌐 PDF API URL:', url);
      
      const currentTimeout = TIMEOUTS[attempt] || TIMEOUTS[TIMEOUTS.length - 1];
      console.log(`⏱️ Using timeout: ${currentTimeout}ms for attempt ${attempt + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), currentTimeout);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('📡 PDF API Response status:', response.status);
      console.log('📡 PDF API Response headers:', response.headers);

      // Handle different response statuses with retry logic
      if (response.status === 500) {
        const errorText = await response.text();
        console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
        }
      }

      if (response.status === 404) {
        throw new Error('PDF document not found. Please check the document number and type.');
      }

      if (response.status === 401) {
        throw new Error('Authentication failed. Please try again later.');
      }

      if (response.status >= 400) {
        const errorText = await response.text();
        console.log("📌 SAP Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
          console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`PDF API error: ${response.status} - ${errorText}`);
        }
      }

      // Check if response is JSON (new API format) or direct PDF blob (old format)
      const contentType = response.headers.get('content-type') || '';
      console.log('📄 Response content-type:', contentType);

      if (contentType.includes('application/json')) {
        console.log('📄 Detected JSON response - new API format');
        
        // Parse JSON response to get media_src URL
        const jsonResponse = await response.json();
        console.log('📄 JSON response:', jsonResponse);
        
        const mediaSrc = jsonResponse?.d?.__metadata?.media_src;
        const content = jsonResponse?.d?.Content;
        
        console.log('📄 Media src URL:', mediaSrc);
        console.log('📄 Content field:', content ? 'Present' : 'Empty');
        
        if (content && content.trim() !== '') {
          // If Content field has base64 data, create a simple blob from string
          console.log('📄 Using base64 content from Content field');
          const base64Data = content;
          
          try {
            // Create a simple blob that works in React Native
            const blob = new Blob([base64Data], { type: 'application/pdf;base64' } as any);
            
            console.log('✅ PDF blob created from base64, size:', blob.size, 'bytes');
            console.log(`🎉 PDF document fetch completed successfully on attempt ${attempt + 1}`);
            return blob;
          } catch (blobError) {
            console.warn('⚠️ Failed to create blob from base64, falling back to media_src');
            console.warn('Blob creation error:', blobError);
            // Fall through to media_src approach
          }
        }
        
        if (mediaSrc) {
          // If no Content but media_src is available, fetch PDF from URL
          console.log('📄 Fetching PDF from media_src URL:', mediaSrc);
          
          const pdfResponse = await fetch(mediaSrc, {
            method: 'GET',
            headers: {
              'Authorization': `Basic ${credentials}`,
            },
          });
          
          if (!pdfResponse.ok) {
            throw new Error(`Failed to fetch PDF from media_src: ${pdfResponse.status}`);
          }
          
          const blob = await pdfResponse.blob();
          console.log('✅ PDF blob fetched from media_src, size:', blob.size, 'bytes');
          await validatePDFBlob(blob);
          console.log(`🎉 PDF document fetch completed successfully on attempt ${attempt + 1}`);
          return blob;
        } else {
          throw new Error('No PDF content or media_src URL found in response');
        }
      } else {
        console.log('📄 Detected direct PDF blob response - old API format');
        
        // Handle direct PDF blob response (backward compatibility)
        const blob = await response.blob();
        console.log('✅ PDF blob received directly, size:', blob.size, 'bytes');
        await validatePDFBlob(blob);
        console.log(`🎉 PDF document fetch completed successfully on attempt ${attempt + 1}`);
        return blob;
      }
      
    } catch (error: any) {
      console.error(`📌 SAP PDF Document Fetch Error (Attempt ${attempt + 1}):`, error);
      
      // Handle AbortError (timeout)
      if (error.name === 'AbortError') {
        console.log(`🔄 PDF Document Timeout Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Request timeout. Please try again.');
        }
      }
      
      // Handle network errors
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        console.log(`🔄 PDF Document Network Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
      }
      
      // If it's the last attempt, throw the error
      if (attempt === MAX_RETRIES) {
        console.error(`📌 SAP PDF Document Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        throw error;
      }
      
      // Generic retry for other errors
      console.log(`🔄 PDF Document Generic Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error("Unexpected error in SAP PDF document fetch");
};

// New utility function to fetch payment document PDFs using BookingDocuments endpoint
const fetchPaymentDocumentPDF = async (receiptNo: string, documentType: string = 'REC', bookingId: string): Promise<Blob> => {
  // Standardized retry mechanism for SAP APIs
  const MAX_RETRIES = 2;
  const RETRY_DELAYS = [2000, 3000]; // 2s, 3s delays
  const TIMEOUTS = [25000, 30000, 25000]; // Progressive timeouts for PDF files
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`📌 SAP Payment PDF Document Fetch - Attempt ${attempt + 1}/${MAX_RETRIES + 1}`, {
        receiptNo,
        documentType,
        bookingId,
        attempt
      });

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
      
      console.log('🔍 Starting Payment PDF API call for receipt:', receiptNo, 'type:', documentType, 'booking:', bookingId);
    const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
      
      // Use the new BookingDocuments endpoint with ReceiptNo as DocumentNumber
      const url = `${SAP_BOOKING_DOCUMENTS_URL}?%24DocumentNumber=%27${receiptNo}%27&DocumentType=%27${documentType}%27&BookingID=%27${bookingId}%27`;
      console.log('🌐 Payment PDF API URL:', url);
      
      const currentTimeout = TIMEOUTS[attempt] || TIMEOUTS[TIMEOUTS.length - 1];
      console.log(`⏱️ Using timeout: ${currentTimeout}ms for attempt ${attempt + 1}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), currentTimeout);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Cookie': 'SAP_SESSIONID_RD1_300=0d7XghvdV4sWoTdyJr2uqUjUcduThBHwr2kROYEGlFM%3d; sap-usercontext=sap-client=300'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      console.log('📡 Payment PDF API Response status:', response.status);
      console.log('📡 Payment PDF API Response headers:', response.headers);

      // Handle different response statuses with retry logic
      if (response.status === 500) {
        const errorText = await response.text();
        console.log("📌 SAP 500 Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES) {
          console.log(`🔄 SAP 500 Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP server error (500) after ${MAX_RETRIES + 1} attempts. Server message: ${errorText.slice(0, 200)}`);
        }
      }

      if (response.status === 404) {
        throw new Error(`Payment document not found (404). Receipt: ${receiptNo}, Booking: ${bookingId}`);
      }

      if (response.status === 401) {
        throw new Error(`Authentication failed (401). Please check SAP credentials.`);
      }

      if (response.status >= 400) {
        const errorText = await response.text();
        console.log("📌 SAP Error Response:", errorText.slice(0, 500));
        
        if (attempt < MAX_RETRIES && (response.status >= 500 || response.status === 429)) {
          console.log(`🔄 SAP Error ${response.status} - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error(`SAP API error (${response.status}): ${errorText.slice(0, 200)}`);
        }
      }

    // Check if response is JSON (new API format) or direct PDF blob (old format)
    const contentType = response.headers.get('content-type') || '';
    console.log('📄 Payment PDF Response content-type:', contentType);

    if (contentType.includes('application/json')) {
      console.log('📄 Detected JSON response - new payment API format');
      
      // Parse JSON response to get media_src URL
      const jsonResponse = await response.json();
      console.log('📄 Payment JSON response:', jsonResponse);
      
      const mediaSrc = jsonResponse?.d?.__metadata?.media_src;
      const content = jsonResponse?.d?.Content;
      
      console.log('📄 Payment Media src URL:', mediaSrc);
      console.log('📄 Payment Content field:', content ? 'Present' : 'Empty');
      
      if (content && content.trim() !== '') {
        // If Content field has base64 data, create a simple blob from string
        console.log('📄 Using base64 content from Payment Content field');
        const base64Data = content;
        
        try {
          // Create a simple blob that works in React Native
          const blob = new Blob([base64Data], { type: 'application/pdf;base64' } as any);
          
          console.log('✅ Payment PDF blob created from base64, size:', blob.size, 'bytes');
          return blob;
        } catch (blobError) {
          console.warn('⚠️ Failed to create payment blob from base64, falling back to media_src');
          console.warn('Payment blob creation error:', blobError);
          // Fall through to media_src approach
        }
      }
      
      if (mediaSrc) {
        // If no Content but media_src is available, fetch PDF from URL
        console.log('📄 Fetching payment PDF from media_src URL:', mediaSrc);
        
        const pdfResponse = await fetch(mediaSrc, {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${credentials}`,
          },
        });
        
        if (!pdfResponse.ok) {
          throw new Error(`Failed to fetch payment PDF from media_src: ${pdfResponse.status}`);
        }
        
        const blob = await pdfResponse.blob();
        console.log('✅ Payment PDF blob fetched from media_src, size:', blob.size, 'bytes');
        await validatePDFBlob(blob);
        return blob;
      } else {
        throw new Error('No payment PDF content or media_src URL found in response');
      }
    } else {
      console.log('📄 Detected direct payment PDF blob response - old API format');
      
      // Handle direct PDF blob response (backward compatibility)
      const blob = await response.blob();
      console.log('✅ Payment PDF blob received directly, size:', blob.size, 'bytes');
      await validatePDFBlob(blob);
      console.log(`🎉 Payment PDF fetch completed successfully on attempt ${attempt + 1}`);
      return blob;
    }
      
    } catch (error: any) {
      console.error(`📌 SAP Payment PDF Document Fetch Error (Attempt ${attempt + 1}):`, error);
      
      // Handle AbortError (timeout)
      if (error.name === 'AbortError') {
        console.log(`🔄 Payment PDF Timeout Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Request timeout. Please try again.');
        }
      }
      
      // Handle network errors
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        console.log(`🔄 Payment PDF Network Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
          continue;
        } else {
          throw new Error('Network error. Please check your internet connection and try again.');
        }
      }
      
      // If it's the last attempt, throw the error
      if (attempt === MAX_RETRIES) {
        console.error(`📌 SAP Payment PDF Document Fetch Failed after ${MAX_RETRIES + 1} attempts:`, error.message);
        throw error;
      }
      
      // Generic retry for other errors
      console.log(`🔄 Payment PDF Generic Error - Retrying in ${RETRY_DELAYS[attempt]}ms...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
      continue;
    }
  }
  
  // This should never be reached, but just in case
  throw new Error("Unexpected error in SAP payment PDF document fetch");
};

// Thunk to fetch PDF document
export const fetchInvoicePDF = createAsyncThunk<
  Blob,
  {documentNumber: string; documentType?: string},
  {rejectValue: any}
>(`${USER}/fetchInvoicePDF`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting fetchInvoicePDF with params:', params);
    const blob = await fetchPDFDocument(params.documentNumber, params.documentType || 'INV');
    return blob;
  } catch (error: any) {
    console.error('Error in fetchInvoicePDF:', error);
    return rejectWithValue(error);
  }
});

// New thunk to fetch payment document PDFs using BookingDocuments endpoint
export const fetchPaymentPDF = createAsyncThunk<
  Blob,
  {receiptNo: string; documentType?: string; bookingId: string},
  {rejectValue: any}
>(`${USER}/fetchPaymentPDF`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting fetchPaymentPDF with params:', params);
    const blob = await fetchPaymentDocumentPDF(
      params.receiptNo, 
      params.documentType || 'REC', 
      params.bookingId
    );
    return blob;
  } catch (error: any) {
    console.error('Error in fetchPaymentPDF:', error);
    return rejectWithValue(error);
  }
});

export interface GetUserDetailsParams {
  user_email: string;
}

export interface DashboardRequestParams {
  user_email: string;
}
export interface BookingRequestParams {
  userEmail: string;
}
export interface BookingRequestParams1 {
  userEmail: string;
  bookingId: string;
}

export interface ProjectUpdateReqParam {
  projectName: string;
}
export interface EventRequestParams {
  eventId: string;
  userEmail: string;
}
export interface VisitRequestParams {
  visitId: string;
  userEmail: string;
}
export interface ScheduleVisitParams {
  property_id: string;
  visit_date: string;
  visit_time: string;
  visit_type: string;
  visit_details: string;
  visitor_Email: string;
}
export interface RescheduleVisitParams {
  visitId: string;
  visit_Date: string;
  Visit_Time: string;
  reasonReschedule: string;
  visit_Detail: string;
}

export interface VisitCancelParams {
  visitId: string;
  reason_Cancellation: string;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  customerData?: {
    matchedUser?: {
      Email?: string;
      Name?: string;
      Phone?: string;
    };
    customerValidate?: string;
    otp?: string;
  };
}

export interface UserFacingIssue {
  message: string;
}

export interface DashboardData {}
export interface Projects {}
export interface ProjectsParams {userEmail:string}
export interface BookingList {}
export interface BookingDetails {
  booking_data?: {
    project?: string;
    payment_plan?: {
      payment_list?: Array<any>;
      payment_summary?: {
        total?: string;
        amount_due?: string;
        amount_paid?: string;
      };
    };
    documents?: Array<{
      document_title?: string;
      document_url?: string;
    }>;
    booking_id?: string;
    booking_details?: {
      booking_date?: string;
      number_of_car_parks?: string;
      flat_or_villa?: string;
      property_value_gst_excluded?: string;
      tower_block_villa?: string;
      other_charges_gst_excluded?: string;
      unit_type?: string;
      maintenance?: string;
      unit_number?: string;
      corpus_fund?: string;
      square_feet?: string;
      legal_documnetation_charges?: string;
    };
    applicants?: Array<{
      role?: string;
      name?: string;
    }>;
    project_image_url?: string;
    unit_image_url?: string;
  };
  bookings?: Array<any>;
}
export interface Events {}
// FAQ API Types
export interface FaqQuestion {
  question: string;
  answer: string;
}

export interface FaqCategory {
  [category: string]: FaqQuestion[];
}

export interface Faqs {
  faqCategories: FaqCategory;
}
export interface Visits {}

// Visits API Types
export interface Visit {
  visit_time: string;
  visit_id: string;
  visit_day: string | null;
  visit_date: string;
  status: string;
  property_name: string;
  crm_person: string;
  address: string;
}

export interface VisitGroup {
  upcoming: Visit[];
  completed: Visit[];
  cancelled: Visit[];
}

export interface VisitsData {
  visits: VisitGroup;
}

export interface CurrentVisitInfo {
  visit_time: string;
  visit_id: string;
  visit_date: string;
  visit_completed_time: string;
  visit_completed_date: string;
  visit_cancelled_time: string;
  visit_cancelled_date: string;
  status: string;
  remarks: string;
  crm_person: string;
}

export interface CurrentVisitUnitDetails {
  unit_number: string;
  type: string;
  super_built_up_area: string;
  customer_id: string | null;
}

export interface CurrentVisitDetails {
  visit_info: CurrentVisitInfo;
  unit_details: CurrentVisitUnitDetails;
  property_name: string;
  location: {
    longitude: string;
    latitude: string;
  };
  booking_id: string;
}

export interface CurrentVisit {
  visit_details: CurrentVisitDetails;
}

export interface VisitsResponse {
  visits: VisitsData;
  current_visit: CurrentVisit;
}

// ✅ Get OTP (User Login)
export const getOtp = createAsyncThunk<
  UserInfo, // Returned value
  GetUserDetailsParams, // Params passed in
  {rejectValue: any} // Error type
>(`${USER}/getOtp`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/userLogin?userEmail=${params.user_email}`,
    );
    return response.data as UserInfo;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Post issue user is facing during login
export const postFaceIssue = createAsyncThunk<
  UserFacingIssue,       // ✅ Returned value type
  { email: string; phone: string; description: string }, 
  { rejectValue: any }
>(
  `${USER}/postFaceIssue`,
  async (params, { rejectWithValue }) => {
    try {
      const response = await SF_APIS.post(`apexrest/userLogin`, params);
      return response.data as UserFacingIssue;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);


export const getDashboardData = createAsyncThunk<
  DashboardData, 
  DashboardRequestParams, 
  {rejectValue: any}
>(`${USER}/getDashboardData`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/dashBoardDetails?userEmail=${params.user_email}`,
    );
    return response.data as DashboardData;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Projects List
export const getProjects = createAsyncThunk<
  Projects, // Returned value
  ProjectsParams,
  {rejectValue: any}
>(`${USER}/getProjects`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/projects?userEmail=${params.userEmail}`,
    );
    return response.data as Projects;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Project Updates
export const getProjectUpdates = createAsyncThunk<
  Projects, // Returned value
  ProjectUpdateReqParam,
  {rejectValue: any}
>(`${USER}/getProjectUpdates`, async (params, {rejectWithValue}) => {
  try {
    console.log('params',params)
    const response = await SF_APIS.get(
      `apexrest/projectUpdates?projectName=${params.projectName}`,
    );
    return response.data as Projects;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Booking List
export const getBookingList = createAsyncThunk<
  BookingList, // Returned value
  BookingRequestParams, //req param
  {rejectValue: any}
>(`${USER}/getBookings`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/bookingDetails?userEmail=${params?.userEmail}`,
    );
    return response.data as BookingList;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

export const getBookingListDetails = createAsyncThunk<
  BookingDetails,
  BookingRequestParams1,
  {rejectValue: any}
>(`${USER}/getBookingDetails`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/bookingDetails?userEmail=${params?.userEmail}&bookingId=${params?.bookingId}`,
    );
    return response.data as BookingDetails;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Events List
export const getEvents = createAsyncThunk<
  EventsResponse, // Returned value
  void,
  {rejectValue: any}
>(`${USER}/getEvents`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/events`);
    console.log('getEvents res', response);
    return response.data as EventsResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
// ✅ Register Events
export const registerEvent = createAsyncThunk<
  Events, // Returned value
  EventRequestParams,
  {rejectValue: any}
>(`${USER}/registerEvent`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.post(`apexrest/events`, params);
    return response.data as Events;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Faqs
export const getFaqs = createAsyncThunk<
  Faqs, // Returned value
  {rejectValue: any}
>(`${USER}/Faqs`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/faqDetails?`);
    return response.data as Faqs;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

export const getVisits = createAsyncThunk<
  Visits, // Returned value
  VisitRequestParams,
  {rejectValue: any}
>(`${USER}/visits`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/visits?userEmail=${params?.userEmail}&visitId=${params?.visitId}`,
    );
    return response.data as Visits;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
// Cancel Visit
export const cancelVisit = createAsyncThunk<
  Visits, // Returned value
  VisitCancelParams,
  {rejectValue: any}
>(`${USER}/cancelVisit`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.patch(`apexrest/visits`, params);
    return response.data as Visits;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

export const scheduleVisit = createAsyncThunk<
  Visits, // Returned value
  ScheduleVisitParams,
  {rejectValue: any}
>(`${USER}/scheduleVisit`, async (params, {rejectWithValue}) => {
  try {
    console.log('scheduleparams==========', params);
    const response = await SF_APIS.post(`apexrest/visits`, params);
    return response.data as Visits;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
export const reScheduleVisit = createAsyncThunk<
  Visits, // Returned value
  RescheduleVisitParams,
  {rejectValue: any}
>(`${USER}/resScheduleVisit`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.patch(`apexrest/visits`, params);
    return response.data as Visits;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Referrals API Types
export interface Referral {
  status: string;
  referral_id: string;
  phone: string;
  email: string | null;
  property_name: string;
  name: string;
}

export interface ReferralsResponse {
  project_names: string[];
  referrals: Referral[];
}

export interface InvoiceResponse {
  invoices: Array<{
    details: {
      status_filters: string[];
      project_name: string;
      payment_gateway_note: string;
      invoices: Array<{
        unpaid_amount: string;
        title: string;
        tds_submission: string | null;
        status: string[];
        receipt_no: string;
        payment_date: string;
        invoice_no: string;
        invoice_date: string;
        document_url: string;
        days_overdue: number;
        amount: string;
        actions: {
          view_tds: boolean;
          view_invoice: boolean;
        };
      }>;
      filter_period: string;
      booking_id: string;
    };
    UpdatedInvoice: Array<{
      SapId: string;
      ProjectName: string;
      BookingId: string;
    }>;
  }>;
}
export interface BlogsResponse {
  Blogs: [];
}

export interface ServicesResponse {
  Services: [];
}

export interface DocumentResponse {
  Documents: [];
}

// ✅ Get Referrals List
export const getReferrals = createAsyncThunk<
  ReferralsResponse,
  {userEmail: string; filter?: string},
  {rejectValue: any}
>(`${USER}/getReferrals`, async (params, {rejectWithValue}) => {
  try {
    const filterParam = params.filter ? `&monthFilter=${params.filter}` : '';
    const response = await SF_APIS.get(
      `apexrest/referalDetails?userEmail=${params.userEmail}${filterParam}`,
    );
    return response.data as ReferralsResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Events API Types
export interface Event {
  title: string;
  startDate: string;
  start_time: string;
  location: string;
  id: string;
  end_time: string;
  description: string;
  banner_image: string;
}

export interface EventsResponse {
  events: Event[];
}

// Add Case (Support) API Types
export interface AddCaseRequest {
  supportCategory: string;
  supportSubject: string;
  supportDescription: string;
  userEmail: string;
}

export interface AddCaseResponse {
  message: string; // e.g., "Case created successfully with Id: ..."
}

// ✅ Add Case (Support)
export const addCase = createAsyncThunk<
  AddCaseResponse,
  AddCaseRequest,
  {rejectValue: any}
>(`${USER}/addCase`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.post('apexrest/services', params);
    return {message: response.data} as AddCaseResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Create Referral Lead API Types
export interface CreateReferralLeadRequest {
  propertyName: string;
  LeadName: string;
  phone: string;
  userEmail: string;
  // company: string;
}

export interface CreateReferralLeadResponse {
  leadId?: string;
  message: string;
}

// ✅ Create Referral Lead
export const createReferralLead = createAsyncThunk<
  CreateReferralLeadResponse,
  CreateReferralLeadRequest,
  {rejectValue: any}
>(`${USER}/createReferralLead`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.post('apexrest/referalDetails', params);
    return response.data as CreateReferralLeadResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Support API Types
export interface Complaint {
  type: string;
  status: string;
  rating_option: boolean;
  id: string;
  description: string | null;
  created_date: string;
  caseId: string;
}

export interface SupportDetails {
  complaints: Complaint[];
}

export interface SupportApiResponse {
  supportDetails: SupportDetails;
  caseCategories: string[];
}

// Fetch Support Details and Categories
export const getSupportDetails = createAsyncThunk<
  SupportApiResponse,
  {userEmail: string,filter:string},
  {rejectValue: any}
>('user/getSupportDetails', async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/services?userEmail=${params.userEmail}&monthFilter=${params.filter}`,
    );
    return response.data as SupportApiResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Support Rating API Types
export interface SupportRatingRequest {
  CaseId: string;
  rating: string;
}

export interface SupportRatingResponse {
  message: string;
}

// Thunk for posting support rating
export const postSupportRating = createAsyncThunk<
  SupportRatingResponse,
  SupportRatingRequest,
  {rejectValue: any}
>('user/postSupportRating', async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.post('apexrest/services', params);
    return {message: response.data} as SupportRatingResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Raise Case Again API Types
export interface RaiseCaseAgainRequest {
  caseId: string;
}

export interface RaiseCaseAgainResponse {
  message: string;
}

// Thunk for raising case again
export const raiseCaseAgain = createAsyncThunk<
  RaiseCaseAgainResponse,
  RaiseCaseAgainRequest,
  {rejectValue: any}
>('user/raiseCaseAgain', async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.put('apexrest/services', params);
    return {message: response.data} as RaiseCaseAgainResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Bank Partners API Types
export interface BankPartner {
  bank_type: string;
  bank_rep_phone_number: string;
  bank_rep_name: string;
  bank_name: string;
  bank_image_url: string;
}

export interface BankPartnersResponse {
  Data: BankPartner[];
}

// ✅ Get Bank Partners
export const getBankPartners = createAsyncThunk<
  BankPartner[],
  void,
  {rejectValue: any}
>('user/getBankPartners', async (_, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get('apexrest/bankPartner');
    return response.data.Data as BankPartner[];
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

export const getInvoices = createAsyncThunk<
  InvoiceResponse,
  {userEmail: string; filter?: string},
  {rejectValue: any}
>(`${USER}/getInvoices`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting getInvoices with params:', params);
    
    // Step 1: Fetch the main invoice data from the existing API
    const filterParam = params.filter ? `&monthFilter=${params.filter}` : '';
    const response = await SF_APIS.get(
      `apexrest/invoice?userEmail=${params.userEmail}${filterParam}`,
    );
    
    const mainInvoiceData = response.data;
    console.log('Main invoice data:', mainInvoiceData);

    // Step 2: Handle the actual API response structure
    const mergedInvoices = [];
    
    // The API returns { UpdatedInvoice: [...], invoices: [...] }
    // We need to process each UpdatedInvoice and create merged data
    const updatedInvoices = mainInvoiceData.UpdatedInvoice || [];
    console.log('UpdatedInvoice array:', updatedInvoices);
    
    for (const updatedInvoice of updatedInvoices) {
      console.log('Processing UpdatedInvoice:', updatedInvoice);
      
      const sapInvoices = [];
      
      // Only try to fetch SAP details if SapId is available
      if (updatedInvoice.SapId && updatedInvoice.SapId.trim() !== '') {
        // Fetch SAP details for this SapId
        console.log('Fetching SAP details for SapId:', updatedInvoice.SapId);
        try {
          const sapDetails = await fetchSAPInvoiceDetails(updatedInvoice.SapId);
          console.log('SAP details received:', sapDetails);
          console.log('SAP details type:', typeof sapDetails);
          console.log('SAP details is array:', Array.isArray(sapDetails));
          console.log('SAP details length:', sapDetails?.length);
          
          if (sapDetails && sapDetails.length > 0) {
            const mappedSapInvoices = sapDetails.map(mapSAPInvoiceToTarget);
            console.log('Mapped SAP invoices:', mappedSapInvoices);
            sapInvoices.push(...mappedSapInvoices);
          } else {
            console.log('No SAP data available for SapId:', updatedInvoice.SapId);
            console.log('SAP details was falsy or empty array');
          }
        } catch (sapError) {
          console.error('Error fetching SAP details for SapId:', updatedInvoice.SapId, sapError);
        }
      } else {
        console.log('Skipping SAP fetch for UpdatedInvoice with empty SapId:', updatedInvoice);
      }

      // Create the merged invoice object - always create it even if no SAP data
      const mergedInvoice = {
        details: {
          status_filters: ["Paid", "Overdue", "Unpaid"],
          project_name: updatedInvoice.ProjectName || "N/A",
          payment_gateway_note: "COMING SOON",
          invoices: sapInvoices.length > 0 ? sapInvoices : [
            {
              unpaid_amount: "₹0.00",
              title: "No SAP data available",
              tds_submission: null,
              status: ["Unknown"],
              receipt_no: "N/A",
              payment_date: "N/A",
              invoice_no: "N/A",
              invoice_date: "N/A",
              document_url: "",
              days_overdue: 0,
              amount: "₹0.00",
              actions: {
                view_tds: false,
                view_invoice: false
              }
            }
          ],
          filter_period: params.filter || "This month",
          booking_id: updatedInvoice.projectId || "N/A"
        },
        UpdatedInvoice: [updatedInvoice]
      };

      console.log('Merged invoice created:', mergedInvoice);
      mergedInvoices.push(mergedInvoice);
    }

    const result = { invoices: mergedInvoices };
    console.log('Final result:', result);
    return result;
  } catch (error: any) {
    console.error('Error in getInvoices:', error);
    return rejectWithValue(error);
  }
});

// Thunk to fetch invoice data for a specific document number (for BookingDetailsScreen)
export const getInvoicesForDocument = createAsyncThunk<
  any,
  {documentNumber: string},
  {rejectValue: any}
>(`${USER}/getInvoicesForDocument`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting getInvoicesForDocument with documentNumber:', params.documentNumber);
    
    // Fetch SAP invoice details for the specific document number
    const sapDetails = await fetchSAPInvoiceDetails(params.documentNumber);
    console.log('SAP details received:', sapDetails);
    
    if (sapDetails && sapDetails.length > 0) {
      const mappedSapInvoices = sapDetails.map(mapSAPInvoiceToTarget);
      console.log('Mapped SAP invoices:', mappedSapInvoices);
      
      // Create the invoice object structure similar to getInvoices
      const invoiceData = {
        details: {
          status_filters: ["Paid", "Overdue", "Unpaid"],
          project_name: "Booking Details", // This will be updated from booking data
          payment_gateway_note: "COMING SOON",
          invoices: mappedSapInvoices,
          filter_period: "This month",
          booking_id: params.documentNumber
        }
      };
      
      console.log('Invoice data created:', invoiceData);
      return invoiceData;
    } else {
      console.log('No SAP data available for documentNumber:', params.documentNumber);
      return {
        details: {
          status_filters: ["Paid", "Overdue", "Unpaid"],
          project_name: "Booking Details",
          payment_gateway_note: "COMING SOON",
          invoices: [
            {
              unpaid_amount: "₹0.00",
              title: "No SAP data available",
              tds_submission: null,
              status: ["Unknown"],
              receipt_no: "N/A",
              payment_date: "N/A",
              invoice_no: "N/A",
              invoice_date: "N/A",
              document_url: "",
              days_overdue: 0,
              amount: "₹0.00",
              actions: {
                view_tds: false,
                view_invoice: false
              }
            }
          ],
          filter_period: "This month",
          booking_id: params.documentNumber
        }
      };
    }
  } catch (error: any) {
    console.error('Error in getInvoicesForDocument:', error);
    // Return the fallback data structure instead of rejecting
    return {
      details: {
        status_filters: ["Paid", "Overdue", "Unpaid"],
        project_name: "Booking Details",
        payment_gateway_note: "COMING SOON",
        invoices: [
          {
            unpaid_amount: "₹0.00",
            title: "No SAP data available",
            tds_submission: null,
            status: ["Unknown"],
            receipt_no: "N/A",
            payment_date: "N/A",
            invoice_no: "N/A",
            invoice_date: "N/A",
            document_url: "",
            days_overdue: 0,
            amount: "₹0.00",
            actions: {
              view_tds: false,
              view_invoice: false
            }
          }
        ],
        filter_period: "This month",
        booking_id: params.documentNumber
      }
    };
  }
});

// Thunk to fetch SAP Statement of Account data
export const getSAPStatementOfAccount = createAsyncThunk<
  any,
  {documentNumber: string},
  {rejectValue: any}
>(`${USER}/getSAPStatementOfAccount`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting getSAPStatementOfAccount with documentNumber:', params.documentNumber);
    
    // Fetch SAP statement data for the specific document number
    const statementData = await fetchSAPStatementOfAccount(params.documentNumber);
    console.log('SAP statement data received:', statementData);
    
    if (statementData) {
      // Extract all the required fields from SAP response
      const statementInfo = {
        // Payment summary fields
        totalCost: statementData.TotalCost,
        totalDue: statementData.TotalDue,
        receivedAmount: statementData.ReceivedAmmount,
        
        // Basic booking info
        salesDocument: statementData.SalesDocument,
        customerName: statementData.CustomerName,
        unitNumber: statementData.UnitNumber,
        area: statementData.Area,
        bookingDate: statementData.BookingDate,
        type: statementData.Type,
        
        // Additional booking details fields
        salesOffice: statementData.SalesOffice,
        salesOfficeDescription: statementData.SalesOfficeDescription,
        customerID: statementData.CustomerID,
        coApplicant1ID: statementData.CoApplicant1ID,
        coApplicant1: statementData.CoApplicant1,
        coApplicant2ID: statementData.CoApplicant2ID,
        coApplicant2: statementData.CoApplicant2,
        coApplicant3ID: statementData.CoApplicant3ID,
        coApplicant3: statementData.CoApplicant3,
        coApplicant4ID: statementData.CoApplicant4ID,
        coApplicant4: statementData.CoApplicant4,
        dateOfStatement: statementData.DateOfStatement,
        unitType: statementData.UnitType,
        numberOfCarParking: statementData.NumberOfCarParking,
        agreementOfSaleDate: statementData.AgreementOfSaleDate,
        agreementOfSaleValue: statementData.AgreementOfSaleValue,
        gstOnAOS: statementData.GSTOnAOS,
        gstValue: statementData.GSTValue,
        totalSaleValue: statementData.TotalSaleValue,
        advanceMaintenance: statementData.AdvanceMaintenance,
        corpusFund: statementData.CorpusFund,
        legalCharges: statementData.LegalCharges,
        modificationCharges: statementData.ModificationCharges,
        interestPayable: statementData.InterestPayable,
        transferFee: statementData.TransferFee,
        additionalChargesTotal: statementData.AdditionalChargesTotal,
        invoiceAmount: statementData.InvoiceAmount,
        duePayable: statementData.DuePayable,
        interestAmount: statementData.InterestAmount
      };
      
      console.log('Statement info extracted:', statementInfo);
      return statementInfo;
    } else {
      console.log('No SAP statement data available for documentNumber:', params.documentNumber);
      return {
        // Payment summary fields
        totalCost: "0.00",
        totalDue: "0.00",
        receivedAmount: "0.00",
        
        // Basic booking info
        salesDocument: params.documentNumber,
        customerName: "N/A",
        unitNumber: "N/A",
        area: "N/A",
        bookingDate: "N/A",
        type: "N/A",
        
        // Additional booking details fields
        salesOffice: "N/A",
        salesOfficeDescription: "N/A",
        customerID: "N/A",
        coApplicant1ID: "",
        coApplicant1: "",
        coApplicant2ID: "",
        coApplicant2: "",
        coApplicant3ID: "",
        coApplicant3: "",
        coApplicant4ID: "",
        coApplicant4: "",
        dateOfStatement: "N/A",
        unitType: "N/A",
        numberOfCarParking: "0",
        agreementOfSaleDate: "N/A",
        agreementOfSaleValue: "0.00",
        gstOnAOS: "N/A",
        gstValue: "0.00",
        totalSaleValue: "0.00",
        advanceMaintenance: "0.00",
        corpusFund: "0.00",
        legalCharges: "0.00",
        modificationCharges: "0.00",
        interestPayable: "0.00",
        transferFee: "0.00",
        additionalChargesTotal: "0.00",
        invoiceAmount: "0.00",
        duePayable: "0.00",
        interestAmount: "0.00"
      };
    }
  } catch (error: any) {
    console.error('Error in getSAPStatementOfAccount:', error);
    return rejectWithValue(error);
  }
});

// Thunk to fetch SAP Payment Details
export const getSAPPaymentDetails = createAsyncThunk<
  any,
  {documentNumber: string},
  {rejectValue: any}
>(`${USER}/getSAPPaymentDetails`, async (params, {rejectWithValue}) => {
  try {
    console.log('Starting getSAPPaymentDetails with documentNumber:', params.documentNumber);
    
    // Fetch SAP payment details for the specific document number
    const paymentDetails = await fetchSAPPaymentDetails(params.documentNumber);
    console.log('SAP payment details received:', paymentDetails);
    
    if (paymentDetails && paymentDetails.length > 0) {
      // Transform the payment details to match the expected structure
      const transformedPaymentDetails = paymentDetails.map((payment: SAPPaymentDetail) => {
        const daysOverdue = calculateDaysOverdue(payment.DueDate, payment.UnPaidAmount);
        const status = calculateStatus(payment.UnPaidAmount, payment.Amount, daysOverdue);
        
        return {
          title: payment.Description,
          receipt_no: payment.ReceiptNo,
          amount: `₹${parseFloat(payment.Amount).toLocaleString('en-IN')}`,
          unpaid_amount: `₹${parseFloat(payment.UnPaidAmount).toLocaleString('en-IN')}`,
          due_date: formatDate(payment.DueDate),
          days_overdue: daysOverdue,
          status: [status],
          sales_document: payment.SalesDocument,
          actions: {
            view_pdf: true,
            download_pdf: true
          }
        };
      });
      
      console.log('Transformed payment details:', transformedPaymentDetails);
      
      const paymentData = {
        details: {
          status_filters: ["Paid", "Overdue", "Unpaid", "Partially Paid"],
          project_name: "Payment Details",
          payment_gateway_note: "COMING SOON",
          payments: transformedPaymentDetails,
          filter_period: "This month",
          booking_id: params.documentNumber
        }
      };
      
      console.log('Payment data created:', paymentData);
      return paymentData;
    } else {
      console.log('No SAP payment details available for documentNumber:', params.documentNumber);
      return {
        details: {
          status_filters: ["Paid", "Overdue", "Unpaid", "Partially Paid"],
          project_name: "Payment Details",
          payment_gateway_note: "COMING SOON",
          payments: [
            {
              title: "No payment details available",
              receipt_no: "N/A",
              amount: "₹0.00",
              unpaid_amount: "₹0.00",
              due_date: "N/A",
              days_overdue: 0,
              status: ["Unknown"],
              sales_document: params.documentNumber,
              actions: {
                view_pdf: false,
                download_pdf: false
              }
            }
          ],
          filter_period: "This month",
          booking_id: params.documentNumber
        }
      };
    }
  } catch (error: any) {
    console.error('Error in getSAPPaymentDetails:', error);
    return rejectWithValue(error);
  }
});

export const getBlogs = createAsyncThunk<
  BlogsResponse,
  void,
  {rejectValue: any}
>(
  `${USER}/getBlogs`,
  async (_, {rejectWithValue}) => {
    try {
      const response = await SF_APIS.get(`apexrest/blogs`);
      return response.data as BlogsResponse;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  },
);

export const getServices = createAsyncThunk<
  ServicesResponse,
  void,
  {rejectValue: any}
>(`${USER}/getServices`, async (_, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/service`);
    return response.data as ServicesResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// Handover API Types
export interface HandoverActionData {
  remarks: string;
  action: string;
  action_subtitle: string;
  action_title: string;
}

export interface HandoverActionItem {
  actions_data: HandoverActionData[];
  total_action_items: number;
  status: string;
  action_name: string;
}

export interface HandoverProject {
  action_items: HandoverActionItem[];
  project_image_url: string;
  address: string;
  project_name: string;
}

export interface HandoverResponse {
  data: HandoverProject[];
}

export interface HandoverRequestParams {
  userEmail: string;
  // handover_id: string;
}

export const getHandoverData = createAsyncThunk<
  HandoverProject[],
  HandoverRequestParams,
  {rejectValue: string}
>(`${USER}/getHandoverData`, async ({userEmail}, {rejectWithValue}) => {
  try {
    console.log('userEmail', userEmail);
    const response = await SF_APIS.get(
      `apexrest/handover?userEmail=${userEmail}`,
    );
    console.log('getHandoverData response', response);
    return response.data.projects;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Failed to fetch handover data');
  }
});

export interface UpdateHandoverPayload {
  userEmail: string;
  handover_id: string;
  line_items: Array<{
    line_item_id: string;
    action: string;
    remarks: string;
  }>;
}

export const updateHandover = createAsyncThunk(
  'handover/updateHandover',
  async (payload: UpdateHandoverPayload, {rejectWithValue}) => {
    try {
      const {userEmail, handover_id, line_items} = payload;
      // const url = `https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services/apexrest/handover?userEmail=${userEmail}&handover_id=${handover_id}`;
      // console.log('url',url)
      const response = await SF_APIS.put(
        `/apexrest/handover?userEmail=${userEmail}&handover_id=${handover_id}`,
        {line_items},
      );
      console.log('response', response);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);
export const getDocuments = createAsyncThunk<
  DocumentResponse,
  {userEmail: string},
  {rejectValue: any}
>(`${USER}/getDocuments`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/documents?email=${params.userEmail}`,
    );
    return response.data as DocumentResponse;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});


// Unit Details Types 

export interface UnitDetailsRequestParams {
  userEmail: string;
}

export interface UnitDetailsRequestParams1 {
  userEmail: string;
  booking_Id:string;
}

export interface TransactionDetails {
  total_due: number;
  interest_paid: number;
  due_payable: number;
  received_amount: number;
  transaction_amount: number;
}

export interface AdditionalCharges {
  total_charges: number;
  total_additional_charges: number;
  transfer_fee: number;
  interest_payable: number;
  modification_charges: number;
  legal_charges: number;
  advance_maintenance: number;
  corpus_fund: number;
}

export interface AccountStatement {
  total_sale_value: number;
  gst_value: number;
  sale_value: number;
  sale_date: string;
  total_area_sq_ft: number;
  unit_number: number;
  date_of_statement: string;
  co_applicant: string;
  customer_name: string;
}

export interface CurrentProject {
  transaction_details: TransactionDetails;
  additional_charges: AdditionalCharges;
  account_statement: AccountStatement;
  project_name: string;
  website: string;
  phone_number: string;
  corporate_address: string;
  booking_id: string;
}

export interface Unit {
  booking_id: string;
  address: string;
  image_url: string;
  unit_number: number;
  name: string;
}

export interface UnitDetailsResponse {
  data: Unit[];
}

export interface UnitDetailsResponse1 {
  current_project: CurrentProject;
  data: Unit[];
}

export interface SapDocumentListResponse {
  BookingDocumentListSet?: {
    BookingDocumentList?: Array<{
      SalesDocument?: string;
      DocumentType?: string;
      Content?: string; // Base64 content
      hasContent?: boolean;
      contentSize?: number;
      estimatedFileSize?: number;
      [key: string]: any;
    }>;
  };
  processedAt?: string;
  totalDocuments?: number;
  documentsWithContent?: number;
}

export interface SapDocumentResponse {
  pdfBase64?: string;
  documentNumber: string;
  documentType: string;
  isFallback?: boolean;
  content?: string; // Base64 content from Content field
  hasContent?: boolean;
  contentSize?: number;
  estimatedFileSize?: number;
  processedAt?: string;
}




//Get unit details

export const getUnitList = createAsyncThunk<
  UnitDetailsResponse,
  UnitDetailsRequestParams,
  { rejectValue: string }
>(`${USER}/getUnitList`, async (params, { rejectWithValue }) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/UnitDetails?userEmail=${params.userEmail}`

    );
    console.log('res',response)
    return response.data as UnitDetailsResponse;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Something went wrong');
  }
});

// --- Let's Talk API Types ---
export interface LetsTalkProperty {
  action_url: string;
  action_type: string;
  action_label: string;
  value: string;
  type: string;
}

export interface LetsTalkProject {
  project_name: string;
  property: LetsTalkProperty[];
}

export interface LetsTalkResponse {
  projects: LetsTalkProject[];
}

// --- Let's Talk Thunk ---

export const getLetsTalk = createAsyncThunk<
  LetsTalkResponse,
  { userEmail: string },
  { rejectValue: string }
>(
  `${USER}/getLetsTalk`,
  async ({ userEmail }, { rejectWithValue }) => {
    try {
      const response = await SF_APIS.get(
        `/apexrest/LetsTalk?userEmail=${userEmail}`
      );
      return response.data as LetsTalkResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch LetsTalk data');
    }
  }
);

export interface VisitFeedbackRes {
  message: "";
}
export interface VisitFeedbackParam {
  Question_1_Rating__c: string;
  Rating_2__c: string;
  Rating_3__c: string;
  Rating_4__c: string;
  Rating_5__c: string;
  visitId: string;
}
export const visitFeedback = createAsyncThunk<
  VisitFeedbackRes,
  VisitFeedbackParam,
  {rejectValue: any}
>(`${USER}/visitFeedback`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.put(`/apexrest/visitFeedBack`,params);
    return response.data as VisitFeedbackRes;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
export interface ContactRes {}
export interface ContactParam {
  userEmail: string;
}

export const getContact = createAsyncThunk<
  ContactRes,
  ContactParam,
  {rejectValue: any}
>(`${USER}/getContact`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/LetsTalk?userEmail=${params?.userEmail}&`);
    return response.data as ContactRes;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});


export const getUnitDetails = createAsyncThunk<
  UnitDetailsResponse1,
  UnitDetailsRequestParams1,
  { rejectValue: string }
>(`${USER}/getUnitDetails`, async (params, { rejectWithValue }) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/UnitDetails?userEmail=${params.userEmail}&bookingId=${params?.booking_Id}`
    );
    console.log('res',response)
    return response.data as UnitDetailsResponse1;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Something went wrong');
  }
});

// New Handover API Types
export interface NewHandoverChecklistItem {
  location: string;
  section: string;
  questionId: string; // Updated to match the API response
}

export interface NewHandoverProjectDetails {
  image: string;
  projectName: string;
  companyName: string;
}

export interface NewHandoverResponse {
  checklistItems: NewHandoverChecklistItem[];
  projectDetails: NewHandoverProjectDetails;
  projectName: string[];
}

export interface NewHandoverRequestParams {
  userEmail: string;
  selectedProject: string;
}

export const getNewHandoverData = createAsyncThunk<
  NewHandoverResponse,
  NewHandoverRequestParams,
  {rejectValue: string}
>(`${USER}/getNewHandoverData`, async ({userEmail, selectedProject}, {rejectWithValue}) => {
  try {
    console.log('=== getNewHandoverData START ===');
    console.log('Parameters received:', { userEmail, selectedProject });
    console.log('Parameter types:', { 
      userEmailType: typeof userEmail, 
      selectedProjectType: typeof selectedProject,
      userEmailLength: userEmail?.length,
      selectedProjectLength: selectedProject?.length
    });
    
    // Validate inputs
    if (!userEmail || !selectedProject) {
      const error = `Missing required parameters: userEmail=${!!userEmail}, selectedProject=${!!selectedProject}`;
      console.error(error);
      return rejectWithValue(error);
    }
    
    // Special handling for Ramky One Orbit - test if it's a known issue
    if (selectedProject === 'Ramky One Orbit') {
      console.log('🔍 SPECIAL DEBUG: Requesting Ramky One Orbit - this might be problematic');
    }
    
    const timestamp = Date.now(); // Add timestamp to prevent caching
    const encodedProject = encodeURIComponent(selectedProject);
    const url = `apexrest/handover?userEmail=${userEmail}&selectedProject=${encodedProject}&_t=${timestamp}`;
    
    // Try alternative parameter names in case the API expects different naming
    const alternativeUrl = `apexrest/handover?userEmail=${userEmail}&project=${encodedProject}&_t=${timestamp}`;
    
    // Try without encoding to see if that's the issue
    const unencodedUrl = `apexrest/handover?userEmail=${userEmail}&selectedProject=${selectedProject}&_t=${timestamp}`;
    
    // Try direct axios call with full URL to bypass baseURL configuration
    const directUrl = `https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services/apexrest/handover?userEmail=${userEmail}&selectedProject=${encodedProject}&_t=${timestamp}`;
    
    // Special handling for Ramky One Orbit - try direct URL first
    if (selectedProject === 'Ramky One Orbit') {
      try {
        console.log('🔄 Trying direct URL for Ramky One Orbit...');
        const directResponse = await axios.get(directUrl, {
          headers: {
            'Authorization': `Bearer ${await AsyncStorage.getItem('SFDC_AUTH_TOKEN')}`,
            'Content-Type': 'application/json'
          }
        });
        console.log('Direct URL response for Ramky One Orbit:', {
          requested: selectedProject,
          received: directResponse.data?.projectDetails?.projectName,
          match: selectedProject === directResponse.data?.projectDetails?.projectName
        });
        if (directResponse.data?.projectDetails?.projectName === selectedProject) {
          console.log('Direct URL worked for Ramky One Orbit! Using direct response.');
          return directResponse.data;
        }
      } catch (directError) {
        console.log('Direct URL retry failed for Ramky One Orbit:', directError);
      }
    }
    
    console.log('URL construction:', {
      originalProject: selectedProject,
      encodedProject: encodedProject,
      finalUrl: url,
      alternativeUrl: alternativeUrl,
      unencodedUrl: unencodedUrl,
      timestamp: timestamp
    });
    
    // Compare with curl request
    const curlEquivalent = `https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services/apexrest/handover?userEmail=${userEmail}&selectedProject=${encodedProject}`;
    console.log('🔗 CURL EQUIVALENT:', curlEquivalent);
    console.log('🔗 OUR URL:', url);
    console.log('🔗 URL MATCH:', curlEquivalent.includes(encodedProject) && url.includes(encodedProject));
    
    console.log('🔗 DIRECT URL:', directUrl);
    
    const response = await SF_APIS.get(url);
    
    console.log('🔍 RESPONSE ANALYSIS:');
    console.log('- Response received:', !!response);
    console.log('- Response data:', !!response.data);
    console.log('- Project details:', !!response.data?.projectDetails);
    console.log('- Project name:', response.data?.projectDetails?.projectName);
    console.log('- Requested project:', selectedProject);
    console.log('- Mismatch condition:', response.data?.projectDetails?.projectName !== selectedProject);
    
    // If the response doesn't match, try the unencoded URL
    if (response.data?.projectDetails?.projectName !== selectedProject) {
      console.log('Project mismatch detected, trying alternative URLs...');
      
      // Try direct URL first (bypass baseURL configuration)
      try {
        console.log('🔄 Trying direct URL...');
        const directResponse = await axios.get(directUrl, {
          headers: {
            'Authorization': `Bearer ${await AsyncStorage.getItem('SFDC_AUTH_TOKEN')}`,
            'Content-Type': 'application/json'
          }
        });
        console.log('Direct URL response:', {
          requested: selectedProject,
          received: directResponse.data?.projectDetails?.projectName,
          match: selectedProject === directResponse.data?.projectDetails?.projectName
        });
        if (directResponse.data?.projectDetails?.projectName === selectedProject) {
          console.log('Direct URL worked! Using direct response.');
          return directResponse.data;
        }
      } catch (directError) {
        console.log('Direct URL retry failed:', directError);
      }
      
      // Try unencoded URL
      try {
        const retryResponse = await SF_APIS.get(unencodedUrl);
        console.log('Unencoded URL response:', {
          requested: selectedProject,
          received: retryResponse.data?.projectDetails?.projectName,
          match: selectedProject === retryResponse.data?.projectDetails?.projectName
        });
        if (retryResponse.data?.projectDetails?.projectName === selectedProject) {
          console.log('Unencoded URL worked! Using retry response.');
          return retryResponse.data;
        }
      } catch (retryError) {
        console.log('Unencoded URL retry failed:', retryError);
      }
      
      // Try alternative parameter name
      try {
        const altResponse = await SF_APIS.get(alternativeUrl);
        console.log('Alternative URL response:', {
          requested: selectedProject,
          received: altResponse.data?.projectDetails?.projectName,
          match: selectedProject === altResponse.data?.projectDetails?.projectName
        });
        if (altResponse.data?.projectDetails?.projectName === selectedProject) {
          console.log('Alternative URL worked! Using alt response.');
          return altResponse.data;
        }
      } catch (altError) {
        console.log('Alternative URL retry failed:', altError);
      }
    }
    
    console.log('=== API RESPONSE ===');
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    console.log('Response data:', response.data);
    console.log('Project comparison:', {
      requested: selectedProject,
      received: response.data?.projectDetails?.projectName,
      match: selectedProject === response.data?.projectDetails?.projectName
    });
    
    // Additional debugging for project mismatch
    if (response.data?.projectDetails?.projectName !== selectedProject) {
      console.log('🚨 PROJECT MISMATCH ANALYSIS:');
      console.log('- Requested project:', selectedProject);
      console.log('- Received project:', response.data?.projectDetails?.projectName);
      console.log('- Available projects in response:', response.data?.projectName);
      console.log('- Full response structure:', JSON.stringify(response.data, null, 2));
      
      // Check if the API returns multiple projects and we need to filter
      if (response.data?.projectName && Array.isArray(response.data.projectName)) {
        console.log('📋 Available projects from API:', response.data.projectName);
        const hasRequestedProject = response.data.projectName.includes(selectedProject);
        console.log(`- Does API have ${selectedProject}?`, hasRequestedProject);
      }
    }
    // Final validation: ensure the response matches the requested project
    const responseProject = response.data?.projectDetails?.projectName;
    const projectExistsInArray = response.data?.projectName?.includes(selectedProject);
    
    if (responseProject && responseProject !== selectedProject) {
      console.error('🚨 CRITICAL: API returned wrong project data!', {
        requested: selectedProject,
        received: responseProject,
        fullResponse: response.data
      });
      
      // Still return the data but log the mismatch
      // The component will handle this appropriately
    } else if (!responseProject && projectExistsInArray) {
      console.warn('⚠️ API returned empty projectDetails but project exists in projectName array', {
        requested: selectedProject,
        projectDetails: response.data?.projectDetails,
        projectNameArray: response.data?.projectName,
        checklistItemsCount: response.data?.checklistItems?.length || 0
      });
      
      // This is a server-side issue where projectDetails is not populated
      // The component will handle this gracefully
    }
    
    console.log('=== getNewHandoverData END ===');
    
    return response.data;
  } catch (error: any) {
    console.error('getNewHandoverData error:', error);
    return rejectWithValue(error.message || 'Failed to fetch handover data');
  }
});

export interface SubmitHandoverPayload {
  projectName: string;
  email: string;
  responses: Array<{
    handoverQuestion: string;
    action: 'Completed' | 'Pending' | 'N/A';
    remarks: string;
  }>;
}

export interface SubmitHandoverResponse {
  status: string;
  message: string;
}

export const submitHandoverData = createAsyncThunk<
  SubmitHandoverResponse,
  SubmitHandoverPayload,
  {rejectValue: string}
>(`${USER}/submitHandoverData`, async (payload, {rejectWithValue}) => {
  try {
    console.log('submitHandoverData payload', payload);
    const response = await SF_APIS.post(
      `/apexrest/handover`,
      payload,
    );
    console.log('submitHandoverData response', response);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Failed to submit handover data');
  }
});

interface PlatformVersion {
  currentVersion: number | null;
  latestVersion?: string;
  forceUpdate?: boolean;
}

interface PlatformVersion {
  currentVersion: number | null;
  latestVersion?: string;
  forceUpdate?: boolean;
}

interface AppVersion {
  android: PlatformVersion;
  iOS: PlatformVersion;
}

export const getAppVersion = createAsyncThunk<AppVersion, void>(
  USER + '/getAppVersion',
  async (_, { rejectWithValue }) => {
    try {
      const firebaseSnapshot = await firestore()
        .collection('app_constants')   // ✅ your collection name is `app_constants`
        .doc('appUpdate')              // ✅ document name is `appUpdate`
        .get();

      const response = firebaseSnapshot.data();

      if (!response) throw new Error("No data found in Firestore");

      const version: AppVersion = {
        android: {
          ...response?.android,
          currentVersion: parseInt(
            response?.android?.currentVersion?.replaceAll('.', '') || '0'
          ),
        },
        iOS: {
          ...response?.ios,
          currentVersion: parseInt(
            response?.ios?.currentVersion?.replaceAll('.', '') || '0'
          ),
        },
      };

      console.log("Parsed Firestore version ---->", version);

      return version;
    } catch (error: any) {
      return rejectWithValue(error.message ?? 'Unknown error');
    }
  },
);



interface MaintenanceInfo {
  isActive: boolean;
  message: string;
}

export const getMaintainaceInfo = createAsyncThunk<
  MaintenanceInfo | null, // ✅ Return type
  void,                   // ✅ Argument type (no args here)
  { rejectValue: string } // ✅ Error type
>(
  "user/getMaintainaceInfo",
  async (_, { rejectWithValue }) => {
    try {
      const firebaseSnapshot = await firestore()
        .collection("app_constants")
        .doc("maintenanceInfo")
        .get();

      console.log("firebaseSnapshot", firebaseSnapshot);

      const response = firebaseSnapshot.data() as MaintenanceInfo | undefined;
      return response ?? null;
    } catch (error: any) {
      console.log("Error: ", error);
      return rejectWithValue(error.message ?? "Unknown error");
    }
  }
);
// TDS Document Upload API
export interface TDSUploadRequest {
  userEmail: string;
  projectName: string;
  invoiceNumber: string;
  fileBody: string; // Base64 encoded file
}

export interface TDSUploadResponse {
  success: boolean;
  message: string;
  documentId?: string;
}

export const uploadTDSDocument = createAsyncThunk<
  TDSUploadResponse,
  TDSUploadRequest,
  {rejectValue: string}
>(`${USER}/uploadTDSDocument`, async (payload, {rejectWithValue}) => {
  try {
    // Validate payload
    if (!payload.userEmail || !payload.projectName || !payload.invoiceNumber || !payload.fileBody) {
      return rejectWithValue('Missing required fields: userEmail, projectName, invoiceNumber, or fileBody');
    }
    
    // Validate base64 format
    const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
    if (!base64Regex.test(payload.fileBody)) {
      return rejectWithValue('Invalid base64 file format');
    }
    
    // Check file size (base64 is ~33% larger than original)
    const estimatedOriginalSize = (payload.fileBody.length * 3) / 4;
    if (estimatedOriginalSize > 10 * 1024 * 1024) { // 10MB limit
      return rejectWithValue('File size too large. Maximum size is 10MB.');
    }
    
    console.log('uploadTDSDocument payload:', {
      userEmail: payload.userEmail,
      projectName: payload.projectName,
      invoiceNumber: payload.invoiceNumber,
      fileBodyLength: payload.fileBody.length,
      estimatedFileSize: `${Math.round(estimatedOriginalSize / 1024)}KB`
    });
    
    const response = await SF_APIS.post(
      `/apexrest/TDSDocument`,
      payload,
    );
    
    console.log('uploadTDSDocument response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('uploadTDSDocument error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    console.error('Error headers:', error.response?.headers);
    
    const errorMessage = error.response?.data?.message || 
                        error.response?.data?.error || 
                        error.response?.data?.detail ||
                        error.message || 
                        'Failed to upload TDS document';
    
    return rejectWithValue(errorMessage);
  }
});



