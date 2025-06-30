import 'react-native-gesture-handler'
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './src/navigation/type';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import { navigationRef } from './src/navigation/RootNavigation';
import DashboardScreen from './src/screens/DashboardScreen';
import BookingDetailsScreen from './src/bottomNavigator/BookingDetailsScreen';
import ApplicantDetailsScreen from './src/bottomNavigator/ApplicantDetailsScreen';
import DocumentListScreen from './src/screens/Document/DocumentListScreen';
import VisitScreen from './src/screens/VisitScreen';
import ScheduleForm from './src/components/ScheduleVisit/ScheduleForm';
import UpcomingDetails from './src/components/VisitDetails/UpcomingDetails';
import CompletedDetails from './src/components/VisitDetails/CompletedDetails';
import CancelledDetails from './src/components/VisitDetails/CancelledDetails';
import CancelVisit from './src/components/VisitActions/CancelVisit';
import Reschedule from './src/components/VisitActions/Reschedule';
import FeedBack from './src/components/VisitFeedback/FeedBack';
import DocumentDetailList from './src/screens/Document/DocumentDetailList';
import InvoiceList from './src/screens/Invoice/InvoiceList';
import InvoiceDetailsScreen from './src/screens/Invoice/InvoiceDetailsScreen';
import ReferralList from './src/screens/Refer/ReferralList';
import ReferralForm from './src/screens/Refer/ReferralForm';
import EventScreen from './src/screens/EventScreen';
import TdsScreen from './src/screens/TdsScreen';
import SupportScreen from './src/screens/SupportScreen';
import ServiceRequest from './src/components/Support/ServiceRequest';
import FaqScreen from './src/screens/FaqScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import HandoverList from './src/screens/Handover/HandoverList';
import HandoverChecklist from './src/screens/Handover/HandoverChecklist';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Header from './src/ReusableComponents/Header';
import Notifications from './src/screens/Notifications';
import ContactUs from './src/screens/ContactUs';
import BankScreen from './src/screens/BankScreen';
import ServiceScreen from './src/screens/ServiceScreen';
import UnitDetailList from './src/screens/UnitDetail/UnitDetailList';
import UnitDetailScreen from './src/screens/UnitDetail/UnitDetailScreen';
import BottomTabNavigator from './src/bottomNavigator/BottomTabNavigator';
import CustomDrawerContent from './src/navigation/CustomDrawerContent';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ThemeProvider from './src/theme/ThemeProvider';
import BlogList from './src/screens/Blogs/BlogList';
import BlogScreen from './src/screens/Blogs/BlogScreen';
import ProjectScreen from './src/screens/Project/ProjectScreen';
import ProjectUpdates from './src/components/Projects/ProjectUpdates';
import UpcomingProjects from './src/components/Projects/UpcomingProjects';
import { StatusBar } from 'react-native';
import SplashPage from './src/screens/SplashPage';


const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

export default function App() {

  const HomeStack = () => {
    return (
      <Stack.Navigator initialRouteName="SplashPage" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="SplashPage" component={SplashPage} />
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="DrawerNavigator" component={DrawerNavigator} />
        <Stack.Screen name="DashboardScreen" component={DashboardScreen} />
        <Stack.Screen name="BookingDetailsScreen" component={BookingDetailsScreen} />
        <Stack.Screen name="ApplicantDetailsScreen" component={ApplicantDetailsScreen} />
        <Stack.Screen name="DocumentListScreen" component={DocumentListScreen}
          options={{ headerShown: false}} />
        <Stack.Screen name="VisitScreen" component={VisitScreen} />
        <Stack.Screen name="ScheduleForm" component={ScheduleForm} />
        <Stack.Screen name="UpcomingDetails" component={UpcomingDetails} />
        <Stack.Screen name="CompletedDetails" component={CompletedDetails} />
        <Stack.Screen name="CancelledDetails" component={CancelledDetails} />
        <Stack.Screen name="CancelVisit" component={CancelVisit} />
        <Stack.Screen name="Reschedule" component={Reschedule} />
        <Stack.Screen name="Feedback" component={FeedBack} />
        <Stack.Screen name="DocumentDetailList" component={DocumentDetailList} />
        <Stack.Screen name="InvoiceList" component={InvoiceList} />
        <Stack.Screen name="InvoiceDetailsScreen" component={InvoiceDetailsScreen} />
        <Stack.Screen name="ReferralList" component={ReferralList} />
        <Stack.Screen name="ReferralForm" component={ReferralForm} />
        <Stack.Screen name="EventScreen" component={EventScreen} />
        <Stack.Screen name="TdsScreen" component={TdsScreen} />
        <Stack.Screen name="SupportScreen" component={SupportScreen} />
        <Stack.Screen name="ServiceRequest" component={ServiceRequest} />
        <Stack.Screen name="FaqScreen" component={FaqScreen} />
        <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
        <Stack.Screen name="HandoverList" component={HandoverList} />
        <Stack.Screen name="HandoverChecklist" component={HandoverChecklist} />
        <Stack.Screen name="Notifications" component={Notifications} />
        <Stack.Screen name="ContactUs" component={ContactUs} />
        <Stack.Screen name="Bank" component={BankScreen} />
        <Stack.Screen name="Service" component={ServiceScreen} />
        <Stack.Screen name="UnitDetailList" component={UnitDetailList} />
        <Stack.Screen name="UnitDetailScreen" component={UnitDetailScreen} />
        <Stack.Screen name="BlogList" component={BlogList}/>
        <Stack.Screen name="BlogScreen" component={BlogScreen} />
        <Stack.Screen name="ProjectScreen" component={ProjectScreen}/>
        <Stack.Screen name="ProjectUpdates" component={ProjectUpdates}/>
        <Stack.Screen name="UpcomingProjects" component={UpcomingProjects}/>
      </Stack.Navigator>
    );
  };

  const DrawerNavigator = () => {
    return (
      <Drawer.Navigator
        initialRouteName='Bottom'

        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerShown: false, drawerPosition: 'right', drawerInactiveBackgroundColor: 'transparent',
          drawerType: 'front', // try 'back' or 'slide'
          overlayColor: 'transparent', // helps sometimes
        }}>
        <Drawer.Screen name="Bottom" component={BottomTabNavigator} />
        <Drawer.Screen name="InvoiceList" component={InvoiceList} />
      </Drawer.Navigator>
    );
  };
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <NavigationContainer ref={navigationRef}>
          <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
            <StatusBar barStyle={'dark-content'} backgroundColor={'#ffffff'}/>
            <HomeStack />
          </SafeAreaView>
        </NavigationContainer>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
