import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Dropdown from '../ReusableComponents/DropDown';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';

const ContactUs = () => {
  const [selectedProject, setSelectedProject] = useState('Ramky One Odyssey');

  const projectOptions = [
    'Ramky One Odyssey',
    'Ramky One Karnival',
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.heading}>
          <Text style={styles.header}>Let's Talk</Text>
          <Text style={styles.subText}>Need to get in touch with us?</Text>
        </View>

        {/* Dropdown */}
        <Dropdown
          options={projectOptions}
          selected={selectedProject}
          onSelect={setSelectedProject}
          style={styles.dropdownStyle}
          textStyle={styles.dropdownText}
        />


        <Card>
          <View style={styles.row}>
            <Imagepath.LOCATION_SVG />
            <Text style={styles.cardTitle}> Property Address</Text>
          </View>
          <Text style={styles.cardText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad - 500 032.
          </Text>
          <View style={styles.rowEnd}>
            <Text style={styles.cardLink}>Open Location on Maps</Text>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.EMAIL_SVG width={40} height={40} />
            <Text style={styles.cardTitle}> Email</Text>
          </View>
          <Text style={styles.cardText}>customer.support@ramky.com</Text>
          <View style={styles.rowEnd}>
            <Text style={styles.cardLink}>Email Us</Text>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.CALL_SVG width={40} height={40}/>
            <Text style={styles.cardTitle}> CRM Contact</Text>
          </View>
          <Text style={styles.cardText}>Sai Krishna: +91 9100434848</Text>
          <View style={styles.rowEnd}>
            <Text style={styles.cardLink}>Call Us</Text>
            <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25}/>
          </View>
        </Card>

        <Card>
          <View style={styles.row}>
            <Imagepath.LOCATION_SVG />
            <Text style={styles.cardTitle}> Corporate Address</Text>
          </View>
          <Text style={styles.cardText}>
            9th Floor, Ramky Grandiose, Ramky Towers, Gachibowli, Hyderabad – 500 032.
          </Text>
          <View style={styles.rowEnd}>
            <Text style={styles.cardLink}>Open Location on Maps</Text>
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
    marginTop:20
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
  },
  dropdownStyle: {
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  dropdownText: {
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
    fontSize: 16,
    fontWeight: '600',
  },
  cardText: {
    fontSize: 14,
    color: '#333',
    marginVertical: 4,
  },
  cardLink: {
    fontSize: 15,
    fontWeight: '500'
  },
});
