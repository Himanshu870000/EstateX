import React, {useContext} from 'react';
import {View, Image, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import SmartImage from '../components/Common/SmartImage';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';
import Imagepath from '../Utils/imagepath';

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
  // console.log('image ---> ', image);
  // console.log('image ---> ', image);
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      <View style={styles.imageWrapper}>
        <SmartImage
          source={image?.uri || ''}
          style={styles.cardImage}
          showLoader={true}
          useDataUrl={false}
          onLoad={() => {
            // console.log('Booking card image loaded successfully:', title)
          }}
          onError={error =>
            console.error('Booking card image failed to load:', title, error)
          }
        />
      </View>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <View style={styles.cardContent}>
          <BaseTextBold style={styles.cardTitle}>{title}</BaseTextBold>
          <BaseText numberOfLines={2} style={styles.cardSubtitle}>
            {subtitle?.replace(/,\s*/g, ',  ')}
          </BaseText>
        </View>
        <TouchableOpacity style={styles.iconContainer} onPress={onPress}>
          <Imagepath.RightArrW height={33} width={33} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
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
      color: colors.text1,
    },
    cardSubtitle: {
      fontSize: RFValue(12),
      color: colors.text3,
      lineHeight: 20,
    },
    iconContainer: {
      position: 'absolute',
      bottom: 20,
      right: 20,
      borderRadius: 50,
    },
  });

export default BookingCard;
