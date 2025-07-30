import { createDrawerNavigator } from "@react-navigation/drawer";
import CustomDrawerContent from "./CustomDrawerContent";
import BottomTabNavigator from "../bottomNavigator/BottomTabNavigator";
import InvoiceList from "../screens/Invoice/InvoiceList";
import { useRoute } from "@react-navigation/native";

const Drawer = createDrawerNavigator();
const DrawerNavigator = () => {
  const route = useRoute();
  const params = route.params as { screen?: string } | undefined;
  
  return (
    <Drawer.Navigator
      initialRouteName="Bottom"
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'right',
        drawerInactiveBackgroundColor: 'transparent',
        drawerType: 'front', // try 'back' or 'slide'
        overlayColor: 'transparent', // helps sometimes
      }}>
      <Drawer.Screen 
        name="Bottom" 
        component={BottomTabNavigator}
        initialParams={params}
      />
      <Drawer.Screen name="InvoiceList" component={InvoiceList} />
    </Drawer.Navigator>
  );
};
export default DrawerNavigator;