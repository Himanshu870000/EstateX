import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BackButton from '../ReusableComponents/BackButton';

const ApplicantDetailsScreen = () => {

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={{ flex: 1 }}>
      <BackButton onPress={() => navigation.goBack()} />

      <ScrollView style={styles.container}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('../assets/user.png')} // Replace with your avatar icon
              style={styles.avatar}
            />
          </View>
          <View>
            <Text style={styles.profileName}>Ayush Mehta</Text>
            <Text style={styles.profileRole}>First Applicant</Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <InfoRow label="Date of Birth:" value="23-10-1994" />
          <InfoRow label="Mobile Number:" value="9876543210" />
          <InfoRow label="Email ID:" value="ayush@gmail.com" />
          <InfoRow label="Aadhaar Number:" value="9801 8989 1234 7819" />
          <InfoRow label="Pan Number:" value="AXD09382673" />
        </View>
      </ScrollView>
    </View>
  );
};

// Reusable InfoRow Component
const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backText: {
    fontSize: 16,
    marginLeft: 6,
    color: '#000',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginTop: 70
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  profileRole: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 24,
  },
  infoRow: {
    marginBottom: 12,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#000',
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    color: '#444',
  },
});

export default ApplicantDetailsScreen;
