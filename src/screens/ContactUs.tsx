import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import Dropdown from '../ReusableComponents/DropDown';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import BackButton from '../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";

const ContactUs = () => {
  const [selectedProject, setSelectedProject] = useState('Ramky One Odyssey');

   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const projectOptions = [
    'Ramky One Odyssey',
    'Ramky One Karnival',
  ];

  return (
    <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.heading}>
          <BaseTextBold style={styles.header}>Let's Talk</BaseTextBold>
          <BaseText style={styles.subBaseText}>Need to get in touch with us?</BaseText>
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
            <BaseTextBold style={styles.cardTitle}> Property Address</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad - 500 032.
          </BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Open Location on Maps</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.EMAIL_SVG width={40} height={40} />
            <BaseTextBold style={styles.cardTitle}> Email</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>customer.support@ramky.com</BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Email Us</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.CALL_SVG width={40} height={40}/>
            <BaseTextBold style={styles.cardTitle}> CRM Contact</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>Sai Krishna: +91 9100434848</BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Call Us</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.LOCATION_SVG />
            <BaseTextBold style={styles.cardTitle}> Corporate Address</BaseTextBold>
          </View>
          <BaseText style={styles.cardBaseText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad – 500 032.
          </BaseText>
          <View style={styles.rowEnd}>
            <BaseText style={styles.cardLink}>Open Location on Maps</BaseText>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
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
    backgroundColor: '#F9F9F9',
    paddingHorizontal: 16,
  },
  heading: {
    marginBottom: 16,
    paddingHorizontal: 4,
    marginTop:70
  },
  header: {
    fontSize: 20,
  },
  subBaseText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
  },
  dropdownStyle: {
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  dropdownBaseText: {
    fontSize: 16,
    color: '#000',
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
    gap:10
  },
  cardTitle: {
    fontSize: 16
  },
  cardBaseText: {
    fontSize: 14,
    color: '#333',
    marginVertical: 4,
  },
  cardLink: {
    fontSize: 15,
    fontWeight: '500'
  },
});
