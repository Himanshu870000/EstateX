import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  AppState,
} from 'react-native';
import Dropdown from '../ReusableComponents/DropDown';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import BackButton from '../ReusableComponents/BackButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/type';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from 'react-native-responsive-fontsize';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import { useAppDispatch } from './SplashScreen';
import { getContact, getVisits } from '../redux/Slices/authSlice/thunk';
import { useSelector } from 'react-redux';
import FilterDropdown from '../ReusableComponents/FilterDropdown';

const ContactUs = () => {
  const [selectedProject, setSelectedProject] = useState('');
  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);
  const { userInfo, contact } = useSelector(
    (state: AppState) => state?.user,
  );


  const dispatch = useAppDispatch();

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const projectOptions = ['Ramky One Odyssey', 'Ramky One Karnival'];

  const handlePressonGoogle = () => {
    const url = 'https://maps.google.com/?q=Ramky+Grandiose+Gachibowli';
    Linking.openURL(url).catch(err => console.error("Couldn't load map", err));
  };
  useEffect(() => {
    dispatch(getContact({ userEmail: userInfo?.customerData?.matchedUser?.Email }));
  }, [])

  useEffect(() => {
    setProjectsArray()
  }, [])
  const setProjectsArray = () => {
    const dataDropDown = contact?.projects.map((item: any) => {
      return item?.project_name
    })
    setProjects(dataDropDown)
    dataDropDown && setSelectedProject(dataDropDown[0])
    const selected = contact?.projects?.find(
      (item: any) => item.project_name === dataDropDown[0]
    );
    setContacts(selected?.property || []);
  }

  const onSelectProject = (projName: string) => {
    setSelectedProject(projName);
    const selected = contact?.projects?.find(
      (item: any) => item.project_name === projName
    );
    setContacts(selected?.property || []);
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

        <FilterDropdown
          isIconRight={false}
          style={styles.dropdownStyle}
          options={projects}
          selected={selectedProject}
          onSelect={(projectName) => {
            onSelectProject(projectName)
          }}
        />

        { contacts && contacts?.map((item: any, index: number) => (
          <Card key={index}>
            <View style={styles.row}>
              {item?.type === 'Email' && <Imagepath.EMAIL_SVG width={40} height={40} />}
              {item?.type === 'CRM Contact' && <Imagepath.CALL_SVG width={40} height={40} />}
              {item?.type.includes('Address') && <Imagepath.LOCATION_SVG width={40} height={40} />}

              <BaseTextBold style={styles.cardTitle}> {item?.type}</BaseTextBold>
            </View>

            <BaseText style={styles.cardBaseText}>{item?.value}</BaseText>

            <TouchableOpacity
              onPress={() => Linking.openURL(item?.action_url)}
              style={styles.rowEnd}
            >
              <BaseText style={styles.cardLink}>{item?.action_label}</BaseText>
              <Imagepath.RIGHT_ARROW_CIRCLE_SVG width={25} height={25} />
            </TouchableOpacity>
          </Card>
        ))}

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
    // marginBottom: 20,
    height: 60,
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
