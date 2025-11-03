import React, {useContext, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Svg, {Path} from 'react-native-svg';
import DashboardScreen from '../screens/DashboardScreen';
import VisitScreen from '../screens/VisitScreen';
import EventScreen from '../screens/EventScreen';
import ProjectScreen from '../screens/Project/ProjectScreen';
import Bookings from './Bookings';
import Header from '../ReusableComponents/Header';
import Imagepath from '../Utils/imagepath';
import {RFValue} from 'react-native-responsive-fontsize';
import {useRoute} from '@react-navigation/native';
import {ThemeContext} from '../theme/ThemeProvider';
import BaseText from '../components/Common/BaseText';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';

const Tab = createBottomTabNavigator();
const {width} = Dimensions.get('window');

const CustomTabBar = ({state, navigation}: any) => {
  const tabWidth = width / state.routes.length;
  const animatedX = useRef(new Animated.Value(tabWidth / 2)).current;
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const {currentTheme} = colors;

  const TABS = [
    {
      name: 'Bookings',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Bookings_D
          : Imagepath.BOOKING_LOGO_SVG,
      whiteIcon: Imagepath.BOOKING_WHITE_LOGO_SVG,
    },
    {
      name: 'Projects',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Project_Logo_D
          : Imagepath.PROJECT_LOGO_SVG,
      whiteIcon: Imagepath.PROJECT_WHITE_LOGO_SVG,
    },
    {
      name: 'Home',
      icon: Imagepath.HOME_LOGO_SVG,
      whiteIcon: Imagepath.HOME_WHITE_LOGO_SVG,
    },
    {
      name: 'Visits',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Visit_Logo_D
          : Imagepath.VISIT_LOGO_SVG,
      whiteIcon: Imagepath.VISIT_WHITE_LOGO_SVG,
    },
    {
      name: 'Events',
      icon:
        currentTheme == 'dark'
          ? Imagepath.Event_Logo_D
          : Imagepath.EVENT_LOGO_SVG,
      whiteIcon: Imagepath.EVENT_WHITE_LOGO_SVG,
    },
  ];

  const getIcon = (name: string, focused: boolean) => {
    const tab = TABS.find(t => t.name === name);
    if (!tab) return null;
    const Icon = focused ? tab.whiteIcon : tab.icon;
    return <Icon />;
  };

  useEffect(() => {
    Animated.spring(animatedX, {
      toValue: state.index * tabWidth + tabWidth / 2,
      useNativeDriver: false,
      speed: 20,
      bounciness: 8,
    }).start();
  }, [state.index]);

  return (
    <View style={styles.container}>
      <Svg width={width} height={70}>
        <Path
          d={`
            M0 0
            H${state.index * tabWidth + tabWidth / 2 - 35}
            Q${state.index * tabWidth + tabWidth / 2} 0 ${
            state.index * tabWidth + tabWidth / 2 + 35
          } 0
            H${width}
            V70
            H0
            Z
          `}
          fill="#fff"
        />
      </Svg>

      {/* Animated active circle */}
      <Animated.View
        style={[
          styles.activeCircleOuter,
          {
            left: Animated.subtract(animatedX, 32.5),
          },
        ]}>
        <View style={styles.activeCircleInner}>
          {getIcon(state.routes[state.index].name, true)}
        </View>
      </Animated.View>

      {/* Tab Buttons */}
      <View style={styles.tabRow}>
        {state.routes.map((route: any, index: number) => {
          const focused = index === state.index;
          return (
            <TouchableOpacity
              key={route.key}
              style={styles.tabButton}
              onPress={() => navigation.navigate(route.name)}
              activeOpacity={0.7}>
              {!focused && getIcon(route.name, false)}
              <BaseText
                style={[
                  styles.tabLabel,
                  focused && {
                    color: colors.text5,
                    fontWeight: '600',
                    marginTop: '45%',
                  },
                ]}>
                {route.name}
              </BaseText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const BottomNavigation = () => {
  const route = useRoute();
  const params = route.params as {screen?: string} | undefined;

  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        header: () => <Header />,
      }}
      initialRouteName={params?.screen || 'Home'}>
      <Tab.Screen name="Bookings" component={Bookings} />
      <Tab.Screen name="Projects" component={ProjectScreen} />
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Visits" component={VisitScreen} />
      <Tab.Screen name="Events" component={EventScreen} />
    </Tab.Navigator>
  );
};

export default BottomNavigation;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      height: 70,
      position: 'absolute',
      bottom: 0,
      width: '100%',
      backgroundColor: GlobalStyles.colors.White,
      shadowColor: GlobalStyles.colors.Black,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 10,
    },
    tabRow: {
      flexDirection: 'row',
      position: 'absolute',
      bottom: 0,
      width: '100%',
      height: 70,
      alignItems: 'center',
      justifyContent: 'space-around',
      backgroundColor: colors.bgcard,
      borderWidth: 0.1,
      borderColor: colors.BorderColor,
    },
    tabButton: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
    },
    activeCircleOuter: {
      position: 'absolute',
      width: 65,
      height: 33,
      borderBottomLeftRadius: 30,
      borderBottomRightRadius: 30,
      backgroundColor: colors.bg,
      alignItems: 'center',
      justifyContent: 'flex-end',
      zIndex: 1000,
    },
    activeCircleInner: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: GlobalStyles.colors.Dark_Blue,
      alignItems: 'center',
      justifyContent: 'center',
      bottom: 7,
    },
    tabLabel: {
      fontSize: RFValue(9),
      color: colors.text3,
      marginTop: 6,
    },
  });
