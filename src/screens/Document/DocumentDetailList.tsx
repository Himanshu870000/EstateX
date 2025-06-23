import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useNavigation } from '@react-navigation/native';

const TABS = ['My Documents', 'Property Documents'];

const DocumentDetailList = () => {
  const [activeTab, setActiveTab] = useState('My Documents');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const myDocuments = [
    'Booking Form',
    'Invoice Copy',
    'Receipts',
    'Agreement of Sale',
    'Sale Deed',
    'Handover & Possession Letter',
    'Sale Deed Acknowledgement',
    'Tripartite Agreement',
    'Builder NOC',
  ];

  const propertyDocuments = ['Approved Building Plan', 'Floor Plan'];

  const documents = activeTab === 'My Documents' ? myDocuments : propertyDocuments;

  return (
    <View style={styles.container}>
      {/* Back Button Row */}
      <View style={styles.backRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#000" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      {/* Title Below Back */}
      <Text style={styles.headerTitle}>Ramky One Odyssey</Text>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={styles.tabItem}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
            {activeTab === tab && <View style={styles.underline} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Document List */}
      <ScrollView contentContainerStyle={styles.list}>
        {documents.map((item, index) => (
          <TouchableOpacity key={index} style={styles.itemRow}>
            <Text style={styles.itemText}>{item}</Text>
            <Image
              source={require('../../assets/eyeicon.png')} // Replace with your icon
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  backRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E2E2',
    paddingHorizontal: 16,
  },
  tabItem: {
    marginRight: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    color: '#888',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '600',
  },
  underline: {
    marginTop: 4,
    height: 2,
    backgroundColor: '#000',
    width: '100%',
  },
  list: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.6,
    borderBottomColor: '#EAEAEA',
  },
  itemText: {
    fontSize: 15,
    color: '#000',
  },
  eyeIcon: {
    width: 20,
    height: 20,
    tintColor: '#000',
  },
});

export default DocumentDetailList;
