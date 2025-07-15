import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Dropdown from '../ReusableComponents/DropDown';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import BackButton from '../ReusableComponents/BackButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

const ContactUs = () => {
  const [selectedProject, setSelectedProject] = useState('Ramky One Odyssey');

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const projectOptions = ['Ramky One Odyssey', 'Ramky One Karnival'];

  const handlePressonGoogle = () => {
    const url = 'https://maps.google.com/?q=Ramky+Grandiose+Gachibowli';
    Linking.openURL(url).catch(err => console.error("Couldn't load map", err));
  };

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.heading}>
          <BaseTextBold style={styles.header}>Let's Talk</BaseTextBold>
          <BaseText style={styles.subBaseText}>
            Need to get in touch with us?
          </BaseText>
        </View>

        {/* Dropdown */}
        <Dropdown
          options={projectOptions}
          selected={selectedProject}
          onSelect={setSelectedProject}
          style={styles.dropdownStyle}
          textStyle={styles.dropdownBaseText}
        />

        <Card>
          <View style={styles.row}>
            <Imagepath.LOCATION_SVG />
            <BaseTextBold style={styles.cardTitle}>
              {' '}
              Property Address
            </BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad -
            500 032.
          </BaseText>
          <TouchableOpacity onPress={handlePressonGoogle} style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Open Location on Maps</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
          </TouchableOpacity>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.EMAIL_SVG width={40} height={40} />
            <BaseTextBold style={styles.cardTitle}> Email</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            customer.support@ramky.com
          </BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Email Us</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.CALL_SVG width={40} height={40} />
            <BaseTextBold style={styles.cardTitle}> CRM Contact</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            Sai Krishna: +91 9100434848
          </BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Call Us</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.LOCATION_SVG />
            <BaseTextBold style={styles.cardTitle}>
              {' '}
              Corporate Address
            </BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad –
            500 032.
          </BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Open Location on Maps</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

export default ContactUs;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    paddingHorizontal: 16,
  },
  heading: {
    marginBottom: 16,
    paddingHorizontal: 4,
    marginTop: 70,
  },
  header: {
    fontSize: RFValue(20),
  },
  subBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginBottom: 20,
  },
  dropdownStyle: {
    backgroundColor: GlobalStyles.colors.White,
    marginBottom: 20,
  },
  dropdownBaseText: {
    fontSize: RFValue(16),
    color: GlobalStyles.colors.Black,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  rowEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  cardTitle: {
    fontSize: RFValue(16),
  },
  cardBaseText: {
    fontSize: RFValue(14),
    color: GlobalStyles.colors.Dark_Grey,
    marginVertical: 4,
  },
  cardLink: {
    fontSize: RFValue(15),
    fontWeight: '500',
  },
});
