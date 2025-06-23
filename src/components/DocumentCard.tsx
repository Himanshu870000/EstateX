import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

const DocumentCard = ({ title, subtitle, onPress }) => {
  return (
    <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <TouchableOpacity onPress={onPress} style={styles.viewDetails}>
          <Text style={styles.viewText}>View details</Text>
         <FontAwesome5 name="chevron-right" size={16} color="#007AFF" style={styles.icon} />
        </TouchableOpacity>
      </View>

      <Image
        source={require('../assets/document.png')} // Replace with your image path
        style={styles.image}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 121,
  },
  textContainer: {
    zIndex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#000',
  },
  subtitle: {
    fontSize: 13,
    color: '#555',
    marginBottom: 10,
  },
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewText: {
    fontSize: 14,
    color: '#007AFF',
  },
  arrow: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 4,
  },
  image: {
    position: 'absolute',
    bottom: -8,
    right: 8,
    width: 104,
    height: 104,
  },
});

export default DocumentCard;
