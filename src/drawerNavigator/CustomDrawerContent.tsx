import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Platform,
} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import Imagepath from '../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import {BlurView} from '@react-native-community/blur';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../screens/SplashScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {logout} from '../redux/Slices/authSlice/authSlice';
import {navigate} from '../navigation/RootNavigation';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';

const CustomDrawerContent = (props: any) => {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDrawerModal, setShowDrawerModal] = useState(true);
  const {userInfo} = useSelector((state: any) => state.user);
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!userInfo) {
      navigate('Splash', {});
    }
  }, [userInfo]);

  const {currentTheme} = colors;
  const menuItems = [
    {
      label: 'Documents',
      icon:
        currentTheme == 'dark'
          ? Imagepath.DocumentsIcon_D
          : Imagepath.DOCUMENTS_ICON_SVG,
      screen: 'DocumentListScreen',
    },
    {
      label: 'Invoices',
      icon:
        currentTheme == 'dark' ? Imagepath.Invoices_D : Imagepath.INVOICES_SVG,
      screen: 'InvoiceList',
    },
    {
      label: 'How to pay TDS',
      icon: currentTheme == 'dark' ? Imagepath.Tds_D : Imagepath.TDS_ICON_SVG,
      screen: 'TdsScreen',
    },
    {
      label: 'Support',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Support_D
          : Imagepath.SUPPORT_ICON_SVG,
      screen: 'SupportScreen',
    },
    {
      label: 'Referrals',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Referrals_D
          : Imagepath.REFERRALS_ICON_SVG,
      screen: 'ReferralList',
    },
    {
      label: 'Who we are',
      icon: currentTheme == 'dark' ? Imagepath.Link_D : Imagepath.LINK_SVG,
      url: 'https://www.ramkyestates.com/who-we-are/',
      screen: 'AboutUsScreen',
    },
    {
      label: 'FAQs',
      icon: currentTheme == 'dark' ? Imagepath.Faq_D : Imagepath.FAQ_ICON_SVG,
      screen: 'FaqScreen',
    },
    {
      label: 'Let’s Talk',
      icon:
        currentTheme == 'dark' ? Imagepath.Contact_D : Imagepath.CONTACT_SVG,
      screen: 'ContactUs',
    },
    {
      label: 'Logout',
      icon: currentTheme == 'dark' ? Imagepath.Logout_D : Imagepath.LOGOUT_SVG,
      screen: 'Logout',
    },
  ];

  const handleLogout = async () => {
    setShowLogoutModal(false);

    props.navigation.closeDrawer();

    setTimeout(async () => {
      await AsyncStorage.clear();
      dispatch(logout());
    }, 100);
  };

  const handleItemPress = (screenOrUrl: string, isUrl: boolean = false) => {
    if (isUrl) {
      Linking.openURL(screenOrUrl).catch(err =>
        console.error('Failed to open URL:', err),
      );
      props.navigation.closeDrawer();
      setShowDrawerModal(false);
    } else if (screenOrUrl === 'Logout') {
      setShowLogoutModal(true);
    } else {
      props.navigation.navigate(screenOrUrl);
      props.navigation.closeDrawer();
      setShowDrawerModal(false);
    }
  };

  const renderLogoutModal = () => (
    <GlassmorphismEffect
      showModal={showLogoutModal}
      modalWidth={'100%'}
      onPressBackDrop={() => setShowLogoutModal(false)}>
      <View style={{justifyContent: 'center', alignItems: 'center', marginHorizontal: 20, width: '100%', alignSelf: 'center'}}>
        <FastImage
          source={Imagepath.LOGOUT_GIF}
          style={{
            width: 80,
            height: 80,
            alignSelf: 'center',
            marginBottom: 20,
          }}
        />
        <BaseTextBold style={styles.modalTitle}>Logout ?</BaseTextBold>
        <BaseText style={styles.modalMessage}>
          You are about to Log out of your Ramky Estates account. Thank you
          for using our portal, and we look forward to your return.
        </BaseText>
        <View style={styles.modalButtonContainer}>
          <TouchableOpacity
            style={[styles.modalButton, styles.buttonNo]}
            onPress={() => setShowLogoutModal(false)}>
            <BaseText style={styles.buttonTextNo}>No</BaseText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalButton, styles.buttonYes]}
            onPress={handleLogout}>
            <BaseText style={styles.buttonTextYes}>Yes</BaseText>
          </TouchableOpacity>
        </View>
      </View>
    </GlassmorphismEffect>
  );

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: colors.drawerBg,
        marginTop: Platform.OS === 'ios' ? -25 : 0,
      }}>


      {renderLogoutModal()}

      {/* Close Icon */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => {
          setShowDrawerModal(false);
          props.navigation.closeDrawer();
        }}>
        {currentTheme === 'dark' ? (
          <Imagepath.CLOSE_SVG width={25} height={25} />
        ) : (
          <Imagepath.CLOSE_ICON_SVG width={25} height={25} />
        )}
      </TouchableOpacity>

      <View style={styles.header}>
        <Imagepath.PROFILE_ICON_SVG width={65} height={60} />
        <View>
          <BaseText style={styles.username}>
            {userInfo?.customerData?.matchedUser?.Name}
          </BaseText>
          <TouchableOpacity
            onPress={() => props.navigation.navigate('ProfileScreen')}>
            <BaseText style={styles.viewProfile}>View Profile</BaseText>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{flex: 1}}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() =>
              handleItemPress(item.url || item.screen, !!item.url)
            }>
            <View style={styles.iconWrapper}>
              {React.createElement(item.icon, {width: 22, height: 22})}
            </View>
            <BaseText style={styles.menuLabel}>{item.label}</BaseText>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      position: 'relative',
    },
    closeButton: {
      alignSelf: 'flex-end',
      padding: Platform.OS === 'ios' ? 0 : 15,
      marginRight: Platform.OS === 'ios' ? '8%' : 0,
    },
    absolute: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
      paddingHorizontal: 10,
      gap: 12,
      width: '70%',
    },
    username: {
      fontSize: RFValue(15),
      fontWeight: 'bold',
      color: colors.text1,
    },
    viewProfile: {
      fontSize: RFValue(10),
      marginTop: 2,
      color: colors.text2,
    },
    menuContainer: {
      borderTopWidth: 1,
      borderColor: '#e0e0e0',
      paddingTop: 12,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 20,
      gap: 14,
    },
    iconWrapper: {
      width: 22,
      height: 22,
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuLabel: {
      fontSize: RFValue(12),
      color: colors.text2,
    },
    blurView: {
      ...StyleSheet.absoluteFillObject,
      zIndex: -1,
    },
    modalTitle: {
      fontSize: RFValue(16),
      fontWeight: 'bold',
      marginBottom: 10,
      color: GlobalStyles.colors.White,
    },
    modalMessage: {
      fontSize: RFValue(12),
      marginBottom: 20,
      textAlign: 'center',
      color: GlobalStyles.colors.White,
      letterSpacing: 0.6,
      lineHeight: 23,
      paddingHorizontal: 20,
    },
    modalButtonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
    },
    modalButton: {
      flex: 1,
      borderRadius: 20,
      paddingVertical: 12,
      marginHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 80,
    },
    buttonNo: {
      backgroundColor: GlobalStyles.colors.White,
      borderWidth: 1,
      borderColor: GlobalStyles.colors.Dark_Blue,
    },
    buttonTextNo: {
      fontSize: RFValue(13),
      fontWeight: 'bold',
      color: GlobalStyles.colors.Dark_Blue,
      textAlign: 'center',
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
    buttonYes: {
      backgroundColor: GlobalStyles.colors.Dark_Blue,
    },
    buttonTextYes: {
      fontSize: RFValue(13),
      fontWeight: 'bold',
      color: GlobalStyles.colors.White,
      textAlign: 'center',
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  });
