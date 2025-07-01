import { createDrawerNavigator } from "@react-navigation/drawer";
import CustomDrawerContent from "./CustomDrawerContent";
import BottomTabNavigator from "../bottomNavigator/BottomTabNavigator";
import InvoiceList from "../screens/Invoice/InvoiceList";

  
  
  const Drawer = createDrawerNavigator();
  const DrawerNavigator = () => {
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
        <Drawer.Screen name="Bottom" component={BottomTabNavigator} />
        <Drawer.Screen name="InvoiceList" component={InvoiceList} />
      </Drawer.Navigator>
    );
  };
  export default DrawerNavigator;