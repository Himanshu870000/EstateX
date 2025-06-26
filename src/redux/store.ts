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
