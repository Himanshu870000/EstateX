// ============================================================================
// ENVIRONMENT CONFIGURATION
// ============================================================================
// Toggle this flag to switch between SANDBOX and PRODUCTION
// Set to false for SANDBOX, true for PRODUCTION
export const IS_PRODUCTION = false;

// ============================================================================
// ENVIRONMENT DEBUG LOGGING
// ============================================================================
// console.log('╔════════════════════════════════════════════════════════════╗');
// console.log('║          RAMKY APP - ENVIRONMENT CONFIGURATION            ║');
// console.log('╚════════════════════════════════════════════════════════════╝');
// console.log('');
// console.log('🌍 Environment:', IS_PRODUCTION ? '🔴 PRODUCTION' : '🟡 SANDBOX');
// console.log('📅 Loaded at:', new Date().toLocaleString());
// console.log('');
// console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
// console.log('📡 SALESFORCE Configuration:');
// console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
// console.log('Endpoint:', IS_PRODUCTION ? 'ramky-estates-and-farms.my.salesforce.com' : 'utildev.sandbox.my.salesforce.com');
// console.log('Client ID:', IS_PRODUCTION ? 'Production Client' : 'Sandbox Client');
// console.log('');
// console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
// console.log('🏢 SAP Configuration:');
// console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
if (IS_PRODUCTION) {
  // console.log('⚡ PRODUCTION MODE - Dynamic SAP Instance Selection');
  // console.log('   📍 salesOffice starts with "4" → Bangalore (Prod_Skylark)');
  // console.log('   📍 salesOffice other values   → Hyderabad (Prod)');
} else {
  // console.log('⚡ SANDBOX MODE - All requests use Test instance');
  // console.log('   📍 All salesOffice values → Sandbox (Test)');
}
// console.log('');
// console.log('════════════════════════════════════════════════════════════');
// console.log('');

// ============================================================================
// SALESFORCE API CONSTANTS
// ============================================================================

// --- SANDBOX Salesforce Configuration ---
const SFDC_ENDPOINT_SANDBOX: string =
  'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services';

const SFDC_TOKEN_ENDPOINT_SANDBOX: string =
  'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services/oauth2/token';

const SFDC_HANDOVER_ENDPOINT_SANDBOX: string =
  'https://ramky-estates-and-farms--utildev.sandbox.my.salesforce.com/services/apexrest/handover';

const SFDC_CLIENT_ID_SANDBOX: string =
  '3MVG9P2dNuxYp74pMVOoaldJTxgEJBbt9D7CMCLtSNJFXbiGmp.RhZg4WoqiyJl.PK1xMbprPEiWmrENyFb2F';

const CLIENT_SECRET_SANDBOX: string =
  'D324F42662B5A0EA3D51804D861BFAECACFCCA7BB94CA25D280229A02D5092AD';

// --- PRODUCTION Salesforce Configuration ---
const SFDC_ENDPOINT_PROD: string =
  'https://ramky-estates-and-farms.my.salesforce.com/services';

const SFDC_TOKEN_ENDPOINT_PROD: string =
  'https://ramky-estates-and-farms.my.salesforce.com/services/oauth2/token';

const SFDC_HANDOVER_ENDPOINT_PROD: string =
  'https://ramky-estates-and-farms.my.salesforce.com/services/apexrest/handover';

const SFDC_CLIENT_ID_PROD: string =
  '3MVG95mg0lk4bathIz97YJs3W1RFNiFBnwNAxDX3g2ece3nHie97_Os1wXmPJ7tRSf.6wXH8ZBn5_FmlwWZuB';

const CLIENT_SECRET_PROD: string =
  '6B2246809DE32370DEDAFD58DBD31FDC7BC0CD81E723E8E14C88A10372372203';

// --- Active Salesforce Configuration (AUTO-SELECTED) ---
export const SFDC_ENDPOINT: string = IS_PRODUCTION
  ? SFDC_ENDPOINT_PROD
  : SFDC_ENDPOINT_SANDBOX;
export const SFDC_TOKEN_ENDPOINT: string = IS_PRODUCTION
  ? SFDC_TOKEN_ENDPOINT_PROD
  : SFDC_TOKEN_ENDPOINT_SANDBOX;
export const SFDC_HANDOVER_ENDPOINT: string = IS_PRODUCTION
  ? SFDC_HANDOVER_ENDPOINT_PROD
  : SFDC_HANDOVER_ENDPOINT_SANDBOX;
export const SFDC_CLIENT_ID: string = IS_PRODUCTION
  ? SFDC_CLIENT_ID_PROD
  : SFDC_CLIENT_ID_SANDBOX;
export const CLIENT_SECRET: string = IS_PRODUCTION
  ? CLIENT_SECRET_PROD
  : CLIENT_SECRET_SANDBOX;
export const GRANT_TYPE: string = 'client_credentials';

// ============================================================================
// SAP API CONSTANTS
// ============================================================================

// --- SANDBOX SAP Configuration ---
const SAP_BASE_URL_SANDBOX: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test';
const SAP_INVOICE_DETAILS_URL_SANDBOX: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/InvoiceDetails';
const SAP_STATEMENT_URL_SANDBOX: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/StatementOfAccount';
const SAP_PAYMENT_DETAILS_URL_SANDBOX: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/PaymentDetails';
const SAP_BOOKING_DOCUMENTS_URL_SANDBOX: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments';
const SAP_USERNAME_SANDBOX: string =
  'sb-f3945bb7-eadf-4b64-bbc4-a3ccb47173b5!b405227|it-rt-ramky-test-tyduy8ui!b182722';
const SAP_PASSWORD_SANDBOX: string =
  'c4cb8013-d03c-4ac3-9aee-53d4736d4d4e$mhe2SgyX6QtlxJMX4p_gDJhAJLlN5ZJ5n0cjDauHdyA=';
const SAP_AUTHORIZATION_SANDBOX: string =
  'Basic c2ItZjM5NDViYjctZWFkZi00YjY0LWJiYzQtYTNjY2I0NzE3M2I1IWI0MDUyMjd8aXQtcnQtcmFta3ktdGVzdC10eWR1eTh1aSFiMTgyNzIyOmM0Y2I4MDEzLWQwM2MtNGFjMy05YWVlLTUzZDQ3MzZkNGQ0ZSRtaGUyU2d5WDZRdGx4Sk1YNHBfZ0RKaEFKTGxONVpKNW4wY2pEYXVIZHlBPQ==';
const SAP_COOKIE_SANDBOX: string =
  'SAP_SESSIONID_RD1_300=Sryk3c-U0aSqTvfUbkXmJ6Nt02OTvxHwhawROYEGlFM%3d; sap-usercontext=sap-client=300';

// --- PRODUCTION SAP Bangalore Configuration (salesOffice starts with 4***) ---
const SAP_BASE_URL_BAN: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod_Skylark';
const SAP_INVOICE_DETAILS_URL_BAN: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod_Skylark/InvoiceDetails';
const SAP_STATEMENT_URL_BAN: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod_Skylark/StatementOfAccount';
const SAP_PAYMENT_DETAILS_URL_BAN: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod_Skylark/PaymentDetails';
const SAP_BOOKING_DOCUMENTS_URL_BAN: string =
  'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod_Skylark/BookingDocuments';
const SAP_USERNAME_BAN: string =
  'sb-f3945bb7-eadf-4b64-bbc4-a3ccb47173b5!b405227|it-rt-ramky-test-tyduy8ui!b182722';
const SAP_PASSWORD_BAN: string =
  'c4cb8013-d03c-4ac3-9aee-53d4736d4d4e$mhe2SgyX6QtlxJMX4p_gDJhAJLlN5ZJ5n0cjDauHdyA=';
const SAP_AUTHORIZATION_BAN: string =
  'Basic c2ItZjM5NDViYjctZWFkZi00YjY0LWJiYzQtYTNjY2I0NzE3M2I1IWI0MDUyMjd8aXQtcnQtcmFta3ktdGVzdC10eWR1eTh1aSFiMTgyNzIyOmM0Y2I4MDEzLWQwM2MtNGFjMy05YWVlLTUzZDQ3MzZkNGQ0ZSRtaGUyU2d5WDZRdGx4Sk1YNHBfZ0RKaEFKTGxONVpKNW4wY2pEYXVIZHlBPQ==';
const SAP_COOKIE_BAN: string =
  'JSESSIONID=C85598E140DB9B30CF15D1608363167D; __VCAP_ID__=40d2668b-6e71-4feb-6ab6-af29; SAP_SESSIONID_SKY_009=Wam2I8B9k8yMkfNtOMD3Bd_4X2-oGRHwkPkXFaGPIZ4%3d; sap-usercontext=sap-client=009';

// --- PRODUCTION SAP Hyderabad Configuration (all other salesOffice values) ---
const SAP_BASE_URL_HYD: string =
  'https://ramky-prod-6kt81e14.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod';
const SAP_INVOICE_DETAILS_URL_HYD: string =
  'https://ramky-prod-6kt81e14.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod/InvoiceDetails';
const SAP_STATEMENT_URL_HYD: string =
  'https://ramky-prod-6kt81e14.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod/StatementOfAccount';
const SAP_PAYMENT_DETAILS_URL_HYD: string =
  'https://ramky-prod-6kt81e14.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod/PaymentDetails';
const SAP_BOOKING_DOCUMENTS_URL_HYD: string =
  'https://ramky-prod-6kt81e14.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Prod/BookingDocuments';
const SAP_USERNAME_HYD: string =
  'sb-978e33ba-6442-49f4-a960-b5bc1f2d764d!b405468|it-rt-ramky-prod-6kt81e14!b182722';
const SAP_PASSWORD_HYD: string =
  'a823db63-d8f8-4697-9025-2cae529e6fec$XchHMXGTWVf0RCiLpE87KAirlICznOp-6JJxECeN0jU=';
const SAP_AUTHORIZATION_HYD: string =
  'Basic c2ItOTc4ZTMzYmEtNjQ0Mi00OWY0LWE5NjAtYjViYzFmMmQ3NjRkIWI0MDU0Njh8aXQtcnQtcmFta3ktcHJvZC02a3Q4MWUxNCFiMTgyNzIyOmE4MjNkYjYzLWQ4ZjgtNDY5Ny05MDI1LTJjYWU1MjllNmZlYyRYY2hITVhHVFdWZjBSQ2lMcEU4N0tBaXJsSUN6bk9wLTZKSnhFQ2VOMGpVPQ==';
const SAP_COOKIE_HYD: string =
  'SAP_SESSIONID_RP1_300=0hRC_B9CmVaMUdTFJG4dU0ee8Qel_RHwsW9Lj7loW1c%3d; sap-usercontext=sap-client=300';

// --- SAP Instance Type ---
export enum SAPInstance {
  SANDBOX = 'SANDBOX',
  BANGALORE = 'BANGALORE',
  HYDERABAD = 'HYDERABAD',
}

/**
 * Determines which SAP instance to use based on the salesOffice value
 * @param salesOffice - The salesOffice value from the booking data
 * @returns The SAP instance type (SANDBOX, BANGALORE, or HYDERABAD)
 *
 * Logic:
 * - If not in production: use SANDBOX
 * - If in production and salesOffice starts with "4": use BANGALORE
 * - If in production and salesOffice starts with any other digit: use HYDERABAD
 */
export const getSAPInstance = (
  salesOffice: string | null | undefined,
): SAPInstance => {
  let instance: SAPInstance;

  if (!IS_PRODUCTION) {
    instance = SAPInstance.SANDBOX;
  } else if (!salesOffice) {
    // Default to HYDERABAD if salesOffice is not provided in production
    instance = SAPInstance.HYDERABAD;
  } else {
    // Check if salesOffice starts with "4" -> Bangalore
    // Otherwise -> Hyderabad
    const salesOfficeStr = String(salesOffice).trim();
    if (salesOfficeStr.startsWith('4')) {
      instance = SAPInstance.BANGALORE;
    } else {
      instance = SAPInstance.HYDERABAD;
    }
  }

  // Log the instance selection
  // console.log(`📍 SAP Instance Selection: salesOffice="${salesOffice || 'null'}" → ${instance}`);

  return instance;
};

/**
 * SAP Configuration object containing all URLs and credentials for each instance
 */
export const SAP_CONFIG = {
  [SAPInstance.SANDBOX]: {
    BASE_URL: SAP_BASE_URL_SANDBOX,
    INVOICE_DETAILS_URL: SAP_INVOICE_DETAILS_URL_SANDBOX,
    STATEMENT_URL: SAP_STATEMENT_URL_SANDBOX,
    PAYMENT_DETAILS_URL: SAP_PAYMENT_DETAILS_URL_SANDBOX,
    BOOKING_DOCUMENTS_URL: SAP_BOOKING_DOCUMENTS_URL_SANDBOX,
    USERNAME: SAP_USERNAME_SANDBOX,
    PASSWORD: SAP_PASSWORD_SANDBOX,
    AUTHORIZATION: SAP_AUTHORIZATION_SANDBOX,
    COOKIE: SAP_COOKIE_SANDBOX,
  },
  [SAPInstance.BANGALORE]: {
    BASE_URL: SAP_BASE_URL_BAN,
    INVOICE_DETAILS_URL: SAP_INVOICE_DETAILS_URL_BAN,
    STATEMENT_URL: SAP_STATEMENT_URL_BAN,
    PAYMENT_DETAILS_URL: SAP_PAYMENT_DETAILS_URL_BAN,
    BOOKING_DOCUMENTS_URL: SAP_BOOKING_DOCUMENTS_URL_BAN,
    USERNAME: SAP_USERNAME_BAN,
    PASSWORD: SAP_PASSWORD_BAN,
    AUTHORIZATION: SAP_AUTHORIZATION_BAN,
    COOKIE: SAP_COOKIE_BAN,
  },
  [SAPInstance.HYDERABAD]: {
    BASE_URL: SAP_BASE_URL_HYD,
    INVOICE_DETAILS_URL: SAP_INVOICE_DETAILS_URL_HYD,
    STATEMENT_URL: SAP_STATEMENT_URL_HYD,
    PAYMENT_DETAILS_URL: SAP_PAYMENT_DETAILS_URL_HYD,
    BOOKING_DOCUMENTS_URL: SAP_BOOKING_DOCUMENTS_URL_HYD,
    USERNAME: SAP_USERNAME_HYD,
    PASSWORD: SAP_PASSWORD_HYD,
    AUTHORIZATION: SAP_AUTHORIZATION_HYD,
    COOKIE: SAP_COOKIE_HYD,
  },
};

/**
 * Gets the SAP configuration based on the salesOffice value
 * @param salesOffice - The salesOffice value from the booking data
 * @returns The complete SAP configuration object
 *
 * Usage Example:
 * const sapConfig = getSAPConfig(bookingData.salesOffice);
 * const invoiceUrl = sapConfig.INVOICE_DETAILS_URL;
 */
export const getSAPConfig = (salesOffice: string | null | undefined) => {
  const instance = getSAPInstance(salesOffice);
  const config = SAP_CONFIG[instance];

  // Log the configuration being used
  // console.log(`🔧 Using SAP Config: ${instance}`);
  // console.log(`   URL: ${config.BASE_URL}`);

  return config;
};

/**
 * Utility function to log current environment configuration
 * Call this function anytime you want to see the current environment settings
 */
export const logEnvironmentConfig = () => {
  // console.log('');
  // console.log('╔════════════════════════════════════════════════════════════╗');
  // console.log('║          ENVIRONMENT CONFIGURATION DETAILS                ║');
  // console.log('╚════════════════════════════════════════════════════════════╝');
  // console.log('');
  // console.log('🌍 Current Environment:', IS_PRODUCTION ? '🔴 PRODUCTION' : '🟡 SANDBOX');
  // console.log('📅 Current Time:', new Date().toLocaleString());
  // console.log('');

  // console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  // console.log('📡 SALESFORCE:');
  // console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  // console.log('Endpoint:', SFDC_ENDPOINT);
  // console.log('Token Endpoint:', SFDC_TOKEN_ENDPOINT);
  // console.log('Client ID:', SFDC_CLIENT_ID.substring(0, 20) + '...');
  // console.log('');

  // console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  // console.log('🏢 SAP INSTANCES:');
  // console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  if (IS_PRODUCTION) {
    // console.log('⚡ PRODUCTION MODE - Dynamic Instance Selection:');
    // console.log('');
    // console.log('📍 BANGALORE (salesOffice starts with "4"):');
    // console.log('   URL:', SAP_CONFIG[SAPInstance.BANGALORE].BASE_URL);
    // console.log('');
    // console.log('📍 HYDERABAD (all other salesOffice values):');
    // console.log('   URL:', SAP_CONFIG[SAPInstance.HYDERABAD].BASE_URL);
  } else {
    // console.log('⚡ SANDBOX MODE - Single Instance:');
    // console.log('');
    // console.log('📍 SANDBOX (all salesOffice values):');
    // console.log('   URL:', SAP_CONFIG[SAPInstance.SANDBOX].BASE_URL);
  }

  // console.log('');
  // console.log('💡 Example Usage:');
  // console.log('   salesOffice: "400"  →', getSAPInstance('400'));
  // console.log('   salesOffice: "425"  →', getSAPInstance('425'));
  // console.log('   salesOffice: "1025" →', getSAPInstance('1025'));
  // console.log('   salesOffice: null   →', getSAPInstance(null));
  // console.log('');
  // console.log('════════════════════════════════════════════════════════════');
  // console.log('');
};

// --- Backward Compatibility: Default SAP exports (SANDBOX by default) ---
// These are kept for backward compatibility with existing code
// Note: For production builds with multiple SAP instances, use getSAPConfig() instead
export const SAP_BASE_URL: string = SAP_BASE_URL_SANDBOX;
export const SAP_INVOICE_DETAILS_URL: string = SAP_INVOICE_DETAILS_URL_SANDBOX;
export const SAP_STATEMENT_URL: string = SAP_STATEMENT_URL_SANDBOX;
export const SAP_PAYMENT_DETAILS_URL: string = SAP_PAYMENT_DETAILS_URL_SANDBOX;
export const SAP_BOOKING_DOCUMENTS_URL: string =
  SAP_BOOKING_DOCUMENTS_URL_SANDBOX;
export const SAP_USERNAME: string = SAP_USERNAME_SANDBOX;
export const SAP_PASSWORD: string = SAP_PASSWORD_SANDBOX;
export const SAP_AUTHORIZATION: string = SAP_AUTHORIZATION_SANDBOX;
export const SAP_COOKIE: string = SAP_COOKIE_SANDBOX;

// Google Drive URL Templates
export const GOOGLE_DRIVE_DOWNLOAD_URL: string =
  'https://drive.google.com/uc?export=download&id=';
export const GOOGLE_DRIVE_STREAM_URL: string =
  'https://drive.google.com/uc?export=stream&id=';
export const GOOGLE_DRIVE_PREVIEW_URL: string =
  'https://drive.google.com/file/d/';

// External URLs
export const NETWORK_TEST_URL: string = 'https://www.google.com';
export const INCOME_TAX_PORTAL_URL: string =
  'https://www.incometax.gov.in/iec/foportal/';
export const GOOGLE_MAPS_URL: string =
  'https://maps.google.com/?q=Ramky+Grandiose+Gachibowli';
export const RAMKY_WEBSITE_URL: string = 'https://www.ramkyestates.com';
export const RAMKY_WHO_WE_ARE_URL: string =
  'https://www.ramkyestates.com/who-we-are/';
export const DEMO_VIDEO_URL: string =
  'https://www.w3schools.com/html/mov_bbb.mp4';
export const INDIA_FLAG_ICON_URL: string = 'https://flagcdn.com/w40/in.png';
