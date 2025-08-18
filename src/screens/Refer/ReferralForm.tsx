import {useNavigation} from '@react-navigation/native';
import React, {useContext, useState} from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
  Text,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import BackButton from '../../ReusableComponents/BackButton';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import FastImage from 'react-native-fast-image';
import Imagepath from '../../Utils/imagepath';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../SplashScreen';
import {
  createReferralLead,
  getReferrals,
} from '../../redux/Slices/authSlice/thunk';
import {Formik} from 'formik';
import * as Yup from 'yup';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {ThemeContext} from '../../theme/ThemeProvider';
const validationSchema = Yup.object().shape({
  property: Yup.string().required('Property name is required'),
  name: Yup.string().required('Full name is required'),
  phone: Yup.string()
    .required('Phone number is required')
    .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  // company: Yup.string().required('Company name is required'),
});

const ReferralForm = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const dispatch = useAppDispatch();
  const loading = useSelector((state: any) => state.user.loading);
  const referralLead = useSelector((state: any) => state.user.referralLead);
  const userInfo = useSelector((state: any) => state.user.userInfo);
  const referralsData = useSelector((state: any) => state.user.referrals);
  const projectNames: string[] = referralsData?.project_names || [];
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const handleSubmit = (values: any) => {
    const userEmail = userInfo?.customerData?.matchedUser?.Email;
    if (!userEmail) return;

    dispatch(
      createReferralLead({
        propertyName: values.property,
        LeadName: values.name,
        phone: values.phone,
        userEmail,
        company: 'Ramky',
      }),
    )
      .unwrap()
      .then(() => {
        setIsModalVisible(true);
      })
      .finally(() => {
        dispatch(getReferrals({userEmail}));
      });
  };

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{flex: 1}}>
        {loading && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: GlobalStyles.colors.Black3,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 100,
            }}>
            <ActivityIndicator
              size="large"
              color={GlobalStyles.colors.Dark_Blue}
            />
          </View>
        )}
        <BackButton onPress={() => navigation.goBack()} />

        <Formik
          initialValues={{
            property: '',
            name: '',
            phone: '',
            company: '',
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            setFieldValue,
          }) => (
            <>
              <ScrollView
                style={styles.container}
                contentContainerStyle={{paddingBottom: 120}}>
                <BaseTextBold style={styles.title}>Refer & Earn</BaseTextBold>

                {/* Property Dropdown */}
                <BaseText style={styles.label}>Property Name</BaseText>
                <TouchableOpacity
                  style={[
                    styles.dropdown,
                    errors.property && touched.property && styles.errorInput,
                  ]}
                  onPress={() => setDropdownVisible(true)}>
                  {values.property ? (
                    <BaseText style={styles.dropdownBoldBaseText}>
                      {values.property}
                    </BaseText>
                  ) : (
                    <BaseText style={styles.dropdownBaseText}>Select</BaseText>
                  )}
                  {colors?.currentTheme == 'light' ? (
                    <Imagepath.DOWN_ARROW_GREY_SVG width={25} height={25} />
                  ) : (
                    <Imagepath.DOWN_ARROW_ICON_SVG width={25} height={25} />
                  )}
                </TouchableOpacity>
                {errors.property && touched.property && (
                  <BaseText style={styles.errorText}>
                    {errors.property}
                  </BaseText>
                )}

                <Modal
                  visible={dropdownVisible}
                  transparent
                  animationType="fade"
                  onRequestClose={() => setDropdownVisible(false)}>
                  <Pressable
                    style={{
                      flex: 1,
                      backgroundColor: GlobalStyles.colors.Black3,
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingVertical: 50,
                    }}
                    onPress={() => setDropdownVisible(false)}>
                    <View
                      style={{
                        backgroundColor: colors.bgcard,
                        margin: 40,
                        borderRadius: 10,
                        padding: 10,
                        maxHeight: 350,
                        alignSelf: 'center',
                        width: '80%',
                        justifyContent: 'flex-end',
                        // top: 50
                      }}>
                      <FlatList
                        data={projectNames}
                        keyExtractor={(item, idx) => item + idx}
                        renderItem={({item}) => (
                          <TouchableOpacity
                            style={{
                              padding: 14,
                              borderBottomWidth: 1,
                              borderBottomColor: '#eee',
                              backgroundColor: colors.bgcard,
                            }}
                            onPress={() => {
                              setFieldValue('property', item);
                              setDropdownVisible(false);
                            }}>
                            <Text
                              style={{
                                fontSize: RFValue(16),
                                color: colors.text1,
                              }}>
                              {item}
                            </Text>
                          </TouchableOpacity>
                        )}
                      />
                    </View>
                  </Pressable>
                </Modal>

                {/* Full Name */}
                <BaseText style={styles.label}>Full Name</BaseText>
                <TextInput
                  style={[
                    styles.input,
                    errors.name && touched.name && styles.errorInput,
                  ]}
                  placeholder="Enter full name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  placeholderTextColor="#aaa"
                />
                {errors.name && touched.name && (
                  <BaseText style={styles.errorText}>{errors.name}</BaseText>
                )}

                {/* Phone Number */}
                <BaseText style={styles.label}>Phone Number</BaseText>
                <View
                  style={[
                    styles.phoneInputContainer,
                    errors.phone && touched.phone && styles.errorInput,
                  ]}>
                  <Image
                    source={{uri: 'https://flagcdn.com/w40/in.png'}}
                    style={styles.flag}
                  />
                  <BaseText style={styles.countryCode}>+91</BaseText>
                  {/* <Imagepath.DownArrow_D/> */}
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Enter 10 Digit Number"
                    keyboardType="number-pad"
                    value={values.phone}
                    onChangeText={handleChange('phone')}
                    onBlur={handleBlur('phone')}
                    maxLength={10}
                    placeholderTextColor="#aaa"
                  />
                </View>
                {errors.phone && touched.phone && (
                  <BaseText style={styles.errorText}>{errors.phone}</BaseText>
                )}

                {/* Company */}
                {/* <BaseText style={styles.label}>Company</BaseText>
                <TextInput
                  style={[
                    styles.input,
                    errors.company && touched.company && styles.errorInput,
                  ]}
                  placeholder="Enter company name"
                  value={values.company}
                  onChangeText={handleChange('company')}
                  onBlur={handleBlur('company')}
                  placeholderTextColor="#aaa"
                />
                {errors.company && touched.company && (
                  <BaseText style={styles.errorText}>{errors.company}</BaseText>
                )} */}
              </ScrollView>

              {/* Fixed Submit Button */}
              <View style={styles.fixedBottom}>
                <TouchableOpacity
                  style={styles.submitBtn}
                  onPress={() => handleSubmit()}
                  disabled={loading}>
                  <BaseTextBold style={styles.submitBaseText}>
                    Submit Referral
                  </BaseTextBold>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Formik>

        {/* Glassmorphism Modal */}
        <GlassmorphismEffect
          showModal={isModalVisible && !!referralLead}
          modalHandler={() => setIsModalVisible(false)}
          onPressBackDrop={() => setIsModalVisible(false)}>
          <FastImage
            source={Imagepath.THUMB_GIF}
            style={{
              width: 80,
              height: 80,
              alignSelf: 'center',
              marginBottom: 20,
            }}
          />
          <BaseTextBold style={styles.modalTitle}>Referral Sent</BaseTextBold>
          <BaseText style={styles.modalBaseText}>
            {referralLead?.message ||
              'Congratulations! Your referral has been successfully submitted. We appreciate your support in recommending Ramky Estates to others.'}
            {referralLead?.leadId ? `\nLead ID: ${referralLead.leadId}` : ''}
          </BaseText>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => {
              setIsModalVisible(false);
              navigation.navigate('ReferralList');
            }}
            disabled={loading}>
            <BaseTextBold style={styles.modalButtonBaseText}>
              Continue
            </BaseTextBold>
          </TouchableOpacity>
        </GlassmorphismEffect>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ReferralForm;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.Light_Grey,
    },
    title: {
      fontSize: RFValue(18),
      marginVertical: 10,
      marginTop: 60,
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    label: {
      fontSize: RFValue(12),
      fontWeight: '600',
      color: colors.text3,
      marginTop: 16,
      marginBottom: 6,
    },
    dropdown: {
      backgroundColor: colors.bgcard,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Grey,
      paddingVertical: 12,
      paddingHorizontal: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dropdownBaseText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.Grey,
    },
    dropdownBoldBaseText: {
      fontSize: RFValue(12),
      color: colors.text1,
      fontFamily: 'SF-Pro-Display-Medium',
    },
    input: {
      backgroundColor: colors.bgcard,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Grey,
      paddingVertical: 12,
      paddingHorizontal: 16,
      fontSize: RFValue(12),
      color: colors.text1,
    },
    phoneInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bgcard,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Grey,
      paddingHorizontal: 12,
    },
    flag: {
      width: 24,
      height: 16,
      resizeMode: 'contain',
      marginRight: 6,
    },
    countryCode: {
      fontSize: RFValue(12),
      color: colors.text1,
      marginRight: 4,
    },
    phoneInput: {
      flex: 1,
      fontSize: RFValue(12),
      color: colors.text1,
      paddingVertical: 12,
    },
    errorInput: {
      borderColor: '#ff6b6b',
    },
    errorText: {
      color: '#ff6b6b',
      fontSize: 12,
      marginTop: 4,
      marginLeft: 4,
    },
    submitBtn: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: Platform.OS === 'ios' ? 20 : 10,
      borderRadius: 30,
      alignItems: 'center',
      marginTop: 40,
    },
    submitBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(13),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    fixedBottom: {
      position: 'absolute',
      bottom: 20,
      left: 20,
      right: 20,
    },
    modalIcon: {
      marginBottom: 12,
    },
    modalTitle: {
      fontSize: RFValue(16),
      marginBottom: 10,
      color: GlobalStyles.colors.White,
    },
    modalBaseText: {
      fontSize: RFValue(12),
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      marginBottom: 20,
    },
    modalButton: {
      backgroundColor: GlobalStyles.colors.White,
      borderRadius: 20,
      // paddingHorizontal: 90,
      width: wp('50'),
      paddingVertical: 5,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Dark_Blue,
    },
    modalButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(13),
      textAlign: 'center',
    },
  });
