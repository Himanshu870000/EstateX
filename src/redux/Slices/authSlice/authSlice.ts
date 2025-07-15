import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getBookingList,
  getBookingListDetails,
  getDashboardData,
  getOtp,
  getVisits,
  postFaceIssue,
  getProjects,
  getProjectUpdates,
  getEvents,
  getFaqs,
  getReferrals,
  addCase,
  createReferralLead,
  FaqQuestion,
  FaqCategory,
  Faqs,
  ReferralsResponse,
  AddCaseResponse,
  CreateReferralLeadResponse,
  getInvoices,
  InvoiceResponse,
  BlogsResponse,
  getBlogs,
  getServices,
  ServicesResponse,
  UnitDetailsResponse,
  getUnitDetails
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

export interface DashboardData { }

export interface BookingData { }

export interface BookingDetails { }

export interface VisitDetails { }

export interface AuthState {
  userInfo?: UserInfo;
  is_login: boolean;
  loading: boolean;
  loginIssue?: UserFacingIssue;
  dashboardData?: DashboardData;
  bookingData?: BookingData;
  bookingDetails?: BookingDetails;
  visitDetails?: VisitDetails;
  projects?: any;
  projectUpdates?: any;
  events?: any;
  faqs?: Faqs;
  visits?: any;
  referrals?: ReferralsResponse;
  supportCase?: AddCaseResponse;
  referralLead?: CreateReferralLeadResponse;
  invoices?: InvoiceResponse;
  blogs?: BlogsResponse;
  services?: ServicesResponse;
  unitDetails?: UnitDetailsResponse;
  unitDetailsLoading: boolean;
  unitDetailsError?: string;
}

const initialState: AuthState = {
  userInfo: undefined,
  is_login: false,
  loading: false,
  loginIssue: undefined,
  dashboardData: undefined,
  bookingData: undefined,
  bookingDetails: undefined,
  projects: undefined, // Add to initial state
  projectUpdates: undefined, // Add to initial state
  events: undefined,
  faqs: undefined,
  visits: undefined,
  referrals: undefined,
  supportCase: undefined,
  referralLead: undefined,
  invoices: undefined,
  blogs: undefined,
  services: undefined,
  unitDetails: undefined,
  unitDetailsLoading: false,
  unitDetailsError: undefined,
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

    // get Projects List
    builder
      .addCase(getProjects.pending, state => {
        state.loading = true;
      })
      .addCase(getProjects.fulfilled, (state, action: PayloadAction<any>) => {
        state.projects = action.payload;
        state.loading = false;
      })
      .addCase(getProjects.rejected, state => {
        state.loading = false;
      });

    // get Project Updates
    builder
      .addCase(getProjectUpdates.pending, state => {
        state.loading = true;
      })
      .addCase(
        getProjectUpdates.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.projectUpdates = action.payload;
          state.loading = false;
        },
      )
      .addCase(getProjectUpdates.rejected, state => {
        state.loading = false;
      });

    // get Events List
    builder
      .addCase(getEvents.pending, state => {
        state.loading = true;
      })
      .addCase(getEvents.fulfilled, (state, action: PayloadAction<any>) => {
        state.events = action.payload;
        state.loading = false;
      })
      .addCase(getEvents.rejected, state => {
        state.loading = false;
      });

    // get Faqs
    builder
      .addCase(getFaqs.pending, state => {
        state.loading = true;
      })
      .addCase(getFaqs.fulfilled, (state, action: PayloadAction<Faqs>) => {
        state.faqs = action.payload;
        state.loading = false;
      })
      .addCase(getFaqs.rejected, state => {
        state.loading = false;
      });

    // get Visits
    builder
      .addCase(getVisits.pending, state => {
        state.loading = true;
      })
      .addCase(getVisits.fulfilled, (state, action: PayloadAction<any>) => {
        state.visits = action.payload;
        state.loading = false;
      })
      .addCase(getVisits.rejected, state => {
        state.loading = false;
      });

    // get Referrals
    builder
      .addCase(getReferrals.pending, state => {
        state.loading = true;
      })
      .addCase(
        getReferrals.fulfilled,
        (state, action: PayloadAction<ReferralsResponse>) => {
          state.referrals = action.payload;
          state.loading = false;
        },
      )
      .addCase(getReferrals.rejected, state => {
        state.loading = false;
      });

    // addCase (Support)
    builder
      .addCase(addCase.pending, state => {
        state.loading = true;
      })
      .addCase(
        addCase.fulfilled,
        (state, action: PayloadAction<AddCaseResponse>) => {
          state.supportCase = action.payload;
          state.loading = false;
        },
      )
      .addCase(addCase.rejected, state => {
        state.loading = false;
      });

    // createReferralLead
    builder
      .addCase(createReferralLead.pending, state => {
        state.loading = true;
      })
      .addCase(
        createReferralLead.fulfilled,
        (state, action: PayloadAction<CreateReferralLeadResponse>) => {
          state.referralLead = action.payload;
          state.loading = false;
        },
      )
      .addCase(createReferralLead.rejected, state => {
        state.loading = false;
      });

    builder
      .addCase(getInvoices.pending, state => {
        state.loading = true;
      })
      .addCase(
        getInvoices.fulfilled,
        (state, action: PayloadAction<InvoiceResponse>) => {
          state.invoices = action.payload;
          state.loading = false;
        },
      )
      .addCase(getInvoices.rejected, state => {
        state.loading = false;
      });

    builder
      .addCase(getBlogs.pending, state => {
        state.loading = true;
      })
      .addCase(
        getBlogs.fulfilled,
        (state, action: PayloadAction<BlogsResponse>) => {
          state.blogs = action.payload;
          state.loading = false;
        },
      )
      .addCase(getBlogs.rejected, state => {
        state.loading = false;
      });

    builder
      .addCase(getServices.pending, state => {
        state.loading = true;
      })
      .addCase(
        getServices.fulfilled,
        (state, action: PayloadAction<ServicesResponse>) => {
          state.services = action.payload;
          state.loading = false;
        },
      )
      .addCase(getServices.rejected, state => {
        state.loading = false;
      })

    // get unit details
    builder
      .addCase(getUnitDetails.pending, (state) => {
        state.unitDetailsLoading = true;
        state.unitDetailsError = undefined;
      })
      .addCase(getUnitDetails.fulfilled, (state, action: PayloadAction<UnitDetailsResponse>) => {
        state.unitDetails = action.payload;
        state.unitDetailsLoading = false;
      })
      .addCase(getUnitDetails.rejected, (state, action) => {
        state.unitDetailsLoading = false;
        state.unitDetailsError = action.payload || 'Failed to fetch unit details';
      });

  },
});

// ✅ Export actions and reducer
export const { updateIsLogin } = AuthSlice.actions;
export default AuthSlice.reducer;
