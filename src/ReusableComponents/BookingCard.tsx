import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import SmartImage from '../components/Common/SmartImage';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';

type BookingCardProps = {
  id: string;
  title: string;
  subtitle: string;
  image: any;
  onPress: () => void;
};

const BookingCard: React.FC<BookingCardProps> = ({
  id,
  title,
  subtitle,
  image,
  onPress,
}) => {
  console.log('image ---> ', image);
  console.log('image ---> ', image);
  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      <View style={styles.imageWrapper}>
        <SmartImage
          source={image?.uri || ''}
          style={styles.cardImage}
          showLoader={true}
          useDataUrl={false}
          onLoad={() => console.log('Booking card image loaded successfully:', title)}
          onError={(error) => console.error('Booking card image failed to load:', title, error)}
        />
      </View>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <View style={styles.cardContent}>
          <BaseTextBold style={styles.cardTitle}>{title}</BaseTextBold>
          <BaseText style={styles.cardSubtitle}>{subtitle}</BaseText>
        </View>
        <TouchableOpacity style={styles.iconContainer} onPress={onPress}>
          <Icon name="arrow-forward-circle" size={28} color="#01458f" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: GlobalStyles.colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
    position: 'relative',
    marginHorizontal: '3%',
  },
  imageWrapper: {
    padding: 15,
    paddingBottom: 0,
  },
  cardImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    borderWidth: 0.2,
  },
  cardContent: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 20,
  },
  cardTitle: {
    fontSize: RFValue(12),
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: RFValue(12),
    color: GlobalStyles.colors.Dark_Grey,
  },
  iconContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
});

export default BookingCard;
