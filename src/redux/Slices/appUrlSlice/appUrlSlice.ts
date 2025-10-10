import { createSlice } from '@reduxjs/toolkit';
import { fetchAppUrls } from './thunk';

export const APPURLSLISE = 'appUrls';

const initialState = {
  appUrls: {
    SAP_AUTHORIZATION: '',
    SAP_BASE_URL: '',
    SAP_COOKIE: '',
    SFDC_CLIENT_SECRET: '',
    SFDC_GRANT_TYPE: '',
    SFDC_CLIENT_ID: '',
    SFDC_ENDPOINT: '',
    SFDC_TOKEN_ENDPOINT: '',
  },
  isLoading: false,
  error: null,
};

export const AppUrlSlice = createSlice({
  name: APPURLSLISE,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchAppUrls.pending, state => {
        state.isLoading = true;
      })
      .addCase(fetchAppUrls.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appUrls = {
          ...state.appUrls,
          ...action.payload, // payload already has flat keys
        };
      })
      
      .addCase(fetchAppUrls.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Something went wrong';
      });
  },
});

export default AppUrlSlice.reducer;
 