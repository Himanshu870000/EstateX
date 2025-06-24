// themeSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  theme: 'system', // can be: 'light', 'dark', 'red', 'amaze', or 'system'
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state:any, action:any) => {
      state.theme = action.payload; // payload should be a valid theme string
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
