import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  getBookingList,
  getBookingListDetails,
  getDashboardData,
  getOtp,
  getVisits,
  postFaceIssue,
} from './thunk';

export const USER = 'user';

export interface UserInfo {
  id: string;
  name: string;
  email: string;
}

export interface UserFacingIssue {
  message: string;
}

export interface DashboardData {}

export interface BookingData {}

export interface BookingDetails {}

export interface VisitDetails {}

export interface AuthState {
  userInfo?: UserInfo;
  is_login: boolean;
  loading: boolean;
  loginIssue?: UserFacingIssue;
  dashboardData?: DashboardData;
  bookingData?: BookingData;
  bookingDetails?: BookingDetails;
  visitDetails?: VisitDetails;
}

const initialState: AuthState = {
  userInfo: undefined,
  is_login: false,
  loading: false,
  loginIssue: undefined,
  dashboardData: undefined,
  bookingData: undefined,
  bookingDetails: undefined,
};

export const AuthSlice = createSlice({
  name: USER,
  initialState,
  reducers: {
    updateIsLogin: (state, action: PayloadAction<boolean>) => {
      state.is_login = action.payload;
    },
  },
  extraReducers: builder => {
    // get Otp and User info
    builder
      .addCase(getOtp.pending, state => {
        state.loading = true;
      })
      .addCase(getOtp.fulfilled, (state, action: PayloadAction<UserInfo>) => {
        state.userInfo = action.payload;
        state.loading = false;
      })
      .addCase(getOtp.rejected, state => {
        state.loading = false;
      });

    // Post user issue while login
    builder
      .addCase(postFaceIssue.pending, state => {
        state.loading = true;
      })
      .addCase(
        postFaceIssue.fulfilled,
        (state, action: PayloadAction<UserFacingIssue>) => {
          state.loginIssue = action.payload;
          state.loading = false;
        },
      )
      .addCase(postFaceIssue.rejected, state => {
        state.loading = false;
      });

    // get dashboard data
    builder
      .addCase(getDashboardData.pending, state => {
        state.loading = true;
      })
      .addCase(
        getDashboardData.fulfilled,
        (state, action: PayloadAction<DashboardData>) => {
          state.dashboardData = action.payload;
          state.loading = false;
        },
      )
      .addCase(getDashboardData.rejected, state => {
        state.loading = false;
      });

    // get Booking records

    builder
      .addCase(getBookingList.pending, state => {
        state.loading = true;
      })
      .addCase(
        getBookingList.fulfilled,
        (state, action: PayloadAction<BookingData>) => {
          state.bookingData = action.payload;
          state.loading = false;
        },
      )
      .addCase(getBookingList.rejected, state => {
        state.loading = false;
      });

    // get Booking Details

    builder
      .addCase(getBookingListDetails.pending, state => {
        state.loading = true;
      })
      .addCase(
        getBookingListDetails.fulfilled,
        (state, action: PayloadAction<BookingDetails>) => {
          state.bookingDetails = action.payload;
          state.loading = false;
        },
      )
      .addCase(getBookingListDetails.rejected, state => {
        state.loading = false;
      });

    builder
      .addCase(getVisits.pending, state => {
        state.loading = true;
      })
      .addCase(
        getVisits.fulfilled,
        (state, action: PayloadAction<VisitDetails>) => {
          state.visitDetails = action.payload;
          state.loading = false;
        },
      )
      .addCase(getVisits.rejected, state => {
        state.loading = false;
      });
  },
});

// ✅ Export actions and reducer
export const {updateIsLogin} = AuthSlice.actions;
export default AuthSlice.reducer;
