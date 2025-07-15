import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Animated, Dimensions, StatusBar, AppState } from 'react-native';
import Imagepath from '../Utils/imagepath';
import { useSelector } from 'react-redux';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const { width } = Dimensions.get('window');

const SplashPage = () => {
  const slideAnim = useRef(new Animated.Value(width)).current;
  const navigation = useNavigation()

    const {userInfo, is_login} = useSelector((state: AppState) => state.user);

  useEffect(() => {
    // Slide from right to center
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start(() => {
      // Delay before navigating
      setTimeout(() => {
        if(userInfo && is_login)
        navigation.navigate('DrawerNavigator'); // or 'Login'
        else
        navigation.navigate('Splash'); // or 'Login'
      }, 1000);
    });
  }, []);


  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <Animated.View style={[styles.animatedView, { transform: [{ translateX: slideAnim }] }]}>
        <Imagepath.MAIN_LOGO_SVG width={200} height={220} />
      </Animated.View>
    </View>
  );
};

export default SplashPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  animatedView: {
    width: 250,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
});
