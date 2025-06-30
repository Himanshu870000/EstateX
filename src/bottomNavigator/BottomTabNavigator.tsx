import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { useNavigation } from '@react-navigation/native';
import EventScreen from '../screens/EventScreen';
import HomeScreen from '../screens/HomeScreen';
import VisitScreen from '../screens/VisitScreen';
import DashboardScreen from '../screens/DashboardScreen'
import Bookings from './Bookings';
import BookingLogo from '../assets/SVGImages/BottomTab/Booking.svg';
import ProjectLogo from '../assets/SVGImages/BottomTab/Project.svg';
import HomeLogo from '../assets/SVGImages/BottomTab/Home.svg';
import VisitLogo from '../assets/SVGImages/BottomTab/visits.svg';
import EventLogo from '../assets/SVGImages/BottomTab/events.svg';
import ProjectScreen from '../screens/Project/ProjectScreen';
import BookingLogo_s from '../assets/SVGImages/BottomTab/Booking_s.svg';
import ProjectLogo_s from '../assets/SVGImages/BottomTab/Project_s.svg';
import HomeLogo_s from '../assets/SVGImages/BottomTab/Home_s.svg';
import VisitLogo_s from '../assets/SVGImages/BottomTab/visits_s.svg';
import EventLogo_s from '../assets/SVGImages/BottomTab/events_s.svg';
import Header from '../ReusableComponents/Header';



const Tab = createBottomTabNavigator();

const Dummy = ({ name }: any) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text>{name} Screen</Text>
  </View>
);

const CustomTabBarButton = ({children}:any) => (
  <TouchableOpacity style={styles.centerButton} activeOpacity={0.7}>
    <View style={styles.centerButtonView}>
      {children}
    </View>
  </TouchableOpacity>
);

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: { fontSize: 12, marginBottom: 14,color:'#000', },
        header:()=><Header/>,
        headerShown: true,
      }}
      initialRouteName='Home'
    >
      <Tab.Screen
        name="Bookings"
        component={Bookings}
        options={{
          
          tabBarIcon: ({ focused }) => (
              focused ? (
              <CustomTabBarButton children={<BookingLogo_s width={24} height={24} />}/>
               ) : ( <BookingLogo width={28} height={28}  />  )
              // <BookingLogo width={28} height={28} fill={focused ? '#0c4ca3' : '#888'} />
          ),
        }}
      />
      <Tab.Screen
        name="Projects"
        component={ProjectScreen}
        options={{
          tabBarIcon: ({ focused }) => (
              focused ? (
              <CustomTabBarButton children={<ProjectLogo_s width={64} height={64} />}/>
               ) : ( <ProjectLogo width={28} height={28}  />  )
              // <ProjectLogo width={24} height={24} fill={focused ? '#0c4ca3' : '#888'} />
          ),
        }}
      />
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) =>
            focused ? (
              <CustomTabBarButton children={<HomeLogo width={28} height={28} />}/>
            ) : (
                <HomeLogo width={28} height={28} />
            ),
        }}
      />
      <Tab.Screen
        name="Visits"
        component={VisitScreen}
        options={{
          tabBarIcon: ({ focused }) =>
             focused ? (
              <CustomTabBarButton children={<VisitLogo_s width={64} height={64} />}/>
               ) : ( <VisitLogo width={28} height={28}  />  )
        }}
      />
      <Tab.Screen
        name="Events"
        component={EventScreen}
        options={{
          tabBarIcon: ({ focused }) => (
              focused ? (
              <CustomTabBarButton children={<EventLogo_s width={64} height={64} />}/>
               ) : ( <EventLogo width={28} height={28}  />  )
              // <EventLogo width={24} height={24} fill={focused ? '#0c4ca3' : '#888'} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    // height: 70,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: '#fff',
    elevation: 5,
    paddingHorizontal: 5,
  },
  centerButton: {
    top: -30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerButtonView: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#0c4ca3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
    borderColor: '#fff',
    elevation: 8,
  },
});
