import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Platform } from 'react-native';
import { BlurView } from '@react-native-community/blur';

const CustomDrawerContent = () => {
  return (
    <View style={styles.container}>
      <BlurView
        style={styles.blurContainer}
        blurType="light"
        blurAmount={20}
        reducedTransparencyFallbackColor="rgba(255, 255, 255, 0.15)"
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.profileSection}>
        
            <Text style={styles.name}>Aman Gupta</Text>
            <Text style={styles.profileLink}>View Profile</Text>
          </View>

          <Text style={styles.item}>Dark Mode (Toggle)</Text>
          <Text style={styles.item}>Documents</Text>
          <Text style={styles.item}>Invoices</Text>
          <Text style={styles.item}>How to pay TDS</Text>
          <Text style={styles.item}>Support</Text>
          <Text style={styles.item}>Referrals</Text>
          <Text style={styles.item}>Chat with us</Text>
          <Text style={styles.item}>Who we are</Text>
          <Text style={styles.item}>FAQ</Text>
          <Text style={styles.item}>Let’s Talk</Text>
          <Text style={styles.item}>Logout</Text>
        </ScrollView>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00000040', // Optional fallback
  },
  blurContainer: {
    flex: 1,
    backgroundColor: Platform.OS === 'android' ? 'rgba(255,255,255,0.15)' : 'transparent',
    borderColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
  },
  content: {
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  profileLink: {
    fontSize: 14,
    color: '#007bff',
  },
  item: {
    fontSize: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
  },
});

export default CustomDrawerContent;
