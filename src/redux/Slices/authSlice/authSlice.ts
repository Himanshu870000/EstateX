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
  SupportApiResponse,
  getSupportDetails,
  postSupportRating,
  SupportRatingResponse,
  raiseCaseAgain,
  RaiseCaseAgainResponse,
  registerEvent,
  getBankPartners,
  BankPartner,
  getInvoices,
  InvoiceResponse,
  BlogsResponse,
  getBlogs,
  getServices,
  ServicesResponse,
  getHandoverData,
  HandoverProject,
  updateHandover,
  getNewHandoverData,
  NewHandoverResponse,
  submitHandoverData,
  SubmitHandoverResponse,
  getDocuments,
  DocumentResponse,
  getUnitList,
  getUnitDetails,
  UnitDetailsResponse,
  getLetsTalk,
  LetsTalkResponse,
  scheduleVisit,
  visitFeedback,
  reScheduleVisit,
  UnitDetailsResponse1,
  getSapDocumentList,
  SapDocumentListResponse,
  SapDocumentResponse,
  getSapDocument,
  getInvoicesForDocument,
  getSAPStatementOfAccount,
  getSAPPaymentDetails,
  getStatementAccount,
  getAppVersion,
  uploadTDSDocument,
  TDSUploadResponse,
  deleteAccount,
  DeleteAccountRequest,
  DeleteAccountResponse
} from './thunk';

export const USER = 'user';

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  customerData?: {
    matchedUser?: {
      Email?: string;
      Name?: string;
      Phone?: string;
    };
    customerValidate?: string;
    otp?: string;
  };
}

export interface UserFacingIssue {
  message: string;
}

export interface DashboardData { }

export interface BookingData { }

export interface BookingDetails {
  booking_data?: {
    project?: string;
    payment_plan?: {
      payment_list?: Array<any>;
      payment_summary?: {
        total?: string;
        amount_due?: string;
        amount_paid?: string;
      };
    };
    documents?: Array<{
      document_title?: string;
      document_url?: string;
    }>;
    booking_id?: string;
    booking_details?: {
      booking_date?: string;
      number_of_car_parks?: string;
      flat_or_villa?: string;
      property_value_gst_excluded?: string;
      tower_block_villa?: string;
      other_charges_gst_excluded?: string;
      unit_type?: string;
      maintenance?: string;
      unit_number?: string;
      corpus_fund?: string;
      square_feet?: string;
      legal_documnetation_charges?: string;
    };
    applicants?: Array<{
      role?: string;
      name?: string;
    }>;
    project_image_url?: string;
    unit_image_url?: string;
  };
  bookings?: Array<any>;
}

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
  supportData?: SupportApiResponse;
  supportLoading: boolean;
  supportError?: string;
  supportRating?: SupportRatingResponse;
  supportRatingLoading: boolean;
  raiseCaseAgainLoading: boolean;
  raiseCaseAgainError?: string | null;
  registerEventLoading?: boolean;
  registerEventError?: string | null;
  registerEventSuccess?: any | null;
  bankPartners?: BankPartner[];
  bankPartnersLoading?: boolean;
  bankPartnersError?: string | null;
  invoices?: InvoiceResponse;
  invoicesLoading?: boolean;
  invoicesError?: string | null;
  blogs?: BlogsResponse;
  services?: ServicesResponse;
  handoverData?: HandoverProject[];
  handoverLoading?: boolean;
  handoverError?: string | null;
  updateHandoverLoading?: boolean;
  updateHandoverError?: string | null;
  updateHandoverSuccess?: boolean;
  newHandoverData?: NewHandoverResponse;
  newHandoverLoading?: boolean;
  newHandoverError?: string | null;
  submitHandoverLoading?: boolean;
  submitHandoverError?: string | null;
  submitHandoverSuccess?: boolean;
  currentProjectId: string | null;
  currentFeedbackStatus: boolean | null;
  activeVisitTab: string | null;
  documents?: DocumentResponse;
  unitDetails?: UnitDetailsResponse1;
  unitList?: UnitDetailsResponse;
  unitDetailsLoading: boolean;
  unitListLoading: boolean;
  unitDetailsError?: string | null;
  unitListError?: string | null;
  letsTalkData?: LetsTalkResponse;
  letsTalkLoading?: boolean;
  letsTalkError?: string | null;
  SapDocumentList?: SapDocumentListResponse;
  SapDocument?: SapDocumentResponse;
  bookingInvoices?: any;
  sapStatementData?: any;
  sapPaymentDetails?: any;
  AppVersion?: any;
  AccountStatement?: any;
  accountStatementLoading?: boolean;
  accountStatementError?: string | null;
  tdsUploadLoading?: boolean;
  tdsUploadError?: string | null;
  tdsUploadSuccess?: boolean;
  isDeletingAccount?: boolean;
  deleteAccountSuccess?: boolean;
  deleteAccountError?: string | null;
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
  supportData: undefined,
  supportLoading: false,
  supportError: undefined,
  supportRating: undefined,
  supportRatingLoading: false,
  raiseCaseAgainLoading: false,
  raiseCaseAgainError: null,
  registerEventLoading: false,
  registerEventError: null,
  registerEventSuccess: null,
  bankPartners: undefined,
  bankPartnersLoading: false,
  bankPartnersError: null,
  invoices: undefined,
  invoicesLoading: false,
  invoicesError: null,
  handoverData: undefined,
  handoverLoading: false,
  handoverError: null,
  updateHandoverLoading: false,
  updateHandoverError: null,
  updateHandoverSuccess: false,
  newHandoverData: undefined,
  newHandoverLoading: false,
  newHandoverError: null,
  submitHandoverLoading: false,
  submitHandoverError: null,
  submitHandoverSuccess: false,
  currentProjectId: null,
  currentFeedbackStatus: null,
  activeVisitTab: null,
  blogs: undefined,
  services: undefined,
  documents: undefined,
  unitDetails: undefined,
  letsTalkData: undefined,
  letsTalkLoading: false,
  letsTalkError: null,
  unitList: undefined,
  unitDetailsLoading: false,
  unitListLoading: false,
  unitDetailsError: null,
  unitListError: null,
  SapDocumentList: undefined,
  SapDocument: undefined,
  bookingInvoices: undefined,
  sapStatementData: undefined,
  sapPaymentDetails: undefined,
  accountStatementLoading: false,
  accountStatementError: null,
  tdsUploadLoading: false,
  tdsUploadError: null,
  tdsUploadSuccess: false,
  isDeletingAccount: false,
  deleteAccountSuccess: false,
  deleteAccountError: null,
};

export const AuthSlice = createSlice({
  name: USER,
  initialState,
  reducers: {
    updateIsLogin: (state, action: PayloadAction<boolean>) => {
      state.is_login = action.payload;
    },
    clearSupportCase: state => {
      state.supportCase = undefined;
    },
    setCurrentProjectId: (state, action: PayloadAction<string | null>) => {
      state.currentProjectId = action.payload;
    },
    updateCurrentFeedbackStatus: (state, action: PayloadAction<boolean | null>) => {
      // console.log('🔍 Redux - updateCurrentFeedbackStatus called with:', action.payload);
      // console.log('🔍 Redux - previous currentFeedbackStatus:', state.currentFeedbackStatus);
      state.currentFeedbackStatus = action.payload;
      // console.log('🔍 Redux - new currentFeedbackStatus:', state.currentFeedbackStatus);
    },
    setCurrentVisit: (state, action: PayloadAction<any>) => {
      // console.log('🔍 Redux - setCurrentVisit called with:', action.payload);
      if (state.visits) {
        state.visits.current_visit = action.payload;
        // console.log('🔍 Redux - current_visit updated:', state.visits.current_visit);
      }
    },
    setActiveVisitTab: (state, action: PayloadAction<string | null>) => {
      // console.log('🔍 Redux - setActiveVisitTab called with:', action.payload);
      state.activeVisitTab = action.payload;
      // console.log('🔍 Redux - activeVisitTab updated:', state.activeVisitTab);
    },
    logout: () => initialState,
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
        // Update the visits state with new data
        state.visits = action.payload;

        // If the API response contains current_visit data, use it
        // This ensures we get the fresh unit_details and booking_id from the API
        if (action.payload?.current_visit) {
          // console.log('🔍 Redux - getVisits: Using API current_visit data:', action.payload.current_visit);
        }

        state.loading = false;
      })
      .addCase(getVisits.rejected, state => {
        state.loading = false;
      });
    // scheduleVisit
    builder
      .addCase(scheduleVisit.pending, state => {
        state.loading = true;
      })
      .addCase(scheduleVisit.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
      })
      .addCase(scheduleVisit.rejected, state => {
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
    // getSupportDetails
    builder
      .addCase(getSupportDetails.pending, state => {
        state.supportLoading = true;
        state.supportError = undefined;
      })
      .addCase(
        getSupportDetails.fulfilled,
        (state, action: PayloadAction<SupportApiResponse>) => {
          state.supportData = action.payload;
          state.supportLoading = false;
        },
      )
      .addCase(getSupportDetails.rejected, (state, action) => {
        state.supportLoading = false;
        state.supportError = action.error.message;
      });
    // postSupportRating
    builder
      .addCase(postSupportRating.pending, state => {
        state.supportRatingLoading = true;
      })
      .addCase(
        postSupportRating.fulfilled,
        (state, action: PayloadAction<SupportRatingResponse>) => {
          state.supportRating = action.payload;
          state.supportRatingLoading = false;
        },
      )
      .addCase(postSupportRating.rejected, state => {
        state.supportRatingLoading = false;
      });
    // raiseCaseAgain
    builder
      .addCase(raiseCaseAgain.pending, state => {
        state.raiseCaseAgainLoading = true;
        state.raiseCaseAgainError = null;
      })
      .addCase(raiseCaseAgain.fulfilled, (state, action) => {
        state.raiseCaseAgainLoading = false;
        // Clear any previous errors
        state.raiseCaseAgainError = null;
      })
      .addCase(raiseCaseAgain.rejected, (state, action) => {
        state.raiseCaseAgainLoading = false;
        state.raiseCaseAgainError = action.error?.message || 'Failed to raise case again';
      });
    // registerEvent
    builder
      .addCase(registerEvent.pending, state => {
        state.registerEventLoading = true;
        state.registerEventError = null;
        state.registerEventSuccess = null;
      })
      .addCase(registerEvent.fulfilled, (state, action) => {
        state.registerEventLoading = false;
        state.registerEventSuccess = action.payload;
      })
      .addCase(registerEvent.rejected, (state, action) => {
        state.registerEventLoading = false;
        state.registerEventError =
          action.error?.message || 'Registration failed';
      });
    // getBankPartners
    builder
      .addCase(getBankPartners.pending, state => {
        state.bankPartnersLoading = true;
        state.bankPartnersError = null;
      })
      .addCase(getBankPartners.fulfilled, (state, action) => {
        state.bankPartnersLoading = false;
        state.bankPartners = action.payload;
      })
      .addCase(getBankPartners.rejected, (state, action) => {
        state.bankPartnersLoading = false;
        state.bankPartnersError =
          action.error?.message || 'Failed to fetch bank partners';
      });
    // getInvoices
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
      });

    // getHandoverData
    builder
      .addCase(getHandoverData.pending, state => {
        state.handoverLoading = true;
        state.handoverError = null;
      })
      .addCase(getHandoverData.fulfilled, (state, action) => {
        state.handoverLoading = false;
        state.handoverData = action.payload;
      })
      .addCase(getHandoverData.rejected, (state, action) => {
        state.handoverLoading = false;
        state.handoverError = action.payload || 'Failed to fetch handover data';
      });

    // updateHandover
    builder
      .addCase(updateHandover.pending, state => {
        state.updateHandoverLoading = true;
        state.updateHandoverError = null;
        state.updateHandoverSuccess = false;
      })
      .addCase(updateHandover.fulfilled, (state, action) => {
        state.updateHandoverLoading = false;
        state.updateHandoverSuccess = true;
      })
      .addCase(updateHandover.rejected, (state, action) => {
        state.updateHandoverLoading = false;
        let errorMsg = 'Failed to update handover';
        if (typeof action.payload === 'string') {
          errorMsg = action.payload;
        } else if (action.payload) {
          errorMsg = JSON.stringify(action.payload);
        }
        state.updateHandoverError = errorMsg;
        state.updateHandoverSuccess = false;
      });

    // getNewHandoverData
    builder
      .addCase(getNewHandoverData.pending, state => {
        state.newHandoverLoading = true;
        state.newHandoverError = null;
        // Don't clear data immediately to prevent flickering
        // The component will handle showing the right data based on project matching
      })
      .addCase(getNewHandoverData.fulfilled, (state, action) => {
        state.newHandoverLoading = false;
        state.newHandoverData = action.payload;
        state.newHandoverError = null;
      })
      .addCase(getNewHandoverData.rejected, (state, action) => {
        state.newHandoverLoading = false;
        state.newHandoverError = action.payload || 'Failed to fetch new handover data';
        // Keep previous data on error to prevent losing user's work
      });

    // submitHandoverData
    builder
      .addCase(submitHandoverData.pending, state => {
        state.submitHandoverLoading = true;
        state.submitHandoverError = null;
        state.submitHandoverSuccess = false;
      })
      .addCase(submitHandoverData.fulfilled, (state, action) => {
        state.submitHandoverLoading = false;
        state.submitHandoverSuccess = true;
      })
      .addCase(submitHandoverData.rejected, (state, action) => {
        state.submitHandoverLoading = false;
        state.submitHandoverError = action.payload || 'Failed to submit handover data';
        state.submitHandoverSuccess = false;
      });

    builder
      .addCase(getDocuments.pending, state => {
        state.loading = true;
      })
      .addCase(
        getDocuments.fulfilled,
        (state, action: PayloadAction<DocumentResponse>) => {
          state.documents = action.payload;
          state.loading = false;
        },
      )
      .addCase(getDocuments.rejected, state => {
        state.loading = false;
      })

    builder
      .addCase(visitFeedback.pending, state => {
        state.loading = true;
      })
      .addCase(
        visitFeedback.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
        },
      )
      .addCase(visitFeedback.rejected, state => {
        state.loading = false;
      });
    builder
      .addCase(reScheduleVisit.pending, state => {
        state.loading = true;
      })
      .addCase(
        reScheduleVisit.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
        },
      )
      .addCase(reScheduleVisit.rejected, state => {
        state.loading = false;
      });

    // Get Unit List
    builder
      .addCase(getUnitList.pending, (state) => {
        state.unitListLoading = true;
        state.unitListError = null;
      })
      .addCase(getUnitList.fulfilled, (state, action: PayloadAction<UnitDetailsResponse>) => {
        state.unitList = action.payload;
        state.unitListLoading = false;
      })
      .addCase(getUnitList.rejected, (state, action) => {
        state.unitListLoading = false;
        state.unitListError = action.payload as string || 'Failed to load unit list';
      });

    // Get Statement of Accounts
    builder
      .addCase(getUnitDetails.pending, (state) => {
        state.unitDetailsLoading = true;
        state.unitDetailsError = null;
      })
      .addCase(getUnitDetails.fulfilled, (state, action: PayloadAction<UnitDetailsResponse1>) => {
        state.unitDetails = action.payload;
        state.unitDetailsLoading = false;
      })
      .addCase(getUnitDetails.rejected, (state, action) => {
        state.unitDetailsLoading = false;
        state.unitDetailsError = action.payload as string || 'Failed to load statement of accounts';
      });
    // getLetsTalk
    builder
      .addCase(getLetsTalk.pending, state => {
        state.letsTalkLoading = true;
        state.letsTalkError = null;
      })
      .addCase(getLetsTalk.fulfilled, (state, action) => {
        state.letsTalkLoading = false;
        state.letsTalkData = action.payload;
      })
      .addCase(getLetsTalk.rejected, (state, action) => {
        state.letsTalkLoading = false;
        state.letsTalkError = action.payload || 'Failed to fetch LetsTalk data';
      });

    builder
      .addCase(getSapDocumentList.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getSapDocumentList.fulfilled,
        (state, action: PayloadAction<SapDocumentListResponse>) => {
          state.loading = false;
          state.SapDocumentList = action.payload;
        }
      )
      .addCase(getSapDocumentList.rejected, (state, action) => {
        state.loading = false;
      });

    builder
      .addCase(getSapDocument.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getSapDocument.fulfilled,
        (state, action: PayloadAction<SapDocumentResponse>) => {
          state.loading = false;
          state.SapDocument = action.payload;
        }
      )
      .addCase(getSapDocument.rejected, (state, action) => {
        state.loading = false;
      });

    // Get Invoices For Document (BookingDetailsScreen)
    builder
      .addCase(getInvoicesForDocument.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getInvoicesForDocument.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.bookingInvoices = action.payload;
        }
      )
      .addCase(getInvoicesForDocument.rejected, (state, action) => {
        state.loading = false;
      });

    // Get SAP Statement of Account
    builder
      .addCase(getSAPStatementOfAccount.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getSAPStatementOfAccount.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.sapStatementData = action.payload;
        }
      )
      .addCase(getSAPStatementOfAccount.rejected, (state, action) => {
        state.loading = false;
      });

    // Get SAP Payment Details
    builder
      .addCase(getSAPPaymentDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getSAPPaymentDetails.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.sapPaymentDetails = action.payload;
        }
      )
      .addCase(getSAPPaymentDetails.rejected, (state, action) => {
        state.loading = false;
      });

    builder
      .addCase(getStatementAccount.pending, (state) => {
        state.accountStatementLoading = true;
        state.accountStatementError = null;
      })
      .addCase(
        getStatementAccount.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.accountStatementLoading = false;
          state.AccountStatement = action.payload;
          state.accountStatementError = null;
        }
      )
      .addCase(getStatementAccount.rejected, (state, action) => {
        state.accountStatementLoading = false;
        state.accountStatementError = action.payload as string || 'Failed to load account statement';
      });

    builder
      .addCase(getAppVersion.pending, (state) => {
        state.loading = true;
      })
      .addCase(
        getAppVersion.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.AppVersion = action.payload;
        }
      )
      .addCase(getAppVersion.rejected, (state,) => {
        state.loading = false;
      });

    // uploadTDSDocument
    builder
      .addCase(uploadTDSDocument.pending, (state) => {
        state.tdsUploadLoading = true;
        state.tdsUploadError = null;
        state.tdsUploadSuccess = false;
      })
      .addCase(
        uploadTDSDocument.fulfilled,
        (state, action: PayloadAction<TDSUploadResponse>) => {
          state.tdsUploadLoading = false;
          state.tdsUploadSuccess = true;
          state.tdsUploadError = null;
        }
      )
      .addCase(uploadTDSDocument.rejected, (state, action) => {
        state.tdsUploadLoading = false;
        state.tdsUploadSuccess = false;
        state.tdsUploadError = action.payload || 'Failed to upload TDS document';
      })
      // deleteAccount
      .addCase(deleteAccount.pending, (state) => {
        state.isDeletingAccount = true;
        state.deleteAccountError = null;
        state.deleteAccountSuccess = false;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.isDeletingAccount = false;
        state.deleteAccountSuccess = true;
        state.userInfo = undefined;
        state.is_login = false;
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.isDeletingAccount = false;
        state.deleteAccountSuccess = false;
        state.deleteAccountError = action.payload as string;
      });
  },
});

// ✅ Export actions and reducer
export const { updateIsLogin, clearSupportCase, setCurrentProjectId, updateCurrentFeedbackStatus, setCurrentVisit, setActiveVisitTab, logout } =
  AuthSlice.actions;
export default AuthSlice.reducer;
