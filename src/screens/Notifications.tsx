import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseText from '../components/Common/BaseText';

const notifications = [
  {
    id: '1',
    section: 'Today',
    title: 'New Property Just Listed!',
    message: 'A 3BHK villa in Whitefield just hit the market—₹1.2 Cr · 2,100 sq.ft. · Garden facing.',
    time: 'Today, 10:00 AM',
  },
  {
    id: '2',
    section: 'Yesterday',
    title: 'New Property Just Listed!',
    message: 'A 3BHK villa in Whitefield just hit the market—₹1.2 Cr · 2,100 sq.ft. · Garden facing.',
    time: '13 Apr, 2025, 10:00 PM',
  },
];

const Notifications = ({ navigation }) => {
  const groupedData = notifications.reduce((acc, item) => {
    acc[item.section] = acc[item.section] || [];
    acc[item.section].push(item);
    return acc;
  }, {});

  return (
    <ScrollView style={styles.container}>
      {/* Back header */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backRow}
      >
        <Ionicons name="chevron-back" size={22} color="#000" />
        <BaseText style={styles.backBaseText}>Back</BaseText>
      </TouchableOpacity>

      <BaseText style={styles.header}>Notifications</BaseText>

      {/* Sections */}
      {Object.entries(groupedData).map(([section, items]) => (
        <View key={section} style={{ marginTop: 16 }}>
          <BaseText style={styles.sectionTitle}>{section}</BaseText>
          {items.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.iconCircle}>
                <Ionicons name="notifications-outline" size={18} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <BaseText style={styles.title}>{item.title}</BaseText>
                <BaseText style={styles.message} numberOfLines={2}>
                  {item.message}
                </BaseText>
                <BaseText style={styles.time}>{item.time}</BaseText>
              </View>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
};

export default Notifications;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
    padding: 16,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBaseText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 4,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  sectionTitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
    marginTop: 6,
    paddingLeft: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    padding: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  iconCircle: {
    width: 34,
    height: 34,
    backgroundColor: '#003F8F',
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  message: {
    fontSize: 13,
    color: '#444',
    marginTop: 4,
  },
  time: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
  },
});
