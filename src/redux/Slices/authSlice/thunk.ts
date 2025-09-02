import {createAsyncThunk} from '@reduxjs/toolkit';
import {api as SF_APIS} from '../../../Api/api';
import {USER} from './authSlice';
import RNFetchBlob from "react-native-blob-util";


// SAP API Credentials
const SAP_USERNAME = 'sb-f3945bb7-eadf-4b64-bbc4-a3ccb47173b5!b405227|it-rt-ramky-test-tyduy8ui!b182722';
const SAP_PASSWORD = 'c4cb8013-d03c-4ac3-9aee-53d4736d4d4e$mhe2SgyX6QtlxJMX4p_gDJhAJLlN5ZJ5n0cjDauHdyA=';
const SAP_BASE_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/InvoiceDetails';
const SAP_PDF_BASE_URL = 'https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test';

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

const fetchSAPInvoiceDetails = async (documentNumber: string): Promise<SAPInvoiceDetail[]> => {
  try {
    console.log('🔍 Starting SAP API call for document:', documentNumber);
    const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
    console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
    
    const url = `${SAP_BASE_URL}?%24DocumentNumber=%27${documentNumber}%27`;
    console.log('🌐 SAP API URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 SAP API Response status:', response.status);
    console.log('📡 SAP API Response headers:', response.headers);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ SAP API error response:', errorText);
      throw new Error(`SAP API error: ${response.status} - ${errorText}`);
    }

    const data: SAPInvoiceResponse = await response.json();
    console.log('✅ SAP API Response data:', data);
    
    const invoiceDetails = data.InvoiceDetailsSet?.InvoiceDetails || [];
    console.log('📋 Invoice details extracted:', invoiceDetails);
    
    return invoiceDetails;
  } catch (error: any) {
    console.error('❌ Error fetching SAP invoice details for document', documentNumber, ':', error);
    console.error('❌ Error details:', error.message);
    return [];
  }
};

export const getSapDocumentList = createAsyncThunk(
  "user/getSapDocumentList",
  async ({ documentNumber }: { documentNumber: string }, { rejectWithValue }) => {
    try {
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?$DocumentNumber='${documentNumber}'`;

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

      const data = await response.json();

      // ✅ Extract correctly
      const documents = data?.BookingDocumentListSet?.BookingDocumentList;

      // Ensure it's always an array (sometimes backend sends single object)
      const normalizedDocs = Array.isArray(documents) ? documents : [documents];

      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch SAP documents");
    }
  }
);




export const getSapDocument = createAsyncThunk(
  "user/getSapDocument",
  async (
    { documentNumber, documentType }: { documentNumber: string; documentType: string },
    { rejectWithValue }
  ) => {
    try {

      console.log("credentials -->", documentNumber, documentType)
      const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
      const url = `https://ramky-test-tyduy8ui.it-cpi024-rt.cfapps.eu10-002.hana.ondemand.com/http/Test/BookingDocuments?$DocumentNumber='${documentNumber}'&DocumentType='${documentType}'`;

      const res = await RNFetchBlob.config({ fileCache: true }).fetch("GET", url, {
        Authorization: `Basic ${credentials}`,
        Accept: "application/pdf", // ✅ explicitly request PDF
      });

      const headers = res.info().headers;
      const contentType =
        headers["Content-Type"] || headers["content-type"] || "";

      console.log("📌 SAP Headers:", headers);
      console.log("📌 Response status:", res.info().status);

      // If not PDF, log first 500 chars of body to inspect
      if (!contentType.toLowerCase().includes("pdf")) {
        const rawText = await res.text();
        console.log("📌 SAP Non-PDF Response:", rawText.slice(0, 500));
        throw new Error(`SAP did not return a valid PDF (content-type: ${contentType})`);
      }

      // ✅ Convert to base64 if it's PDF
      const base64Data = await res.readFile("base64");

      return { pdfBase64: base64Data, documentNumber, documentType };
    } catch (error: any) {
      console.error("📌 SAP Fetch Error:", error);
      return rejectWithValue(error.message || "Failed to fetch SAP document");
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

// Utility function to fetch PDF document from SAP
const fetchPDFDocument = async (documentNumber: string, documentType: string = 'INV'): Promise<Blob> => {
  try {
    console.log('🔍 Starting PDF API call for document:', documentNumber, 'type:', documentType);
    const credentials = btoa(`${SAP_USERNAME}:${SAP_PASSWORD}`);
    console.log('🔑 Credentials encoded:', credentials.substring(0, 20) + '...');
    
    const url = `${SAP_PDF_BASE_URL}/BookingDocuments?%24DocumentNumber=%27${documentNumber}%27&DocumentType=%27${documentType}%27`;
    console.log('🌐 PDF API URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 PDF API Response status:', response.status);
    console.log('📡 PDF API Response headers:', response.headers);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ PDF API error response:', errorText);
      throw new Error(`PDF API error: ${response.status} - ${errorText}`);
    }

    const blob = await response.blob();
    console.log('✅ PDF blob received, size:', blob.size, 'bytes');
    
    return blob;
  } catch (error: any) {
    console.error('❌ Error fetching PDF document for document', documentNumber, ':', error);
    console.error('❌ Error details:', error.message);
    throw error;
  }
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


// ✅ Get Dashboard Data
export const getDashboardData = createAsyncThunk<
  DashboardData, // Returned value
  DashboardRequestParams, // Params passed in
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
      
      // Skip items where SapId is empty or null
      if (!updatedInvoice.SapId || updatedInvoice.SapId.trim() === '') {
        console.log('Skipping UpdatedInvoice with empty SapId:', updatedInvoice);
        continue;
      }
      
      const sapInvoices = [];
      
      // Fetch SAP details for this SapId
      console.log('Fetching SAP details for SapId:', updatedInvoice.SapId);
      const sapDetails = await fetchSAPInvoiceDetails(updatedInvoice.SapId);
      console.log('SAP details received:', sapDetails);
      
      if (sapDetails && sapDetails.length > 0) {
        const mappedSapInvoices = sapDetails.map(mapSAPInvoiceToTarget);
        console.log('Mapped SAP invoices:', mappedSapInvoices);
        sapInvoices.push(...mappedSapInvoices);
      } else {
        console.log('No SAP data available for SapId:', updatedInvoice.SapId);
      }

      // Create the merged invoice object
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

export const getBlogs = createAsyncThunk<BlogsResponse, {rejectValue: any}>(
  `${USER}/getBlogs`,
  async (params, {rejectWithValue}) => {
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
  {rejectValue: any}
>(`${USER}/getServices`, async (params, {rejectWithValue}) => {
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

}

export interface SapDocumentResponse {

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



