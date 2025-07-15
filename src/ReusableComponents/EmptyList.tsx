// components/EmptyList.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SvgProps } from 'react-native-svg';

interface EmptyListProps {
  title: string;
  description: string;
  SvgIcon: React.FC<SvgProps>; // Pass SVG component directly
}

const EmptyList: React.FC<EmptyListProps> = ({ title, description, SvgIcon }) => {
  return (
    <View style={styles.container}>
      <SvgIcon width={80} height={80} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
};

export default EmptyList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
