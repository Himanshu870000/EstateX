import axios, {AxiosRequestConfig, AxiosResponse, AxiosError} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CLIENT_SECRET,
  GRANT_TYPE,
  SFDC_CLIENT_ID,
  SFDC_ENDPOINT,
  SFDC_TOKEN_ENDPOINT,
} from '../constants/server_constants';
import {SFDC_AUTH_TOKEN} from '../constants/async_constants';

let tokenRetrievalAttempts = 0;
const maxTokenRetrievalAttempts = 3;

export const refreshAccessToken = async (): Promise<void> => {
  try {
    await axios
      .post(
        SFDC_TOKEN_ENDPOINT,
        {
          client_id: SFDC_CLIENT_ID,
          client_secret: CLIENT_SECRET,
          grant_type: GRANT_TYPE,
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      )
      .then((response: AxiosResponse) => {
        console.log('SFDC token response: ', response);
        if (response?.data?.access_token) {
          console.log('setting access token');
          AsyncStorage.setItem(SFDC_AUTH_TOKEN, response.data.access_token);
        }
      })
      .catch((error: AxiosError) => {
        console.error('Error refreshing access token:', error);
        tokenRetrievalAttempts++;
        if (tokenRetrievalAttempts < maxTokenRetrievalAttempts) {
          setTimeout(() => {
            refreshAccessToken();
          }, 500);
        } else {
          console.error('Maximum token retrieval attempts reached');
        }
      });
  } catch (e) {
    console.log('Error: ' + e);
  }
};

export const api = axios.create({
  baseURL: SFDC_ENDPOINT,
});

api.interceptors.request.use(
  async (config: AxiosRequestConfig): Promise<AxiosRequestConfig> => {
    const accessToken = await AsyncStorage.getItem(SFDC_AUTH_TOKEN);
    console.log('accessToken====>>>>>', accessToken);
    if (config.headers) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  async (error: AxiosError): Promise<any> => {
    if (error.response && error.response.status === 401) {
      console.log('--- inside response interceptor');
      try {
        await refreshAccessToken();
        return api(error.config as AxiosRequestConfig);
      } catch (refreshError) {
        console.error('Error refreshing access token:', refreshError);
        throw refreshError;
      }
    }
    throw error;
  },
);
