import React, {useContext, useEffect} from 'react';
import {View, StyleSheet, ScrollView, AppState, Image} from 'react-native';
import Imagepath from '../../Utils/imagepath';
import BackButton from '../../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/type';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import SmartImage from '../../components/Common/SmartImage';
import {ThemeContext} from '../../theme/ThemeProvider';

const BlogScreen = ({route}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const blogData = route?.params;
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-GB', { month: 'long' });
    const year = date.getFullYear();
    return `${day} ${month}, ${year}`; // Adds a comma after the month
  };
  
  // console.log(blogData?.blogData?.image_url);

  return (
    <View style={{backgroundColor: colors.background, flex: 1}}>
      <ScrollView contentContainerStyle={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
        <View style={styles.imageContainer}>
          <SmartImage
            source={blogData?.blogData?.image_url || ''}
            style={styles.image}
            showLoader={true}
            useDataUrl={false}
            onLoad={() => {
              // console.log('Blog detail image loaded successfully')
            }}
            onError={error =>
              console.error('Blog detail image failed to load:', error)
            }
          />
        </View>

        <View style={styles.titleRow}>
          <BaseText style={styles.title}>{blogData?.blogData?.title}</BaseText>
          <BaseText style={styles.date}>
            {formatDate(blogData?.blogData?.createdDate)}
          </BaseText>
        </View>

        <BaseTextBold style={styles.subtitle}>
          {blogData?.blogData?.subtitle}
        </BaseTextBold>

        <View style={styles.logoSection}>
          <Imagepath.RAMKYDARK width={35} height={35} />
          <BaseText style={styles.author}>{blogData?.blogData?.brand}</BaseText>
        </View>

        <BaseText style={styles.content}>
          {blogData?.blogData?.description}
        </BaseText>
      </ScrollView>
    </View>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      padding: 16,
      backgroundColor: colors.Light_Grey,
    },
    imageContainer: {
      alignItems: 'center',
      marginTop: '20%',
    },

    image: {
      width: '100%',
      height: 230,
      borderRadius: 12,
    },
    title: {
      fontSize: RFValue(11),
      color: colors.text1,
    },
    date: {
      color: colors.text3,
      marginVertical: 4,
      fontSize: RFValue(11),
    },
    subtitle: {
      fontSize: RFValue(22),
      marginBottom: 12,
      color: colors.text1,
    },
    logoSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12,
    },
    author: {
      marginHorizontal: 8,
      fontSize: RFValue(13),
      right: 10,
      color: colors.text1,
    },
    content: {
      fontSize: RFValue(14),
      lineHeight: 20,
      marginBottom: 20,
      color: colors.text3,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    views: {
      marginLeft: 6,
      fontSize: RFValue(13),
      color: GlobalStyles.colors.Gray,
      right: 80,
    },
    socialIcons: {
      flexDirection: 'row',
      gap: 12,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
  });

export default BlogScreen;
