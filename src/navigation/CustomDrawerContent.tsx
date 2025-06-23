// components/CustomDrawerContent.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';
import { BlurView } from '@react-native-community/blur';

const CustomDrawerContent = (props: any) => {
  const menuItems = [
    { label: 'Documents', icon: 'document-outline', screen: 'DocumentListScreen' },
    { label: 'Invoices', icon: 'file-tray-full-outline', screen: 'InvoiceList' },
    { label: 'How to pay TDS', icon: 'calculator-outline', screen: 'TdsScreen' },
    { label: 'Support', icon: 'help-buoy-outline', screen: 'SupportScreen' },
    { label: 'Referrals', icon: 'people-outline', screen: 'ReferralList' },
    { label: 'Chat with us', icon: 'chatbubbles-outline', screen: 'ChatScreen' },
    { label: 'Who we are', icon: 'information-circle-outline', screen: 'AboutUsScreen' },
    { label: 'FAQ', icon: 'help-circle-outline', screen: 'FaqScreen' },
    { label: 'Let’s Talk', icon: 'call-outline', screen: 'ContactScreen' },
  ];

  return (
        <DrawerContentScrollView {...props} contentContainerStyle={{ flexGrow: 1 }}>
          {/* Header */}
          <View style={styles.header}>
            <Icon name="person-circle-outline" size={60} color="#1a73e8" />
            <View>
              <Text style={styles.username}>Aman Gupta</Text>
              <TouchableOpacity onPress={() => props.navigation.navigate('ProfileScreen')}>
                <Text style={styles.viewProfile}>View Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Menu Items */}
          <ScrollView style={{ flex: 1 }}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={() => props.navigation.navigate(item.screen)}
              >
                <Icon name={item.icon} size={22} color="#333" />
                <Text style={styles.menuLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Logout */}
          <TouchableOpacity style={styles.menuItem} onPress={() => console.log('Logout')}>
            <Icon name="log-out-outline" size={22} color="#d00" />
            <Text style={[styles.menuLabel, { color: '#d00' }]}>Logout</Text>
          </TouchableOpacity>
        </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewProfile: {
    color: '#1a73e8',
    fontSize: 12,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  menuLabel: {
    fontSize: 14,
    color: '#333',
  },
});
