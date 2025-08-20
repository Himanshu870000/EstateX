import React, {useEffect, useContext,useState} from 'react';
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
import { ThemeContext } from '../../theme/ThemeProvider';

type ProjectOption = {label: string; value: string};

const ScheduleForm: React.FC = () => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [projects, setProjects] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState(new Date());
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
      console.log(visits?.projectName);
      
    }
  }, [visits]);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const { colors } = useContext(ThemeContext);
    const styles = style(colors);

  const validationSchema = Yup.object().shape({
    selectedProject: Yup.string()
      .notOneOf(['Select -'], 'Project is required')
      .required('Project is required'),
    selectedVisitType: Yup.string()
      .notOneOf(['Select -'], 'Visit type is required')
      .required('Visit type is required'),
    visitDetails: Yup.string().required('Visit details are required'),
  });

  return (
    <View>
      <CustomLoader
        visible={useSelector((state: any) => state.user.loading)}
      />
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Formik
            initialValues={{
              selectedProject: visits?.projectName.length==1 ? visits?.projectName[0] : 'Select -',
              selectedVisitType: 'Select -',
              visitDetails: '',
            }}
            validationSchema={validationSchema}
            onSubmit={(values, {setSubmitting}) => {
              const formData = {
                property_id: values.selectedProject || '',
                visit_type: values.selectedVisitType,
                visit_date: moment(date).format('YYYY-MM-DD'),
                visit_time: moment(date, 'h:mm A')
                  .utc()
                  .format('HH:mm:ss.SSS[Z]'),
                visit_details: values.visitDetails.trim(),
                visitor_Email: userInfo?.customerData?.matchedUser?.Email,
              };
              dispatch(scheduleVisit(formData)).then(() => {
                const param = {
                  visitId: '',
                  userEmail: currentUser?.customerData?.matchedUser?.Email,
                };
                dispatch(getVisits(param));
                setSubmitting(false);
                setShowSuccess(true);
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
              <View style={styles.container}>
                <BaseTextBold style={styles.heading}>
                  Schedule a Visit
                </BaseTextBold>
                <BaseText style={styles.subHeading}>
                  Please select an appointment time that works better for you.
                </BaseText>

                <BaseText style={styles.label}>Select Property</BaseText>
                {/* <DropdownModal
                  data={projects}
                  placeholder="Select Project"
                  onSelect={(item: ProjectOption) =>
                    setFieldValue('selectedProject', item)
                  }
                  selected={values.selectedProject}
                  style={styles.dropdown}
                /> */}
                <Dropdown
                options={[...visits.projectName]}
                selected={values.selectedProject}
                onSelect={(val) => setFieldValue('selectedProject', val)}
                TextStyle={{fontSize:16,fontWeight:'400',color:colors.text1}}
                style={{backgroundColor: colors.Light_Grey,borderColor:GlobalStyles.colors.Silver_Gray,
    borderWidth:1}}
            />
                {touched.selectedProject && errors.selectedProject && (
                  <BaseText style={{color: GlobalStyles.colors.Primary_Red}}>
                    {errors.selectedProject}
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
                   { colors?.currentTheme=='light' ?<Imagepath.CALENDAR_SVg width={30} height={30} /> : <Imagepath.CALENDAR_WHITE_SVG width={25} height={25}/>}
                  </View>
                </TouchableOpacity>

                <BaseText style={styles.label}>Time of Visit</BaseText>
                <TouchableOpacity
                  onPress={() => setShowTimePicker(true)}
                  style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Select Time Of Visit"
                    value={date.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    editable={false}
                  />
                  <View style={styles.iconWrapper}>
                   { colors?.currentTheme=='light' ? <Imagepath.CLOCK_SVG width={25} height={25}/>  : <Imagepath.CLOCK_WHITE_SVG width={25} height={25}/>}
                  </View>
                </TouchableOpacity>

                <BaseText style={styles.label}>Visit Type</BaseText>
                <FilterDropdown
                  style={styles.dropdown}
                  options={[ 'Site Office', 'Corporate Office']}
                  selected={values.selectedVisitType}
                  onSelect={val => setFieldValue('selectedVisitType', val)}
                  // isIconRight={true}
                />
                {touched.selectedVisitType && errors.selectedVisitType && (
                  <BaseText style={{color: GlobalStyles.colors.Primary_Red}}>
                    {errors.selectedVisitType}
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
                <GlassmorphismEffect
                  showModal={showSuccess}
                  modalHandler={() => {
                    setShowSuccess(false);
                    navigation.goBack();
                  }}
                  onPressBackDrop={() => {}}>
                  <FastImage
                    source={Imagepath.EVENT_CALENDAR_GIF}
                    style={{
                      width: 80,
                      height: 80,
                      alignSelf: 'center',
                      marginBottom: 20,
                    }}
                  />
                  <BaseTextBold style={styles.successBaseText}>
                    Your visit has been {'\n'}scheduled!
                  </BaseTextBold>
                  <BaseText style={styles.modalDescription}>
                    Your site visit to Ramky One North has been scheduled for{' '}
                    {date.toDateString()} at{' '}
                    {date.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    . We look forward to showing you the property.
                  </BaseText>
                  <TouchableOpacity
                    onPress={() => {
                      setShowSuccess(false);
                      
                      // Set active tab to Upcoming
                      dispatch(setActiveVisitTab('Upcoming'));
                      
                      // Call getVisits to refresh the data
                      const param = {
                        visitId: '',
                        userEmail: currentUser?.customerData?.matchedUser?.Email,
                      };
                      dispatch(getVisits(param));
                      
                      // Navigate back to drawer navigator with Visits screen
                      navigation.navigate('DrawerNavigator', { screen: 'Visits' });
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
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default ScheduleForm;

const style = (colors: any) => StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    backgroundColor:colors.Light_Grey,
    flex: 1,
  },
  heading: {
    fontSize: RFValue(20),
    marginTop: '10%',
    marginBottom: Platform.OS === 'ios' ? 15 : 0,
    color:colors.text,
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  subHeading: {
    fontSize: RFValue(14),
    marginBottom: 20,
    color:colors.text2
  },
  label: {
    fontSize: RFValue(14),
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
    color:colors.text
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
    fontWeight:'400',
    color:colors.text2
  },
  iconWrapper: {
    position: 'absolute',
    right: 14,
    top: 16,
    zIndex: 1,
  },
  button: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: Platform.OS === 'ios' ? 18 : 10,
    borderRadius: 50,
    alignItems: 'center',
    marginLeft: 20,
    marginRight: 20,
    marginTop: 60,
    marginBottom: 70,
  },
  buttonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(14),
    fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
  },
  successBaseText: {
    fontSize: RFValue(18),
    textAlign: 'center',
    marginBottom: 12,
    color: GlobalStyles.colors.White,
  },
  modalDescription: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.White,
    textAlign: 'center',
    marginBottom: 20,
  },
  continueButton: {
    backgroundColor: GlobalStyles.colors.White,
    // 
    paddingHorizontal: 85,
    borderRadius: 50,
    alignSelf: 'center',
  },
  continueButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    width: '100%',
    fontSize: RFValue(14),
    paddingVertical: 8,
  },
  dropdown: {
    backgroundColor: colors.Light_Grey,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8D8D8',
    flexDirection: 'row',
    width: '100%',
    height: 55,
    marginTop: '1%',
    color:colors.text2
  },
});
