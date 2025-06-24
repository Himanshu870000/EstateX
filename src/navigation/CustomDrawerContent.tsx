import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';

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
    { label: 'Let’s Talk', icon: 'call-outline', screen: 'ContactUs' },
  ];

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icon name="person-circle-outline" size={50} color="#1a73e8" />
        <View style={{ flex: 1 }}>
          <Text style={styles.username}>Aman Gupta</Text>
          <TouchableOpacity onPress={() => props.navigation.navigate('ProfileScreen')}>
            <Text style={styles.viewProfile}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => props.navigation.navigate(item.screen)}
          >
            <Icon name={item.icon} size={20} color="#333" />
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}

        {/* Logout (same style as other items) */}
        <TouchableOpacity style={styles.menuItem} onPress={() => console.log('Logout')}>
          <Icon name="log-out-outline" size={20} color="#333" />
          <Text style={styles.menuLabel}>Logout</Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    flexGrow: 1,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  viewProfile: {
    fontSize: 13,
    color: '#1a73e8',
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
    paddingVertical: 12,
    gap: 14,
  },
  menuLabel: {
    fontSize: 14,
    color: '#333',
  },
});
