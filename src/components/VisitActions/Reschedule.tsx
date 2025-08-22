import React, { useState, useContext } from "react";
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
} from "react-native";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";
import BackButton from "../../ReusableComponents/BackButton";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useNavigation } from "@react-navigation/native";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";
import LinearGradient from "react-native-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import DatePicker from "react-native-date-picker";
import { useAppDispatch } from "../../screens/SplashScreen";
import { reScheduleVisit, getVisits } from "../../redux/Slices/authSlice/thunk";
import { useSelector } from "react-redux";
import { RootState } from '../../redux/store';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { RFValue } from "react-native-responsive-fontsize";
import { RFC_2822 } from "moment";
import { ThemeContext } from '../../theme/ThemeProvider';
import { wp } from "../../Utils/Responsive";

const GradientText = ({ text }: { text: string }) => {
  const { colors } = useContext(ThemeContext);

  if (colors.currentTheme === 'dark') {
    return (
      <BaseText style={{ fontSize: RFValue(11), fontWeight: "bold", color: colors.text }}>
        {text}
      </BaseText>
    );
  }
  return (
    <MaskedView
      maskElement={
        <BaseText style={{ fontSize: RFValue(11), fontWeight: "bold" }}>{text}</BaseText>
      }
    >
      <LinearGradient
        colors={GlobalStyles.colors.GradientColor2}
        start={{ x: 1, y: 2 }}
        end={{ x: 1, y: 0 }}
      >
        <BaseText style={{ fontSize: RFValue(12), fontWeight: "400", opacity: 0 }}>
          {text}
        </BaseText>
      </LinearGradient>
    </MaskedView>
  )
}

const Reschedule: React.FC = () => {
  const [showSuccessMessage, setShowSuccessMessage] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const dispatch = useAppDispatch();
  const { visits, userInfo } = useSelector((state: RootState) => state.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  // Get current visit details from Redux store
  const currentVisit = visits?.current_visit;
  
  // Get the actual visit data from upcoming visits array
  // Based on Redux store structure: state.user.visits.visits.visits.upcoming (three levels deep!)
  const upcomingVisits = visits?.visits?.visits?.upcoming || [];
  const currentVisitData = upcomingVisits.find((visit: any) => 
    visit.visit_id === currentVisit?.visit_details?.visit_info?.visit_id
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
          await dispatch(getVisits({ visitId: '', userEmail }));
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
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <BaseText>Loading visit details...</BaseText>
        </View>
      </View>
    );
  }
  
  if (!currentVisit && upcomingVisits && upcomingVisits.length === 0) {
    return (
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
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
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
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
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <BaseText>No visit data available. Please go back and try again.</BaseText>
        </View>
      </View>
    );
  }
  
  // Create dynamic property details from visit data
  // Prioritize address from upcoming visits, fallback to coordinates
  const propertyDetails = [
    currentVisit?.visit_details?.property_name || 'Property Name Not Available',
    currentVisitData?.address || currentVisit?.visit_details?.address || 
    (currentVisit?.visit_details?.location?.latitude && currentVisit?.visit_details?.location?.longitude 
      ? `${currentVisit.visit_details.location.latitude}, ${currentVisit.visit_details.location.longitude}`
      : 'Address Not Available'),
    currentVisit?.visit_details?.unit_details?.type || 'Unit Type Not Available',
  ];
  
  // Validation schema
  const validationSchema = Yup.object().shape({
    date: Yup.date().required('Date is required'),
    reason: Yup.string().trim().required('Reason is required'),
    visitDetails: Yup.string().trim().required('Visit details are required'),
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <Formik
        initialValues={{
          date: new Date(),
          reason: '',
          visitDetails: '',
        }}
        validationSchema={validationSchema}
        onSubmit={async (values, { setSubmitting, resetForm }) => {
          try {
            const visitId = currentVisitData?.visit_id || currentVisit?.visit_details?.visit_info?.visit_id;
            let userEmail: string | undefined = undefined;
            if (userInfo && typeof userInfo === 'object') {
              userEmail = userInfo.email;
            }
            const visitDate = values.date.toISOString().split('T')[0];
            const visitTime = values.date.toISOString().split('T')[1];
            const formData = {
              visitId,
              visit_Date: visitDate,
              Visit_Time: visitTime,
              reasonReschedule: values.reason.trim(),
              visit_Detail: values.visitDetails.trim(),
            };
            await dispatch(reScheduleVisit(formData));
            if (visitId && userEmail) {
              await dispatch(getVisits({ visitId, userEmail }));
            }
            setShowSuccessMessage(true);
            resetForm();
          } finally {
            setSubmitting(false);
          }
        }}
        validateOnBlur
        validateOnChange
        enableReinitialize={false}
      // Add Formik generics for better type safety
      // @ts-ignore
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue, isSubmitting }) => (
          <View style={styles.container}>
            <BackButton onPress={() => navigation.goBack()} />

            <ScrollView
              style={{ flex: 1 }}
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
              }
            >
              <BaseTextBold style={styles.heading}>Reschedule Visit</BaseTextBold>
              <BaseText style={styles.paragraph}>
                Please select a new appointment time that works better for you.
              </BaseText>

              <BaseTextBold style={styles.subHeading}>Property Details</BaseTextBold>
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
                      {colors?.currentTheme == 'light' ? <Imagepath.LOCATION_01_svg style={styles.inlineIcon} /> : <Imagepath.LOCATION_WHITE_SVG style={styles.inlineIcon} />}
                      <GradientText text={propertyDetails[1]} />
                    </View>

                    <View style={styles.iconRow}>
                      {colors?.currentTheme == 'light' ? <Imagepath.HOME_SVG style={styles.inlineIcon} /> : <Imagepath.HOME_ICON_SVG style={styles.inlineIcon} />}
                      <GradientText text={propertyDetails[2]} />
                    </View>
                  </View>
                </View>
              </View>

              <BaseText style={styles.subHeading}>Date Of Visit</BaseText>
              <TouchableOpacity
                onPress={() => {
                  setDate(values.date);
                  setShowDatePicker(true);
                }}
                style={styles.inputContainer}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Select Date Of Visit"
                  value={date.toDateString()}
                  editable={false}
                />
                <View style={styles.iconWrapper}>
                  {colors?.currentTheme == 'light' ? <Imagepath.CALENDAR_SVg width={30} height={30} /> : <Imagepath.CALENDAR_WHITE_SVG width={25} height={25} />}
                </View>
              </TouchableOpacity>
              {touched.date && typeof errors.date === 'string' && (
                <BaseText style={{ color: 'red', marginBottom: 4 }}>{errors.date}</BaseText>
              )}

              <BaseText style={styles.subHeading}>Time Of Visit</BaseText>
              <TouchableOpacity
                onPress={() => {
                  setDate(values.date);
                  setShowTimePicker(true);
                }}
                style={styles.inputContainer}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Select Time Of Visit"
                  value={date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  editable={false}
                />
                <View style={styles.iconWrapper}>
                  {colors?.currentTheme == 'light' ? <Imagepath.CLOCK_SVG width={25} height={25} /> : <Imagepath.CLOCK_WHITE_SVG width={25} height={25} />}
                </View>
              </TouchableOpacity>

              <BaseText style={styles.subHeading}>Reason for Reschedule</BaseText>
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
                <BaseText style={{ color: 'red', marginBottom: 4 }}>{errors.reason}</BaseText>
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
                <BaseText style={{ color: 'red', marginBottom: 4 }}>{errors.visitDetails}</BaseText>
              )}
            <View style={styles.fixedButtonContainer}>
              <TouchableOpacity style={styles.confirmButton} onPress={handleSubmit as any} disabled={isSubmitting}>
                <BaseTextBold style={styles.confirmButtonBaseText}>
                  {isSubmitting ? 'Submitting...' : 'Confirm Reschedule'}
                </BaseTextBold>
              </TouchableOpacity>
            </View>
              <View style={{ height: 140 }} />
            </ScrollView>

         

            <GlassmorphismEffect
              showModal={showSuccessMessage}
              onPressBackDrop={() => {
                setShowSuccessMessage(false);
                navigation.goBack();
              }}
            >
              <FastImage
                source={Imagepath.EVENT_CALENDAR_GIF}
                style={{
                  width: 80,
                  height: 80,
                  alignSelf: "center",
                  marginBottom: 20,
                }}
              />
              <BaseTextBold style={styles.modalTitle}>
                Your upcoming visit {"\n"}has been rescheduled!
              </BaseTextBold>
              <BaseText style={styles.modalBaseText}>
                Your site visit to {propertyDetails[0]} has been rescheduled to {date?.toLocaleDateString()}. We look forward to showing you the property on the new date.
              </BaseText>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  setShowSuccessMessage(false);
                  // Navigate back to the previous screen instead of going to drawer
                  // navigation.goBack();
                  navigation.navigate('DrawerNavigator', { screen: 'Visits' });
                }}
              >
                <BaseTextBold style={styles.continueButtonBaseText}>Continue</BaseTextBold>
              </TouchableOpacity>
            </GlassmorphismEffect>

            <DatePicker
              modal
              minimumDate={new Date()}
              open={showDatePicker}
              date={date}
              mode="date"
              onConfirm={selectedDate => {
                setShowDatePicker(false);
                setDate(selectedDate);
              }}
              onCancel={() => setShowDatePicker(false)}
            />

            {/* Time Picker Modal */}
            <DatePicker
              modal
              open={showTimePicker}
              date={date}
              mode="time"
              onConfirm={selectedTime => {
                const now = new Date();
                const selectedDateTime = new Date(date);
                selectedDateTime.setHours(selectedTime.getHours());
                selectedDateTime.setMinutes(selectedTime.getMinutes());

                if (selectedDateTime < now) {
                  Alert.alert('Please select a valid future time.');
                  setShowTimePicker(false);
                  return;
                }

                setShowTimePicker(false);
                setDate(selectedDateTime);
              }}
              onCancel={() => setShowTimePicker(false)}
            />
          </View>
        )}
      </Formik>
    </KeyboardAvoidingView>
  );
};

export default Reschedule;

const style = (colors: any) => StyleSheet.create({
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
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  paragraph: {
    fontSize: RFValue(12),
    color: colors.text2,
    marginBottom: 10,
    marginTop:-10
  },
  subHeading: {
    fontSize: RFValue(14),
    marginTop: 16,
    marginBottom: 8,
    color: colors.text2,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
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
    flexDirection: "row",
    alignItems: "flex-start",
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
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  inputContainer: {
    position: "relative",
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
    color: colors.text2
  },
  iconWrapper: {
    position: "absolute",
    right: 12,
    top: 12,
    zIndex: 1,
  },
  fixedButtonContainer: {
    position: "absolute",
    bottom: 1,
    left: 0,
    right: 0,
    backgroundColor: colors.Light_Grey,
    padding: 16,
    borderTopWidth: 0.5,
    borderColor: GlobalStyles.colors.Dark_Grey,
    elevation: 10,
    alignItems: "center",
  },
  confirmButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: Platform.OS === 'ios' ? 15 : 10,
    borderRadius: 50,
    alignItems: "center",
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
    paddingHorizontal: 90,
  },
  confirmButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  modalTitle: {
    fontSize: RFValue(18),
    marginBottom: 12,
    textAlign: "center",
    color: GlobalStyles.colors.White,
  },
  modalBaseText: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Grey,
    marginBottom: 20,
    paddingHorizontal: 8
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
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  inlineIcon: {
    width: 16,
    height: 16,
    marginRight: 8,
    marginTop: 2,
  },
});
