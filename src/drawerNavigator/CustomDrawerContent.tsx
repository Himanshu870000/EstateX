import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import Imagepath from '../Utils/imagepath';
import {BlurView} from '@react-native-community/blur';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../screens/SplashScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../redux/Slices/authSlice/authSlice';
import { navigate } from '../navigation/RootNavigation';
import { RFValue } from 'react-native-responsive-fontsize';

const CustomDrawerContent = (props: any) => {
  const [showDrawerModal, setShowDrawerModal] = useState(true);
    const {userInfo} = useSelector((state: any) => state.user);
    
    useEffect(()=>{
      if(!userInfo)
      {
        navigate('Splash', {});
      }
    },[userInfo])

  const menuItems = [
    {
      label: 'Documents',
      icon: Imagepath.DOCUMENTS_ICON_SVG,
      screen: 'DocumentListScreen',
    },
    {label: 'Invoices', icon: Imagepath.INVOICES_SVG, screen: 'InvoiceList'},
    {
      label: 'How to pay TDS',
      icon: Imagepath.TDS_ICON_SVG,
      screen: 'TdsScreen',
    },
    {
      label: 'Support',
      icon: Imagepath.SUPPORT_ICON_SVG,
      screen: 'SupportScreen',
    },
    {
      label: 'Referrals',
      icon: Imagepath.REFERRALS_ICON_SVG,
      screen: 'ReferralList',
    },
    // {label: 'Chat with us', icon: Imagepath.CHAT_SVG, screen: 'ChatScreen'},
    {
      label: 'Who we are',
      icon: Imagepath.LINK_SVG,
      url: 'https://www.ramkyestates.com/who-we-are/',
      screen: 'AboutUsScreen',
    },
    {label: 'FAQ', icon: Imagepath.FAQ_ICON_SVG, screen: 'FaqScreen'},
    {label: 'Let’s Talk', icon: Imagepath.CONTACT_SVG, screen: 'ContactUs'},
    {label: 'Logout', icon: Imagepath.LOGOUT_SVG, screen: 'Logout'},
  ];

  const handleItemPress = (screenOrUrl: string, isUrl: boolean = false) => {
    if (isUrl) {
      Linking.openURL(screenOrUrl).catch(err =>
        console.error('Failed to open URL:', err),
      );
    } else if (screenOrUrl === 'Logout') {
      console.log('Logout');
      // Add logout logic here
      handleLogout()
    } else {
      props.navigation.navigate(screenOrUrl);
    }
    props.navigation.closeDrawer();
    setShowDrawerModal(false);
  };
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    await AsyncStorage.clear(); // Optional: Clear tokens
    dispatch(logout());         // Clear Redux state
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{flexGrow: 1}}>
      <BlurView
        // style={styles.blurView}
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
        <Imagepath.CLOSE_ICON_SVG width={25} height={25} />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <Imagepath.PROFILE_ICON_SVG width={60} height={50} />
        <View>
          <Text style={styles.username}>{userInfo?.customerData?.matchedUser?.Name}</Text>
          <TouchableOpacity
            onPress={() => props.navigation.navigate('ProfileScreen')}>
            <Text style={styles.viewProfile}>View Profile</Text>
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
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 15,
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
  },
  username: {
    fontSize: RFValue(12),
    fontWeight: 'bold',
    color: '#000',
  },
  viewProfile: {
    fontSize: RFValue(10),
    marginTop: 2,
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
    color: '#333',
  },
  blurView: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
});
