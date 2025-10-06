import React, {useState, useContext} from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Card from '../../ReusableComponents/Card';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import Imagepath from '../../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import BackButton from '../../ReusableComponents/BackButton';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import {useNavigation} from '@react-navigation/native';
import BaseText from '../Common/BaseText';
import BaseTextBold from '../Common/BaseTextBold';
import {useAppDispatch} from '../../screens/SplashScreen';
import {cancelVisit, getVisits} from '../../redux/Slices/authSlice/thunk';
import {RFValue} from 'react-native-responsive-fontsize';
import {useSelector} from 'react-redux';
import {ThemeContext} from '../../theme/ThemeProvider';
import CustomLoader from '../Common/CustomLoader';
import {wp} from '../../Utils/Responsive';

const CancelVisit: React.FC = ({route}: any) => {
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const [cancellationText, setCancellationText] = useState('');
  const visitParam = route?.params;
  const {userInfo, loading} = useSelector((state: any) => state.user);
  const dispatch = useAppDispatch();

  const handleCancel = (): void => {
    const param: any = {
      visitId: visitParam?.visit_id,
      reason_Cancellation: cancellationText,
    };
    dispatch(cancelVisit(param)).then((res: any) => {
      const param = {
        visitId: '',
        userEmail: userInfo?.customerData?.matchedUser?.Email,
      };
      dispatch(getVisits(param));
    });
    setModalVisible(true);
  };

  const handleContinue = (): void => {
    setModalVisible(false);
    navigation.navigate('DrawerNavigator', {screen: 'Visits'});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{flex: 1}}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}>
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />

        {loading ? (
          <CustomLoader visible={loading} />
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <BaseTextBold style={styles.heading}>Cancel Visit</BaseTextBold>
            <BaseText style={styles.paragraph}>
              If you have any questions or need further {'\n'}
              assistance, please feel free to reach out to us.{'\n'}
              We apologize for any inconvenience caused!
            </BaseText>

            {!modalVisible && (
              <>
                <BaseTextBold style={styles.subHeading}>
                  Property Details
                </BaseTextBold>
                <Card>
                  <View style={styles.row}>
                    <View style={styles.buildingIcon}>
                      <Imagepath.BUILDING_01_SVG width={100} height={100} />
                    </View>
                    <View style={styles.detailBaseTextContainer}>
                      <BaseTextBold style={styles.detailBaseTextBold}>
                        {visitParam?.property_name}
                      </BaseTextBold>

                      <View style={styles.iconRow}>
                        {colors?.currentTheme == 'light' ? (
                          <Imagepath.LOCATION_01_svg
                            style={styles.inlineIcon}
                          />
                        ) : (
                          <Imagepath.LOCATION_WHITE_SVG
                            style={styles.inlineIcon}
                          />
                        )}
                        <BaseText style={styles.detailBaseText}>
                          {visitParam?.address}
                        </BaseText>
                      </View>

                      <View style={styles.iconRow}>
                        {colors?.currentTheme == 'light' ? (
                          <Imagepath.HOME_SVG style={styles.inlineIcon} />
                        ) : (
                          <Imagepath.HOME_ICON_SVG style={styles.inlineIcon} />
                        )}
                        <BaseText style={styles.detailBaseText}>
                          {visitParam?.type}
                        </BaseText>
                      </View>
                    </View>
                  </View>
                </Card>

                <BaseTextBold style={styles.subHeading}>
                  Reason for cancellation
                </BaseTextBold>
                <TextInput
                  style={styles.input}
                  multiline={true}
                  value={cancellationText}
                  onChangeText={setCancellationText}
                />
              </>
            )}
          </ScrollView>
        )}

        {!modalVisible && (
          <View style={styles.fixedButtonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}>
              <BaseTextBold style={styles.cancelButtonBaseText}>
                Cancel Visit
              </BaseTextBold>
            </TouchableOpacity>
          </View>
        )}

        {/* Modal */}
        <GlassmorphismEffect
          showModal={modalVisible}
          onPressBackDrop={() => setModalVisible(false)}>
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
            Your upcoming visit has been{'\n'} cancelled successfully!
          </BaseTextBold>
          <BaseText style={styles.modalParagraph}>
            Your site visit to {visitParam?.property_name} has been cancelled.
            We apologize if any inconvenience caused.
          </BaseText>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}>
            <BaseTextBold style={styles.continueButtonBaseText}>
              Continue
            </BaseTextBold>
          </TouchableOpacity>
        </GlassmorphismEffect>
      </View>
    </KeyboardAvoidingView>
  );
};

export default CancelVisit;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 16,
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.Black
          : GlobalStyles.colors.Light_Grey,
    },
    scrollContent: {
      paddingVertical: 16,
      paddingBottom: 100, // so content doesn't hide under button
    },
    heading: {
      fontSize: RFValue(18),
      marginTop: wp('8'),
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    paragraph: {
      fontSize: RFValue(12),
      color: colors.text2,
      marginBottom: 16,
    },
    subHeading: {
      fontSize: RFValue(12),
      marginTop: 16,
      marginBottom: 8,
      color: colors.text,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: colors.Light_grey,
    },
    buildingIcon: {
      marginRight: 12,
      marginTop: 4,
    },
    detailBaseTextContainer: {
      flex: 1,
    },
    detailBaseText: {
      fontSize: RFValue(12),
      color: colors.text2,
      marginBottom: 6,
      fontWeight: '400',
    },
    detailBaseTextBold: {
      fontSize: RFValue(12),
      color: colors.text,
      marginBottom: Platform.OS === 'ios' ? 10 : 6,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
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
    input: {
      borderRadius: 10,
      padding: 12,
      marginTop: 8,
      textAlignVertical: 'top',
      backgroundColor: colors.Cancel_card,
      height: 120,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Light_Grey,
      color: colors.text2,
    },
    fixedButtonContainer: {
      position: 'absolute',
      bottom: 16,
      left: 16,
      right: 16,
    },
    cancelButton: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      paddingVertical: Platform.OS === 'ios' ? 15 : 10,
      borderRadius: 50,
      alignItems: 'center',
      borderColor: GlobalStyles.colors.Dark_Blue,
      borderWidth: 1,
    },
    cancelButtonBaseText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(14),
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    modalTitle: {
      fontSize: RFValue(14),
      marginBottom: 10,
      textAlign: 'center',
      color: GlobalStyles.colors.White,
    },
    modalParagraph: {
      fontSize: RFValue(12),
      textAlign: 'center',
      marginBottom: 20,
      color: '#f2f2f2',
      paddingHorizontal: RFValue(15),
      lineHeight: 20,
    },
    continueButton: {
      backgroundColor: GlobalStyles.colors.White,
      paddingVertical: 10,
      paddingHorizontal: 80,
      borderRadius: 50,
    },
    continueButtonBaseText: {
      color: GlobalStyles.colors.Dark_Blue,
      fontSize: RFValue(12),
    },
  });
