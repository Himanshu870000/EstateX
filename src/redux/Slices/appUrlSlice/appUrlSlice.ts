import { createSlice } from '@reduxjs/toolkit';
import { fetchAppUrls } from './thunk';

export const APPURLSLISE = 'appUrls';

const initialState = {
  appUrls: {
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
        // console.log('⏳ Fetching app URLs...');
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAppUrls.fulfilled, (state, action) => {
        // console.log('✅ Fetched app URLs successfully:', action.payload);
        state.isLoading = false;
        state.appUrls = {
          ...state.appUrls,
          ...action.payload,
        };
      })
      .addCase(fetchAppUrls.rejected, (state, action) => {
        console.error('❌ Failed to fetch app URLs:', action.payload);
        state.isLoading = false;
        state.error = action.payload ?? 'Something went wrong';
      });
  },
});

export default AppUrlSlice.reducer;
