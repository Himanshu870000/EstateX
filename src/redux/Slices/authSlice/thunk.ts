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
export interface Faqs {}
export interface Visits {}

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
  {rejectValue: any}
>(`${USER}/getProjects`, async (params, {rejectWithValue}) => {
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
  Events, // Returned value
  {rejectValue: any}
>(`${USER}/getEvents`, async (params, {rejectWithValue}) => {
  try {
    const response = await SF_APIS.get(`apexrest/events`);
    return response.data as Events;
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
    return response.data as Events;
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
      `apexrest/visits?userEmail=dhayalan2531@gmail.com&visitId=a1tIn000000DGwJIAW`,
    );
    return response.data as Visits;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
