import React, {useState, useContext, useCallback, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Keyboard,
  Alert,
  AppState,
  Platform,
  RefreshControl,
  KeyboardAvoidingView,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import BackButton from '../../ReusableComponents/BackButton';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation} from '@react-navigation/native';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import DatePicker from 'react-native-date-picker';
import {useAppDispatch} from '../../screens/SplashScreen';
import {reScheduleVisit, getVisits} from '../../redux/Slices/authSlice/thunk';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {RFValue} from 'react-native-responsive-fontsize';
import moment from 'moment';
import {ThemeContext} from '../../theme/ThemeProvider';
import {wp} from '../../Utils/Responsive';

const GradientText = ({text}: {text: string}) => {
  const {colors} = useContext(ThemeContext);

  if (colors.currentTheme === 'dark') {
    return (
      <BaseText
        style={{fontSize: RFValue(11), fontWeight: 'bold', color: colors.text}}>
        {text}
      </BaseText>
    );
  }
  return (
    <MaskedView
      maskElement={
        <BaseText style={{fontSize: RFValue(11), fontWeight: 'bold'}}>
          {text}
        </BaseText>
      }>
      <LinearGradient
        colors={GlobalStyles.colors.GradientColor2}
        start={{x: 1, y: 2}}
        end={{x: 1, y: 0}}>
        <BaseText
          style={{fontSize: RFValue(12), fontWeight: '400', opacity: 0}}>
          {text}
        </BaseText>
      </LinearGradient>
    </MaskedView>
  );
};

const Reschedule: React.FC = () => {
  // Component error boundary state
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [showSuccessMessage, setShowSuccessMessage] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [isRefreshingData, setIsRefreshingData] = useState(false); // Track data refresh state

  // Custom time formatting function to show AM/PM in capital letters
  const formatTimeWithCapitalAMPM = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  // Safe dispatch and selector with error handling
  let dispatch: any = null;
  let visits: any = null;
  let userInfo: any = null;
  let navigation: any = null;

  try {
    dispatch = useAppDispatch();
    const userState = useSelector((state: RootState) => state.user);
    visits = userState?.visits;
    userInfo = userState?.userInfo;
    navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  } catch (error) {
    console.error('🚨 Reschedule - Hook initialization error:', error);
    setHasError(true);
    setErrorMessage('Failed to initialize component. Please restart the app.');
  }

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  // Error boundary UI
  if (hasError) {
    return (
      <View style={styles.errorContainer}>
        <BaseTextBold style={styles.errorTitle}>
          Something went wrong
        </BaseTextBold>
        <BaseText style={styles.errorMessage}>{errorMessage}</BaseText>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setHasError(false);
            setErrorMessage('');
            // Re-initialize component
            try {
              dispatch = useAppDispatch();
              const userState = useSelector((state: RootState) => state.user);
              visits = userState?.visits;
              userInfo = userState?.userInfo;
              navigation =
                useNavigation<NativeStackNavigationProp<RootStackParamList>>();
            } catch (error) {
              console.error(
                '🚨 Reschedule - Retry initialization error:',
                error,
              );
            }
          }}>
          <BaseTextBold style={styles.retryButtonText}>Retry</BaseTextBold>
        </TouchableOpacity>
      </View>
    );
  }

  // Safe modal close handler for backdrop press
  const handleModalClose = useCallback(() => {
    try {
      // Add null checks before state updates
      if (typeof setShowSuccessMessage === 'function') {
        setShowSuccessMessage(false);
      }

      // When backdrop is pressed, go back to previous screen
      if (navigation && typeof navigation.goBack === 'function') {
        navigation.goBack();
      }
    } catch (error) {
      console.error('🚨 Reschedule - Modal close error:', error);
      // Fallback navigation with additional safety checks
      try {
        if (typeof setShowSuccessMessage === 'function') {
          setShowSuccessMessage(false);
        }
        if (navigation && typeof navigation.goBack === 'function') {
          navigation.goBack();
        }
      } catch (fallbackError) {
        console.error(
          '🚨 Reschedule - Fallback navigation error:',
          fallbackError,
        );
      }
    }
  }, [navigation]);

  // Get current visit details from Redux store
  const currentVisit = visits?.current_visit;

  // Get the actual visit data from upcoming visits array
  // Based on Redux store structure: state.user.visits.visits.visits.upcoming (three levels deep!)
  const upcomingVisits = visits?.visits?.visits?.upcoming || [];
  const currentVisitData = upcomingVisits.find(
    (visit: any) =>
      visit.visit_id === currentVisit?.visit_details?.visit_info?.visit_id,
  );

  // If no current visit data, try to get from upcoming visits
  React.useEffect(() => {
    if (!currentVisit && upcomingVisits && upcomingVisits.length > 0) {
      // Navigate back if no data is available
      navigation.goBack();
    }
  }, [currentVisit, upcomingVisits, navigation]);

  // Auto-refresh data when component mounts if no current visit data
  React.useEffect(() => {
    if (!currentVisit && userInfo?.email) {
      refreshVisitData();
    }
  }, [currentVisit, userInfo?.email]);

  // Add focus listener to refresh data when screen comes into focus
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Force re-render when screen comes into focus
      // This ensures data is refreshed after navigation
    });

    return unsubscribe;
  }, [navigation]);

  // Refresh data when screen comes into focus
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (userInfo?.email) {
        refreshVisitData();
      }
    });

    return unsubscribe;
  }, [navigation, userInfo?.email]);

  // Function to refresh visit data
  const refreshVisitData = async () => {
    if (userInfo && typeof userInfo === 'object') {
      const userEmail = userInfo.email;
      if (userEmail) {
        setRefreshing(true);
        try {
          await dispatch(getVisits({visitId: '', userEmail}));
        } finally {
          setRefreshing(false);
        }
      }
    }
  };

  // Show loading state if no data is available
  if (!currentVisit && !upcomingVisits) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <BaseText>Loading visit details...</BaseText>
        </View>
      </View>
    );
  }

  if (!currentVisit && upcomingVisits && upcomingVisits.length === 0) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <BaseText>No upcoming visits found.</BaseText>
        </View>
      </View>
    );
  }

  // Show refreshing state
  if (refreshing) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <BaseText>Refreshing visit details...</BaseText>
        </View>
      </View>
    );
  }

  // Don't render if no data is available
  if (!currentVisit) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <BaseText>
            No visit data available. Please go back and try again.
          </BaseText>
        </View>
      </View>
    );
  }

  // Create dynamic property details from visit data
  // Prioritize address from upcoming visits, fallback to coordinates
  const propertyDetails = [
    currentVisit?.visit_details?.property_name || 'Property Name Not Available',
    currentVisitData?.address ||
      currentVisit?.visit_details?.address ||
      (currentVisit?.visit_details?.location?.latitude &&
      currentVisit?.visit_details?.location?.longitude
        ? `${currentVisit.visit_details.location.latitude}, ${currentVisit.visit_details.location.longitude}`
        : 'Address Not Available'),
    currentVisit?.visit_details?.unit_details?.type ||
      'Unit Type Not Available',
  ];

  // Validation schema
  const validationSchema = Yup.object().shape({
    date: Yup.date().required('Date is required'),
    reason: Yup.string().trim().required('Reason is required'),
    visitDetails: Yup.string().trim().required('Visit details are required'),
  });

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <Formik
        initialValues={{
          date: new Date(),
          reason: '',
          visitDetails: '',
        }}
        validationSchema={validationSchema}
        onSubmit={async (values, {setSubmitting, resetForm}) => {
          try {
            console.log('🔍 Reschedule - Form submission started');
            console.log('🔍 Reschedule - Expected response types:');
            console.log(
              '🔍 Reschedule - - rescheduleVisit: "reScheduleVisit/fulfilled" or "user/resScheduleVisit/fulfilled"',
            );
            console.log(
              '🔍 Reschedule - - getVisits: "getVisits/fulfilled" or "user/getVisits/fulfilled"',
            );

            // Add null checks for values
            if (!values || typeof values !== 'object') {
              console.error('🚨 Reschedule - Invalid form values');
              Alert.alert('Error', 'Invalid form data. Please try again.');
              return;
            }

            // Safe date handling with null checks
            if (!values.date || !(values.date instanceof Date)) {
              console.error('🚨 Reschedule - Invalid date value');
              Alert.alert('Error', 'Please select a valid date and time.');
              return;
            }

            console.log('🔍 Reschedule - Raw date value:', values.date);
            console.log(
              '🔍 Reschedule - Date ISO string:',
              values.date.toISOString(),
            );
            console.log(
              '🔍 Reschedule - Date local string:',
              values.date.toString(),
            );

            // Safe property access with null checks
            const visitId =
              currentVisitData?.visit_id ||
              currentVisit?.visit_details?.visit_info?.visit_id;
            let userEmail: string | undefined = undefined;

            if (userInfo && typeof userInfo === 'object' && userInfo.email) {
              userEmail = userInfo.email;
            }

            // Safe string operations - Fixed timezone issue using moment like ScheduleForm
            const visitDate = values.date.toISOString().split('T')[0] || '';
            const visitTime = moment(values.date).format('HH:mm:ss.SSS[Z]'); // Fixed: Use moment to format time without timezone conversion
            const reasonReschedule = (values.reason || '').trim();
            const visitDetail = (values.visitDetails || '').trim();

            const formData = {
              visitId,
              visit_Date: visitDate,
              Visit_Time: visitTime,
              reasonReschedule,
              visit_Detail: visitDetail,
            };

            console.log('🔍 Reschedule - Form data being sent:', formData);
            console.log('🔍 Reschedule - Visit date:', formData.visit_Date);
            console.log('🔍 Reschedule - Visit time:', formData.Visit_Time);
            console.log('🔍 Reschedule - Original date object:', values.date);
            console.log(
              '🔍 Reschedule - Original date ISO string:',
              values.date.toISOString(),
            );
            console.log(
              '🔍 Reschedule - Original date local string:',
              values.date.toString(),
            );
            console.log(
              '🔍 Reschedule - Moment formatted time:',
              moment(values.date).format('HH:mm:ss.SSS[Z]'),
            );

            // Call reschedule API with error handling
            if (!dispatch || typeof dispatch !== 'function') {
              console.error('🚨 Reschedule - Dispatch not available');
              Alert.alert('Error', 'System error. Please try again.');
              return;
            }

            const rescheduleResponse = await dispatch(
              reScheduleVisit(formData),
            );
            console.log(
              '🔍 Reschedule - Reschedule API response:',
              rescheduleResponse,
            );
            console.log(
              '🔍 Reschedule - Response type:',
              rescheduleResponse?.type,
            );
            console.log(
              '🔍 Reschedule - Response payload:',
              rescheduleResponse?.payload,
            );

            // Check if reschedule was successful (handle both possible response types)
            const isRescheduleSuccessful =
              rescheduleResponse &&
              (rescheduleResponse.type === 'reScheduleVisit/fulfilled' ||
                rescheduleResponse.type === 'user/resScheduleVisit/fulfilled' ||
                (rescheduleResponse.payload &&
                  rescheduleResponse.payload.includes('Successfully')));

            // Check for specific error messages in the response
            const isWeekendError =
              rescheduleResponse?.payload &&
              typeof rescheduleResponse.payload === 'string' &&
              rescheduleResponse.payload.includes('Weekends are not allowed');

            const isGeneralError =
              rescheduleResponse?.payload &&
              typeof rescheduleResponse.payload === 'string' &&
              (rescheduleResponse.payload.includes('Error occurred') ||
                rescheduleResponse.payload.includes('Update failed') ||
                rescheduleResponse.payload.includes(
                  'FIELD_CUSTOM_VALIDATION_EXCEPTION',
                ));

            if (isWeekendError) {
              console.error(
                '🚨 Reschedule - Weekend validation error:',
                rescheduleResponse.payload,
              );
              Alert.alert(
                'Weekend Not Allowed',
                'Please select only weekdays (Monday to Friday) for your visit. Weekends are not allowed.',
                [{text: 'OK', style: 'default'}],
              );
              return; // Exit early, don't proceed with success flow
            }

            if (isGeneralError && !isWeekendError) {
              console.error(
                '🚨 Reschedule - General validation error:',
                rescheduleResponse.payload,
              );
              // Extract the specific error message from the payload
              let errorMessage =
                'An error occurred while rescheduling your visit.';
              if (
                rescheduleResponse.payload.includes('Weekends are not allowed')
              ) {
                errorMessage =
                  'Please select only weekdays (Monday to Friday) for your visit. Weekends are not allowed.';
              } else if (
                rescheduleResponse.payload.includes(
                  'FIELD_CUSTOM_VALIDATION_EXCEPTION',
                )
              ) {
                // Try to extract the specific validation message
                const match = rescheduleResponse.payload.match(
                  /first error: [^:]+: (.+)/,
                );
                if (match && match[1]) {
                  errorMessage = match[1].trim();
                }
              }

              Alert.alert('Validation Error', errorMessage, [
                {text: 'OK', style: 'default'},
              ]);
              return; // Exit early, don't proceed with success flow
            }

            if (isRescheduleSuccessful) {
              console.log(
                '🔍 Reschedule - Reschedule successful, calling getVisits API',
              );

              // Immediately call getVisits API to refresh data
              if (visitId && userEmail) {
                try {
                  if (typeof setIsRefreshingData === 'function') {
                    setIsRefreshingData(true); // Show loading state
                  }
                  console.log('🔍 Reschedule - Starting data refresh...');

                  const getVisitsResponse = await dispatch(
                    getVisits({visitId, userEmail}),
                  );
                  console.log(
                    '🔍 Reschedule - getVisits API response:',
                    getVisitsResponse,
                  );
                  console.log(
                    '🔍 Reschedule - getVisits response type:',
                    getVisitsResponse?.type,
                  );
                  console.log(
                    '🔍 Reschedule - getVisits response payload:',
                    getVisitsResponse?.payload,
                  );

                  // Check if getVisits was successful (handle both possible response types)
                  const isGetVisitsSuccessful =
                    getVisitsResponse &&
                    (getVisitsResponse.type === 'getVisits/fulfilled' ||
                      getVisitsResponse.type === 'user/getVisits/fulfilled' ||
                      getVisitsResponse.payload); // If payload exists, consider it successful

                  if (isGetVisitsSuccessful) {
                    console.log(
                      '🔍 Reschedule - getVisits successful, showing success modal',
                    );
                    if (typeof setIsRefreshingData === 'function') {
                      setIsRefreshingData(false); // Hide loading state
                    }
                    // Show success modal only after both APIs succeed
                    setTimeout(() => {
                      try {
                        if (typeof setShowSuccessMessage === 'function') {
                          setShowSuccessMessage(true);
                        }
                      } catch (modalError) {
                        console.error(
                          '🚨 Reschedule - Modal display error:',
                          modalError,
                        );
                      }
                    }, 100);
                  } else {
                    console.error(
                      '🚨 Reschedule - getVisits failed or unrecognized response:',
                      getVisitsResponse,
                    );
                    console.error(
                      '🚨 Reschedule - getVisits response type:',
                      getVisitsResponse?.type,
                    );
                    console.error(
                      '🚨 Reschedule - getVisits response payload:',
                      getVisitsResponse?.payload,
                    );
                    if (typeof setIsRefreshingData === 'function') {
                      setIsRefreshingData(false); // Hide loading state
                    }
                    Alert.alert(
                      'Warning',
                      'Visit rescheduled but failed to refresh data. Please check the visits screen manually.',
                    );
                  }
                } catch (getVisitsError) {
                  console.error(
                    '🚨 Reschedule - getVisits error:',
                    getVisitsError,
                  );
                  if (typeof setIsRefreshingData === 'function') {
                    setIsRefreshingData(false); // Hide loading state
                  }
                  Alert.alert(
                    'Warning',
                    'Visit rescheduled but failed to refresh data. Please check the visits screen manually.',
                  );
                }
              } else {
                console.log(
                  '🔍 Reschedule - Missing visitId or userEmail, showing success modal',
                );
                // Show success modal even if we can't refresh data
                setTimeout(() => {
                  try {
                    if (typeof setShowSuccessMessage === 'function') {
                      setShowSuccessMessage(true);
                    }
                  } catch (modalError) {
                    console.error(
                      '🚨 Reschedule - Modal display error:',
                      modalError,
                    );
                  }
                }, 100);
              }

              // Safe form reset
              if (typeof resetForm === 'function') {
                resetForm();
              }
            } else {
              console.error(
                '🚨 Reschedule - Reschedule failed or unrecognized response:',
                rescheduleResponse,
              );
              console.error(
                '🚨 Reschedule - Response type:',
                rescheduleResponse?.type,
              );
              console.error(
                '🚨 Reschedule - Response payload:',
                rescheduleResponse?.payload,
              );
              Alert.alert(
                'Error',
                'Failed to reschedule visit. Please try again.',
              );
            }
          } catch (error) {
            console.error('🚨 Reschedule - Form submission error:', error);
            Alert.alert(
              'Error',
              'An error occurred while rescheduling. Please try again.',
            );
          } finally {
            // Safe setSubmitting call
            if (typeof setSubmitting === 'function') {
              setSubmitting(false);
            }
          }
        }}
        validateOnBlur
        validateOnChange
        enableReinitialize={false}
        // Add Formik generics for better type safety
        // @ts-ignore
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue,
          isSubmitting,
        }) => (
          <View style={styles.container}>
            <BackButton onPress={() => navigation.goBack()} />

            <ScrollView
              style={{flex: 1}}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={refreshVisitData}
                  colors={[colors.text]}
                  tintColor={colors.text}
                />
              }>
              <BaseTextBold style={styles.heading}>
                Reschedule Visit
              </BaseTextBold>
              <BaseText style={styles.paragraph}>
                Please select a new appointment time that works better for you.
              </BaseText>

              <BaseTextBold style={styles.subHeading}>
                Property Details
              </BaseTextBold>
              {/* ✅ White Card with Gradient Texts */}
              <View style={styles.whiteCard}>
                <View style={styles.row}>
                  <View style={styles.buildingIcon}>
                    <Imagepath.BUILDING_01_SVG width={100} height={100} />
                  </View>
                  <View style={styles.detailBaseTextContainer}>
                    <BaseTextBold style={styles.detailBaseTextBold}>
                      {propertyDetails[0]}
                    </BaseTextBold>

                    <View style={styles.iconRow}>
                      {colors?.currentTheme == 'light' ? (
                        <Imagepath.LOCATION_01_svg style={styles.inlineIcon} />
                      ) : (
                        <Imagepath.LOCATION_WHITE_SVG
                          style={styles.inlineIcon}
                        />
                      )}
                      <GradientText text={propertyDetails[1]} />
                    </View>

                    <View style={styles.iconRow}>
                      {colors?.currentTheme == 'light' ? (
                        <Imagepath.HOME_SVG style={styles.inlineIcon} />
                      ) : (
                        <Imagepath.HOME_ICON_SVG style={styles.inlineIcon} />
                      )}
                      <GradientText text={propertyDetails[2]} />
                    </View>
                  </View>
                </View>
              </View>

              <BaseText style={styles.subHeading}>Date Of Visit</BaseText>
              <TouchableOpacity
                onPress={() => {
                  console.log('🔍 Reschedule - Opening date picker');
                  console.log(
                    '🔍 Reschedule - Formik date value:',
                    values.date,
                  );
                  console.log('🔍 Reschedule - Local date state:', date);
                  setDate(values.date);
                  setShowDatePicker(true);
                }}
                style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Select Date Of Visit"
                  value={values.date.toDateString()}
                  editable={false}
                />
                <View style={styles.iconWrapper}>
                  {colors?.currentTheme == 'light' ? (
                    <Imagepath.CALENDAR_SVg width={30} height={30} />
                  ) : (
                    <Imagepath.CALENDAR_WHITE_SVG width={25} height={25} />
                  )}
                </View>
              </TouchableOpacity>
              {touched.date && typeof errors.date === 'string' && (
                <BaseText style={{color: 'red', marginBottom: 4}}>
                  {errors.date}
                </BaseText>
              )}

              <BaseText style={styles.subHeading}>Time Of Visit</BaseText>
              <TouchableOpacity
                onPress={() => {
                  console.log('🔍 Reschedule - Opening time picker');
                  console.log(
                    '🔍 Reschedule - Current date value:',
                    values.date,
                  );
                  console.log(
                    '🔍 Reschedule - Current date string:',
                    values.date.toISOString(),
                  );
                  console.log('🔍 Reschedule - Local date state:', date);
                  console.log(
                    '🔍 Reschedule - Local date string:',
                    date.toDateString(),
                  );
                  setDate(values.date);
                  setShowTimePicker(true);
                }}
                style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Select Time Of Visit"
                  value={formatTimeWithCapitalAMPM(values.date)}
                  editable={false}
                />
                <View style={styles.iconWrapper}>
                  {colors?.currentTheme == 'light' ? (
                    <Imagepath.CLOCK_SVG width={25} height={25} />
                  ) : (
                    <Imagepath.CLOCK_WHITE_SVG width={25} height={25} />
                  )}
                </View>
              </TouchableOpacity>

              <BaseText style={styles.subHeading}>
                Reason for Reschedule
              </BaseText>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Reason for reschedule"
                  value={values.reason}
                  onChangeText={handleChange('reason')}
                  onBlur={handleBlur('reason')}
                />
                {/* <View style={styles.iconWrapper}>
                  <Imagepath.DOWN_ARROW_SVG />
                </View> */}
              </View>
              {touched.reason && errors.reason && (
                <BaseText style={{color: 'red', marginBottom: 4}}>
                  {errors.reason}
                </BaseText>
              )}

              <BaseText style={styles.subHeading}>Visit Details</BaseText>
              <TextInput
                style={styles.input}
                placeholder="Write the purpose of your visit"
                value={values.visitDetails}
                onChangeText={handleChange('visitDetails')}
                onBlur={handleBlur('visitDetails')}
              />
              {touched.visitDetails && errors.visitDetails && (
                <BaseText style={{color: 'red', marginBottom: 4}}>
                  {errors.visitDetails}
                </BaseText>
              )}
              <View style={styles.fixedButtonContainer}>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={handleSubmit as any}
                  disabled={isSubmitting || isRefreshingData}>
                  <BaseTextBold style={styles.confirmButtonBaseText}>
                    {isSubmitting
                      ? 'Submitting...'
                      : isRefreshingData
                      ? 'Refreshing Data...'
                      : 'Confirm Reschedule'}
                  </BaseTextBold>
                </TouchableOpacity>

                {/* Data refresh loading indicator */}
                {isRefreshingData && (
                  <View style={styles.refreshIndicatorContainer}>
                    <BaseText style={styles.refreshIndicatorText}>
                      🔄 Refreshing visit data...
                    </BaseText>
                  </View>
                )}
              </View>
              <View style={{height: 140}} />
            </ScrollView>

            <GlassmorphismEffect
              showModal={showSuccessMessage}
              onPressBackDrop={handleModalClose}>
              <FastImage
                source={Imagepath.EVENT_CALENDAR_GIF}
                style={{
                  width: 80,
                  height: 80,
                  alignSelf: 'center',
                  marginBottom: 20,
                }}
              />
              <BaseTextBold style={styles.modalTitle}>
                Your upcoming visit {'\n'}has been rescheduled!
              </BaseTextBold>
              <BaseText style={styles.modalBaseText}>
                Your site visit has been rescheduled. We look forward to showing
                you the property on the new date.
              </BaseText>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  try {
                    console.log('🔍 Reschedule - Continue button pressed');

                    // Close modal first with null checks
                    if (typeof setShowSuccessMessage === 'function') {
                      setShowSuccessMessage(false);
                    }

                    // Add small delay to ensure modal is fully closed
                    setTimeout(() => {
                      try {
                        console.log(
                          '🔍 Reschedule - Navigating to Visits screen',
                        );

                        // Check if navigation is available
                        if (
                          !navigation ||
                          typeof navigation.getState !== 'function'
                        ) {
                          console.error(
                            '🚨 Reschedule - Navigation not available',
                          );
                          return;
                        }

                        console.log(
                          '🔍 Reschedule - Current navigation state:',
                          navigation.getState(),
                        );

                        // Try multiple navigation approaches
                        try {
                          // First attempt: Reset navigation stack and go to VisitScreen
                          console.log(
                            '🔍 Reschedule - Attempting navigation to VisitScreen with reset',
                          );
                          if (typeof navigation.reset === 'function') {
                            navigation.reset({
                              index: 0,
                              routes: [
                                {
                                  name: 'DrawerNavigator',
                                  params: {screen: 'Visits'},
                                },
                              ],
                            });

                            console.log(
                              '🔍 Reschedule - Navigation attempt 1 successful',
                            );
                          } else {
                            throw new Error('navigation.reset not available');
                          }
                        } catch (error) {
                          console.error(
                            '🚨 Reschedule - Navigation attempt 1 failed:',
                            error,
                          );

                          try {
                            // Second attempt: Navigate to DrawerNavigator with Visits screen
                            console.log(
                              '🔍 Reschedule - Attempting navigation to DrawerNavigator with Visits screen',
                            );
                            if (typeof navigation.navigate === 'function') {
                              navigation.navigate('DrawerNavigator', {
                                screen: 'Visits',
                              });
                              console.log(
                                '🔍 Reschedule - Navigation attempt 2 successful',
                              );
                            } else {
                              throw new Error(
                                'navigation.navigate not available',
                              );
                            }
                          } catch (error2) {
                            console.error(
                              '🚨 Reschedule - Navigation attempt 2 failed:',
                              error2,
                            );

                            try {
                              // Third attempt: Navigate directly to VisitScreen
                              console.log(
                                '🔍 Reschedule - Attempting navigation to VisitScreen',
                              );
                              if (typeof navigation.navigate === 'function') {
                                navigation.navigate('VisitScreen');
                                console.log(
                                  '🔍 Reschedule - Navigation attempt 3 successful',
                                );
                              } else {
                                throw new Error(
                                  'navigation.navigate not available',
                                );
                              }
                            } catch (error3) {
                              console.error(
                                '🚨 Reschedule - Navigation attempt 3 failed:',
                                error3,
                              );

                              // Final fallback: Go back
                              console.log(
                                '🔍 Reschedule - Using fallback navigation (goBack)',
                              );
                              if (typeof navigation.goBack === 'function') {
                                navigation.goBack();
                              }
                            }
                          }
                        }
                      } catch (timeoutError) {
                        console.error(
                          '🚨 Reschedule - Timeout navigation error:',
                          timeoutError,
                        );
                      }
                    }, 150); // Small delay to ensure modal is closed
                  } catch (buttonError) {
                    console.error(
                      '🚨 Reschedule - Continue button error:',
                      buttonError,
                    );
                  }
                }}>
                <BaseTextBold style={styles.continueButtonBaseText}>
                  Continue
                </BaseTextBold>
              </TouchableOpacity>
            </GlassmorphismEffect>

            <DatePicker
              modal
              minimumDate={new Date()}
              open={showDatePicker}
              date={values.date} // Use Formik values.date for consistency
              mode="date"
              onConfirm={selectedDate => {
                console.log('🔍 Reschedule - Date Picker Debug Info:');
                console.log('🔍 Reschedule - Date selected:', selectedDate);
                console.log(
                  '🔍 Reschedule - Date ISO string:',
                  selectedDate.toISOString(),
                );
                console.log(
                  '🔍 Reschedule - Date string:',
                  selectedDate.toDateString(),
                );
                console.log(
                  '🔍 Reschedule - Current date:',
                  new Date().toDateString(),
                );
                console.log(
                  '🔍 Reschedule - Previous Formik date:',
                  values.date,
                );

                setShowDatePicker(false);
                setDate(selectedDate);
                setFieldValue('date', selectedDate); // Update Formik values

                console.log(
                  '🔍 Reschedule - Updated local date:',
                  selectedDate,
                );
                console.log(
                  '🔍 Reschedule - Updated Formik date:',
                  values.date,
                );
              }}
              onCancel={() => setShowDatePicker(false)}
            />

            {/* Time Picker Modal */}
            <DatePicker
              modal
              open={showTimePicker}
              date={values.date} // Use Formik values.date instead of local date state
              mode="time"
              onConfirm={selectedTime => {
                const now = new Date();
                // Use Formik values.date as the base date to ensure consistency
                const selectedDateTime = new Date(values.date);
                selectedDateTime.setHours(selectedTime.getHours());
                selectedDateTime.setMinutes(selectedTime.getMinutes());
                selectedDateTime.setSeconds(0); // Reset seconds to avoid precision issues
                selectedDateTime.setMilliseconds(0); // Reset milliseconds

                // Check if the selected date is today
                const today = new Date();
                const isToday =
                  selectedDateTime.toDateString() === today.toDateString();
                const isFutureDate = selectedDateTime > today;

                console.log('🔍 Reschedule - Time Picker Debug Info:');
                console.log('🔍 Reschedule - Formik date value:', values.date);
                console.log('🔍 Reschedule - Local date state:', date);
                console.log(
                  '🔍 Reschedule - Selected time object:',
                  selectedTime,
                );
                console.log(
                  '🔍 Reschedule - Selected time hours:',
                  selectedTime.getHours(),
                );
                console.log(
                  '🔍 Reschedule - Selected time minutes:',
                  selectedTime.getMinutes(),
                );
                console.log(
                  '🔍 Reschedule - Combined DateTime:',
                  selectedDateTime,
                );
                console.log(
                  '🔍 Reschedule - Combined DateTime local string:',
                  selectedDateTime.toString(),
                );
                console.log(
                  '🔍 Reschedule - Combined DateTime ISO string:',
                  selectedDateTime.toISOString(),
                );
                console.log('🔍 Reschedule - Current DateTime:', now);
                console.log('🔍 Reschedule - Is Today:', isToday);
                console.log('🔍 Reschedule - Is Future Date:', isFutureDate);
                console.log(
                  '🔍 Reschedule - Selected Date:',
                  selectedDateTime.toDateString(),
                );
                console.log(
                  '🔍 Reschedule - Today Date:',
                  today.toDateString(),
                );

                if (isToday && selectedDateTime < now) {
                  // If it's today, ensure the time is in the future
                  Alert.alert(
                    'Invalid Time',
                    'Please select a future time for today.',
                  );
                  setShowTimePicker(false);
                  return;
                }

                // If it's a future date, any time is valid
                setShowTimePicker(false);
                setDate(selectedDateTime);
                setFieldValue('date', selectedDateTime); // Update Formik values

                console.log(
                  '🔍 Reschedule - Final updated date:',
                  selectedDateTime,
                );
                console.log('🔍 Reschedule - Final Formik date:', values.date);
              }}
              onCancel={() => {
                console.log('🔍 Reschedule - Time picker cancelled');
                setShowTimePicker(false);
              }}
            />
          </View>
        )}
      </Formik>
    </KeyboardAvoidingView>
  );
};

export default Reschedule;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
      paddingHorizontal: 16,
    },
    scrollContent: {
      paddingVertical: 16,
    },
    heading: {
      fontSize: RFValue(18),
      marginBottom: Platform.OS === 'ios' ? 15 : 8,
      marginTop: wp('8'),
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    paragraph: {
      fontSize: RFValue(12),
      color: colors.text2,
      marginBottom: 10,
      marginTop: -10,
    },
    subHeading: {
      fontSize: RFValue(14),
      marginTop: 16,
      marginBottom: 8,
      color: colors.text2,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    whiteCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderColor: colors.card,
      borderWidth: 1,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    buildingIcon: {
      marginRight: 12,
      marginTop: 4,
    },
    detailBaseTextContainer: {
      flex: 1,
    },
    detailBaseTextBold: {
      fontSize: RFValue(12),
      marginBottom: Platform.OS === 'ios' ? 15 : 6,
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    inputContainer: {
      position: 'relative',
      marginBottom: 12,
    },
    input: {
      borderRadius: 10,
      padding: 12,
      backgroundColor: colors.Light_Grey,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Dark_Grey,
      fontSize: RFValue(12),
      paddingVertical: 15,
      paddingRight: 40,
      color: colors.text2,
    },
    iconWrapper: {
      position: 'absolute',
      right: 12,
      top: 12,
      zIndex: 1,
    },
    fixedButtonContainer: {
      position: 'absolute',
      bottom: 1,
      left: 0,
      right: 0,
      backgroundColor: colors.Light_Grey,
      padding: 16,
      // borderTopWidth: 0,
      borderColor: GlobalStyles.colors.Light_Grey,
      elevation: 10,
      alignItems: 'center',
    },
    confirmButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: Platform.OS === 'ios' ? 15 : 10,
      borderRadius: 50,
      alignItems: 'center',
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
      paddingHorizontal: 100,
      width: '100%',
      justifyContent: 'center',
    },
    confirmButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
      width: '100%',
    },
    modalTitle: {
      fontSize: RFValue(18),
      marginBottom: 12,
      textAlign: 'center',
      color: GlobalStyles.colors.White,
    },
    modalBaseText: {
      fontSize: RFValue(10),
      color: '#fff',
      textAlign: 'center',
      marginBottom: 20,
      paddingHorizontal: RFValue(15),
    },
    continueButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 10,
      paddingHorizontal: 80,
      borderRadius: 30,
    },
    continueButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(12),
    },
    iconRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    inlineIcon: {
      width: 16,
      height: 16,
      marginRight: 8,
      marginTop: 2,
    },

    // Data refresh indicator styles
    refreshIndicatorContainer: {
      marginTop: 10,
      alignItems: 'center',
      paddingVertical: 8,
    },
    refreshIndicatorText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Grey,
      textAlign: 'center',
    },
    // Error boundary styles
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      backgroundColor: GlobalStyles.colors.Light_Grey,
    },
    errorTitle: {
      fontSize: RFValue(18),
      fontWeight: 'bold',
      color: GlobalStyles.colors.Dark_Blue,
      marginBottom: 10,
      textAlign: 'center',
    },
    errorMessage: {
      fontSize: RFValue(14),
      color: GlobalStyles.colors.Grey,
      marginBottom: 20,
      textAlign: 'center',
    },
    retryButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: 12,
      paddingHorizontal: 30,
      borderRadius: 25,
    },
    retryButtonText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: 'bold',
    },
  });
