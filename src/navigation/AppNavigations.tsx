import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./type";
import ApplicantDetailsScreen from "../bottomNavigator/ApplicantDetailsScreen";
import BookingDetailsScreen from "../bottomNavigator/BookingDetailsScreen";
import ProjectUpdates from "../components/Projects/ProjectUpdates";
import UpcomingProjects from "../components/Projects/UpcomingProjects";
import ScheduleForm from "../components/ScheduleVisit/ScheduleForm";
import ServiceRequest from "../components/Support/ServiceRequest";
import CancelVisit from "../components/VisitActions/CancelVisit";
import Reschedule from "../components/VisitActions/Reschedule";
import CancelledDetails from "../components/VisitDetails/CancelledDetails";
import CompletedDetails from "../components/VisitDetails/CompletedDetails";
import UpcomingDetails from "../components/VisitDetails/UpcomingDetails";
import FeedBack from "../components/VisitFeedback/FeedBack";
import DrawerNavigator from "../drawerNavigator/DrawerNavigator";
import BankScreen from "../screens/BankScreen";
import BlogList from "../screens/Blogs/BlogList";
import BlogScreen from "../screens/Blogs/BlogScreen";
import ContactUs from "../screens/ContactUs";
import DashboardScreen from "../screens/DashboardScreen";
import DocumentDetailList from "../screens/Document/DocumentDetailList";
import DocumentListScreen from "../screens/Document/DocumentListScreen";
import EventScreen from "../screens/EventScreen";
import FaqScreen from "../screens/FaqScreen";
import HandoverChecklist from "../screens/Handover/HandoverChecklist";
import HandoverList from "../screens/Handover/HandoverList";
import InvoiceDetailsScreen from "../screens/Invoice/InvoiceDetailsScreen";
import InvoiceList from "../screens/Invoice/InvoiceList";
import Notifications from "../screens/Notifications";
import ProfileScreen from "../screens/ProfileScreen";
import ProjectScreen from "../screens/Project/ProjectScreen";
import ReferralForm from "../screens/Refer/ReferralForm";
import ReferralList from "../screens/Refer/ReferralList";
import ServiceScreen from "../screens/ServiceScreen";
import SplashPage from "../screens/SplashPage";
import SplashScreen from "../screens/SplashScreen";
import SupportScreen from "../screens/SupportScreen";
import TdsScreen from "../screens/TdsScreen";
import UnitDetailList from "../screens/UnitDetail/UnitDetailList";
import UnitDetailScreen from "../screens/UnitDetail/UnitDetailScreen";
import VisitScreen from "../screens/VisitScreen";

  
  
const Stack = createNativeStackNavigator<RootStackParamList>();
  
const AppNavigator = () => {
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
        <Stack.Screen
          name="DocumentDetailList"
          component={DocumentDetailList}
        />
        <Stack.Screen name="InvoiceList" component={InvoiceList} />
        <Stack.Screen
          name="InvoiceDetailsScreen"
          component={InvoiceDetailsScreen}
        />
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

  export default AppNavigator;