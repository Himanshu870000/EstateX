import {createAsyncThunk} from '@reduxjs/toolkit';
import {api as SF_APIS} from '../../../Api/api';
import {USER} from './authSlice';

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
  property_id: string,
  visit_date: string,
  visit_time: string,
  visit_type: string,
  visit_details: string,
  visitor_Email: string
}
export interface RescheduleVisitParams {
  visitId: string,
  visit_Date: string,
  Visit_Time: string,
  reasonReschedule: string,
  visit_Detail: string
}

export interface VisitCancelParams {
  visitId: string;
  reason_Cancellation: string;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
}

export interface UserFacingIssue {
  message: string;
}

export interface DashboardData {}
export interface Projects {}
export interface BookingList {}
export interface BookingDetails {}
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

// Unit Details Types 

export interface UnitDetailsRequestParams {
  userEmail: string;
  bookingId: string;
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
  current_project: CurrentProject;
  data: Unit[];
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
  UserFacingIssue, // Returned value
  void, // No parameters expected here
  {rejectValue: any}
>(`${USER}/postFaceIssue`, async (_, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.post(`apexrest/userLogin`);
    return response.data as UserFacingIssue;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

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
  void,
  {rejectValue: any}
>(`${USER}/getProjects`, async (_, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/projects`);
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
    const response = await SF_APIS.get(
      `apexrest/projectUpdates?projectName=Ramky One Astra`,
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
  {rejectValue: any}
>(`${USER}/getEvents`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/events`);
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
    const response = await SF_APIS.patch(
      `apexrest/visits`,
      params
    );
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
    console.log("scheduleparams==========",params);
    const response = await SF_APIS.post(
      `apexrest/visits`,
      params
    );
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
    const response = await SF_APIS.patch(
      `apexrest/visits`,
      params
    );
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
  invoices: [];
}
export interface BlogsResponse {
  invoices: [];
}

export interface ServicesResponse {
  invoices: [];
}

// ✅ Get Referrals List
export const getReferrals = createAsyncThunk<
  ReferralsResponse,
  {userEmail: string},
  {rejectValue: any}
>(`${USER}/getReferrals`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/referalDetails?userEmail=${params.userEmail}`,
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
  company: string;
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

export const getInvoices = createAsyncThunk<
  InvoiceResponse,
  {userEmail: string},
  {rejectValue: any}
>(`${USER}/getInvoices`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/invoice?userEmail=${params.userEmail}`,
    );
    return response.data as InvoiceResponse;
  } catch (error: any) {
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


//Get unit details

export const getUnitDetails = createAsyncThunk<
  UnitDetailsResponse,
  UnitDetailsRequestParams,
  { rejectValue: string }
>(`${USER}/getUnitDetails`, async (params, { rejectWithValue }) => {
  try {
    const response = await SF_APIS.get(
      `apexrest/unitDetails?userEmail=${params.userEmail}&bookingId=${params.bookingId}`
    );
    return response.data as UnitDetailsResponse;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Something went wrong');
  }
});


