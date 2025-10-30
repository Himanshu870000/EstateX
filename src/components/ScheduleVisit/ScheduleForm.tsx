import React, {useEffect, useContext, useState} from 'react';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  AppState,
  Keyboard,
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import BaseText from '../Common/BaseText';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import BackButton from '../../ReusableComponents/BackButton';
import BaseTextBold from '../Common/BaseTextBold';
import FilterDropdown from '../../ReusableComponents/FilterDropdown';
import DatePicker from 'react-native-date-picker';
import {useAppDispatch} from '../../screens/SplashScreen';
import {
  getProjects,
  getVisits,
  scheduleVisit,
} from '../../redux/Slices/authSlice/thunk';
import {setActiveVisitTab} from '../../redux/Slices/authSlice/authSlice';
import {useSelector} from 'react-redux';
import moment from 'moment';
import DropdownModal from '../../ReusableComponents/DropdownModal';
import {RFValue} from 'react-native-responsive-fontsize';
import CustomLoader from '../Common/CustomLoader';
import Dropdown from '../../ReusableComponents/DropDown';
import {ThemeContext} from '../../theme/ThemeProvider';
import {wp, hp} from '../../Utils/Responsive';

type ProjectOption = {label: string; value: string};

const ScheduleForm: React.FC = () => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [projects, setProjects] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState(new Date());

  // Custom time formatting function to show AM/PM in capital letters
  const formatTimeWithCapitalAMPM = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const dispatch = useAppDispatch();
  const {userInfo, visits} = useSelector((state: any) => state?.user);
  const currentUser = useSelector((state: any) => state.user?.userInfo);
  useEffect(() => {
    if (Array.isArray(visits?.projectName)) {
      const data = visits.projectName.map((item: string) => ({
        label: item,
        value: item,
      }));
      setProjects(data);
      // console.log(visits?.projectName);
    }
  }, [visits]);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const validationSchema = Yup.object().shape({
    selectedProject: Yup.string()
      .notOneOf(['Select -'], 'Project is required')
      .required('Project is required'),

    selectedVisitType: Yup.string()
      .notOneOf(['Select -'], 'Visit type is required')
      .required('Visit type is required'),

    visitDetails: Yup.string().required('Visit details are required'),

    date: Yup.date()
      .required('Visit date & time is required')
      .test(
        'valid-time',
        'Please select a time between 9:30 AM and 5:00 PM.',
        function (value) {
          if (!value) return false;

          const selectedHour = value.getHours() + value.getMinutes() / 60;
          const startHour = 9.5; // 9:30 AM
          const endHour = 17; // 5:00 PM

          return selectedHour >= startHour && selectedHour <= endHour;
        },
      ),
  });

  console.log(
    'Formatted Visit_date is coming like this',
    moment(date).format('YYYY-MM-DD'),
  );

  console.log(
    'Formatted visit_time --->',
    moment(date).format('HH:mm:ss.SSS[Z]'),
  );

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <View style={styles.container}>
        <CustomLoader
          visible={useSelector((state: any) => state.user.loading)}
        />
        <BackButton onPress={() => navigation.goBack()} />
        <ScrollView
          style={{flex: 1}}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <Formik
            initialValues={{
              selectedProject:
                visits?.projectName.length == 1
                  ? visits?.projectName[0]
                  : 'Select -',
              selectedVisitType: 'Select -',
              visitDetails: '',
              date: date,
            }}
            validationSchema={validationSchema}
            onSubmit={(values, {setSubmitting}) => {
              Keyboard.dismiss();
              // console.log('🔍 ScheduleForm - Form submission started');
              // console.log('🔍 ScheduleForm - Raw date value:', date);
              // console.log(
              //   '🔍 ScheduleForm - Date ISO string:',
              //   date.toISOString(),
              //   );
              // console.log(
              //   '🔍 ScheduleForm - Date local string:',
              //   date.toString(),
              //   );

              const formData = {
                property_id: values.selectedProject || '',
                visit_type: values.selectedVisitType,
                visit_date: moment(date).format('YYYY-MM-DD'),
                visit_time: moment(date).format('HH:mm:ss.SSS[Z]'), // Fixed: Use the actual date object, not parse as time
                visit_details: values.visitDetails.trim(),
                visitor_Email: userInfo?.customerData?.matchedUser?.Email,
              };

              dispatch(scheduleVisit(formData))
                .then(response => {
                  console.log('📤 Schedule Visit API Response:', response);

                  const param = {
                    visitId: '',
                    userEmail: currentUser?.customerData?.matchedUser?.Email,
                  };

                  if (
                    response?.payload ===
                    'You have already scheduled a visit for this project today.'
                  ) {
                    Alert.alert(
                      'Visit cannot be scheduled',
                      'You have already scheduled a visit for this project with same date.',
                    );
                    setSubmitting(false);
                    return; // 🛑 Stop here — don't call getVisits or show success
                  }

                  // ✅ Continue only if the visit was successfully scheduled
                  console.log('📩 Fetching updated visits with params:', param);

                  dispatch(getVisits(param));
                  setSubmitting(false);
                  console.log('✅ Form Data Submitted:', formData);
                  setShowSuccess(true);
                })
                .catch(error => {
                  console.error('❌ Schedule Visit API Error:', error);
                  setSubmitting(false);
                });
            }}>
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
              <View style={styles.formContainer}>
                <BaseTextBold style={styles.heading}>
                  Schedule a Visit
                </BaseTextBold>
                <BaseText style={styles.subHeading}>
                  Please select an appointment time that works better for you.
                </BaseText>

                <BaseText style={styles.label}>Select Property</BaseText>
                <Dropdown
                  options={[...visits.projectName]}
                  selected={values.selectedProject}
                  onSelect={val => setFieldValue('selectedProject', val)}
                  TextStyle={{
                    fontSize: 16,
                    fontWeight: '400',
                    color: colors.text1,
                  }}
                  style={{
                    backgroundColor: colors.Light_Grey,
                    borderColor: GlobalStyles.colors.Silver_Gray,
                    borderWidth: 1,
                  }}
                />
                {touched.selectedProject && errors.selectedProject && (
                  <BaseText style={{color: GlobalStyles.colors.Primary_Red}}>
                    {typeof errors.selectedProject === 'string'
                      ? errors.selectedProject
                      : 'Project is required'}
                  </BaseText>
                )}

                <BaseText style={styles.label}>Date of Visit</BaseText>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(true)}
                  style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Select Date Of Visit"
                    value={date.toDateString()}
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

                <BaseText style={styles.label}>Time of Visit</BaseText>
                <TouchableOpacity
                  onPress={() => {
                    // console.log('🔍 ScheduleForm - Opening time picker');
                    // console.log('🔍 ScheduleForm - Current date value:', date);
                    // console.log(
                    //   '🔍 ScheduleForm - Current date string:',
                    //   date.toISOString(),
                    // );
                    setShowTimePicker(true);
                  }}
                  style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Select Time Of Visit"
                    value={formatTimeWithCapitalAMPM(date)}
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
                {touched.date && errors.date && (
                  <BaseText style={styles.errorText}>{errors.date}</BaseText>
                )}

                <BaseText style={styles.label}>Visit Type</BaseText>
                <Dropdown
                  style={styles.dropdown}
                  options={['Site Office', 'Corporate Office']}
                  selected={values.selectedVisitType}
                  onSelect={val => setFieldValue('selectedVisitType', val)}
                />
                {touched.selectedVisitType && errors.selectedVisitType && (
                  <BaseText style={{color: GlobalStyles.colors.Primary_Red}}>
                    {typeof errors.selectedVisitType === 'string'
                      ? errors.selectedVisitType
                      : 'Visit type is required'}
                  </BaseText>
                )}

                <BaseText style={styles.label}>Visit Details</BaseText>
                <TextInput
                  style={styles.input}
                  placeholder="Write the Purpose of your visit"
                  placeholderTextColor={GlobalStyles.colors.Cement_Gray}
                  value={values.visitDetails}
                  onChangeText={handleChange('visitDetails')}
                  onBlur={handleBlur('visitDetails')}
                  multiline={true}
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                {touched.visitDetails && errors.visitDetails && (
                  <BaseText style={{color: GlobalStyles.colors.Primary_Red}}>
                    {errors.visitDetails}
                  </BaseText>
                )}

                <TouchableOpacity
                  style={styles.button}
                  onPress={handleSubmit as any}
                  disabled={isSubmitting}>
                  <BaseTextBold style={styles.buttonBaseText}>
                    {isSubmitting ? 'Scheduling...' : 'Schedule Now'}
                  </BaseTextBold>
                </TouchableOpacity>

                {/* Date Picker Modal */}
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
                    selectedDateTime.setSeconds(0);
                    selectedDateTime.setMilliseconds(0);

                    const startHour = 9.5;
                    const endHour = 17;
                    const selectedHour =
                      selectedDateTime.getHours() +
                      selectedDateTime.getMinutes() / 60;

                    if (selectedHour < startHour || selectedHour > endHour) {
                      Alert.alert(
                        'Invalid Time',
                        'Please select a time between 9:30 AM and 5:00 PM.',
                      );
                      setShowTimePicker(false);
                      return;
                    }

                    const today = new Date();
                    const isToday =
                      selectedDateTime.toDateString() === today.toDateString();

                    if (isToday && selectedDateTime < now) {
                      Alert.alert(
                        'Invalid Time',
                        'Please select a future time for today.',
                      );
                      setShowTimePicker(false);
                      return;
                    }

                    setShowTimePicker(false);
                    setDate(selectedDateTime);
                  }}
                  onCancel={() => setShowTimePicker(false)}
                />

                <GlassmorphismEffect
                  showModal={showSuccess}
                  onPressBackDrop={() => {
                    setShowSuccess(false);
                    navigation.goBack();
                  }}
                  modalWidth={wp('100')}
                  modalHeight={wp('120')}>
                  <FastImage
                    source={Imagepath.EVENT_CALENDAR_GIF}
                    style={{
                      width: RFValue(70),
                      height: RFValue(70),
                      alignSelf: 'center',
                      marginBottom: RFValue(24),
                    }}
                  />
                  <BaseTextBold style={styles.successBaseText}>
                    Your visit has been {'\n'}scheduled!
                  </BaseTextBold>
                  <BaseText style={styles.modalDescription}>
                    Your site visit to{' '}
                    {values.selectedProject !== 'Select -'
                      ? values.selectedProject
                      : 'the selected property'}{' '}
                    has been scheduled for{' '}
                    {date.toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}{' '}
                    at {formatTimeWithCapitalAMPM(date)}. We look forward to
                    showing you the property.
                  </BaseText>
                  <TouchableOpacity
                    onPress={() => {
                      setShowSuccess(false);

                      // Set active tab to Upcoming
                      dispatch(setActiveVisitTab('Upcoming'));

                      // Call getVisits to refresh the data
                      const param = {
                        visitId: '',
                        userEmail:
                          currentUser?.customerData?.matchedUser?.Email,
                      };
                      dispatch(getVisits(param));

                      // Navigate back to drawer navigator with Visits screen
                      navigation.navigate('DrawerNavigator', {
                        screen: 'Visits',
                      });
                    }}
                    style={styles.continueButton}>
                    <BaseTextBold style={styles.continueButtonBaseText}>
                      Continue
                    </BaseTextBold>
                  </TouchableOpacity>
                </GlassmorphismEffect>
              </View>
            )}
          </Formik>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ScheduleForm;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 100,
    },
    formContainer: {
      paddingHorizontal: 16,
      backgroundColor: colors.Light_Grey,
      marginTop: '3%',
      flex: 1,
    },
    heading: {
      fontSize: RFValue(20),
      marginTop: '10%',
      marginBottom: Platform.OS === 'ios' ? 15 : 0,
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    subHeading: {
      fontSize: RFValue(14),
      marginBottom: 20,
      color: colors.text2,
    },
    label: {
      fontSize: RFValue(14),
      fontWeight: '600',
      marginTop: 12,
      marginBottom: 6,
      color: colors.text,
    },
    inputContainer: {
      position: 'relative',
      marginBottom: 14,
    },
    input: {
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Silver_Gray,
      borderRadius: 10,
      padding: 14,
      fontSize: RFValue(14),
      backgroundColor: colors.Light_Grey,
      paddingRight: 50,
      fontWeight: '400',
      color: colors.text2,
    },
    iconWrapper: {
      position: 'absolute',
      right: 14,
      top: 16,
      zIndex: 1,
    },
    button: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: RFValue(8),
      paddingHorizontal: RFValue(16),
      borderRadius: RFValue(20),
      alignItems: 'center',
      justifyContent: 'center',
      // width: '100%',
      marginTop: RFValue(20),
      marginBottom: RFValue(25),
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    buttonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      textAlign: 'center',
      // width: '100%',
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    successBaseText: {
      fontSize: RFValue(20),
      textAlign: 'center',
      marginBottom: RFValue(16),
      color: GlobalStyles.colors.White,
      width: '100%',
      fontWeight: 'bold',
      lineHeight: RFValue(28),
    },
    errorText: {
      color: GlobalStyles.colors.Primary_Red,
      fontSize: 12,
      marginTop: 4,
      marginLeft: 5,
    },

    modalDescription: {
      fontSize: RFValue(13),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: RFValue(24),
      // width: '100%',
      lineHeight: RFValue(20),
      paddingHorizontal: RFValue(15),
      opacity: 0.95,
    },
    continueButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: RFValue(10),
      paddingHorizontal: RFValue(20),
      borderRadius: RFValue(25),
      alignSelf: 'center',
      width: '90%',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: RFValue(15),
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
    continueButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      // width: '100%',
      fontSize: RFValue(14),
      textAlign: 'center',
    },
    dropdown: {
      backgroundColor: colors.Light_Grey,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#D8D8D8',
      flexDirection: 'row',
      // width: '100%',
      height: 55,
      marginTop: '1%',
      color: colors.text2,
    },
  });
