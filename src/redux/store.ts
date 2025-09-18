// src/redux/store.ts
import {configureStore} from '@reduxjs/toolkit';
import {persistStore, persistReducer, PersistConfig} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthSlice, AuthState} from './Slices/authSlice/authSlice';
// import productsReducer from './Slices/productSlice/productSlice';
import logger from 'redux-logger';
import {combineReducers} from 'redux';

const persistConfig: PersistConfig<AuthState> = {
  key: 'auth',
  storage: AsyncStorage,
  // Blacklist large data objects to prevent database overflow
  blacklist: [
    'SapDocumentList',        // Large PDF base64 data
    'sapPaymentDetails',      // Large payment data
    'bookingDetails',         // Large booking data  
    'documents',              // Large document data
    'SapDocument',            // Large individual document data
    'bookingInvoices',        // Large invoice data
    'AccountStatement',       // Large statement data
    'projects',               // Large project data
    'events',                 // Large events data
    'blogs',                  // Large blog data
    'services',               // Large services data
    'handoverData',           // Large handover data
    'newHandoverData',        // Large new handover data
  ],
};

const rootReducer = combineReducers({
  [AuthSlice.name]: persistReducer(persistConfig, AuthSlice.reducer),
  // products: productsReducer,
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
