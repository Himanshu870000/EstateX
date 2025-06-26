import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {getDashboardData, getOtp, postFaceIssue} from './thunk';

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

export interface AuthState {
  userInfo?: UserInfo;
  is_login: boolean;
  loading: boolean;
  loginIssue?: UserFacingIssue;
  dashboardData?: DashboardData;
}

const initialState: AuthState = {
  userInfo: undefined,
  is_login: false,
  loading: false,
  loginIssue: undefined,
  dashboardData: undefined,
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
  },
});

// ✅ Export actions and reducer
export const {updateIsLogin} = AuthSlice.actions;
export default AuthSlice.reducer;
