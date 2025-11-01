// src/redux/store.ts
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, PersistConfig } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthSlice, AuthState } from './Slices/authSlice/authSlice';
import { AppUrlSlice } from './Slices/appUrlSlice/appUrlSlice'; 
import { createLogger } from 'redux-logger';
import { combineReducers } from 'redux';

// Configure Redux logger with safe limits to prevent crashes from deep state objects
const logger = createLogger({
  // Limit the depth of state/action logging to prevent formatValue overflow
  level: 'log',
  collapsed: true, // Collapse logs by default for better readability
  duration: false,
  timestamp: false,
  diff: false, // Disable diffing for performance
  
  // Custom state transformer to safely handle large objects
  stateTransformer: (state: any) => {
    // Limit depth and prevent logging of large SAP data objects
    const safePaths = ['user.sapStatementData', 'user.sapPaymentDetails', 'user.SapDocumentList'];
    const safeState = { ...state };
    
    if (safeState.user) {
      safeState.user = {
        ...safeState.user,
        // Replace large objects with metadata to prevent formatValue overflow
        sapStatementData: safeState.user.sapStatementData 
          ? `[Object with ${Object.keys(safeState.user.sapStatementData).length} keys]`
          : undefined,
        sapPaymentDetails: safeState.user.sapPaymentDetails
          ? `[Array with ${safeState.user.sapPaymentDetails?.length || 0} items]`
          : undefined,
        SapDocumentList: safeState.user.SapDocumentList
          ? `[Object - truncated for performance]`
          : undefined,
      };
    }
    
    return safeState;
  },
  
  // Only log in development mode
  predicate: () => __DEV__,
});

const persistConfig: PersistConfig<AuthState> = {
  key: 'auth',
  storage: AsyncStorage,
  blacklist: [
    'SapDocumentList',
    'sapPaymentDetails',
    'bookingDetails',
    'documents',
    'SapDocument',
    'bookingInvoices',
    'AccountStatement',
    'projects',
    'events',
    'blogs',
    'services',
    'handoverData',
    'newHandoverData',
  ],
};

const rootReducer = combineReducers({
  [AuthSlice.name]: persistReducer(persistConfig, AuthSlice.reducer),
  [AppUrlSlice.name]: AppUrlSlice.reducer, // ✅ added new reducer
});

const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(logger),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
