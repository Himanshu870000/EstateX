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
import {BlurView} from '@react-native-community/blur';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../screens/SplashScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {logout} from '../redux/Slices/authSlice/authSlice';
import {navigate} from '../navigation/RootNavigation';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';
import BaseText from '../components/Common/BaseText';

const CustomDrawerContent = (props: any) => {
  const [showDrawerModal, setShowDrawerModal] = useState(true);
  const {userInfo} = useSelector((state: any) => state.user);
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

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
    // {label: 'Chat with us', icon: Imagepath.CHAT_SVG, screen: 'ChatScreen'},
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

  const handleItemPress = (screenOrUrl: string, isUrl: boolean = false) => {
    if (isUrl) {
      Linking.openURL(screenOrUrl).catch(err =>
        console.error('Failed to open URL:', err),
      );
    } else if (screenOrUrl === 'Logout') {
      console.log('Logout');
      // Add logout logic here
      handleLogout();
    } else {
      props.navigation.navigate(screenOrUrl);
    }
    props.navigation.closeDrawer();
    setShowDrawerModal(false);
  };
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    await AsyncStorage.clear(); // Optional: Clear tokens
    dispatch(logout()); // Clear Redux state
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: colors.drawerBg,
        marginTop: Platform.OS === 'ios' ? -25 : 0,
      }}>
      <BlurView
        blurType="light"
        blurAmount={50}
        reducedTransparencyFallbackColor="white"
      />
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

      {/* Header */}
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

      {/* Menu Items */}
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
      paddingHorizontal: 20,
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
  });
