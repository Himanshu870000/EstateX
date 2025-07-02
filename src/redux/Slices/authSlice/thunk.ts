import {createAsyncThunk} from '@reduxjs/toolkit';
import {api as SF_APIS} from '../../../Api/api';
import {USER} from './authSlice';

export interface GetUserDetailsParams {
  user_email: string;
}

export interface DashboardRequestParams {
  user_id: string;
}
export interface BookingRequestParams {
  userEmail:string,
  bookingId:string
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
      `apexrest/dashBoardDetails?userId=${params.user_id}`,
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
    const response = await SF_APIS.get(
      `apexrest/projects`,
    );
    return response.data as DashboardData;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});

// ✅ Get Booking List
export const getBookingList = createAsyncThunk<
BookingList, // Returned value
BookingRequestParams,//req param
  {rejectValue: any}
>(`${USER}/getBookings`, async (params, {rejectWithValue}) => {
  try {
    console.log(params);
    
    const response = await SF_APIS.get(
      `apexrest/bookingDetails?userEmail=${params?.userEmail}&bookingId=a1GIn000000jXspMAE`,
    );
    return response.data as DashboardData;
  } catch (error: any) {
    return rejectWithValue(error);
  }
});
