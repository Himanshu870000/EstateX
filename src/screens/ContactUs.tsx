import React, {useEffect, useState, useMemo, useContext} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  AppState,
} from 'react-native';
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
import {useAppDispatch} from './SplashScreen';
import {getLetsTalk} from '../redux/Slices/authSlice/thunk';
import {useSelector} from 'react-redux';
import FilterDropdown from '../ReusableComponents/FilterDropdown';
import CustomLoader from '../components/Common/CustomLoader';
import EmptyList from '../ReusableComponents/EmptyList';
import {ThemeContext} from '../theme/ThemeProvider';

const ContactUs = () => {
  const [selectedProject, setSelectedProject] = useState('');
  const [contacts, setContacts] = useState([]);
  const {userInfo, letsTalkData, letsTalkLoading, letsTalkError} = useSelector(
    (state: AppState) => state?.user,
  );
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const dispatch = useAppDispatch();

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handlePressonGoogle = () => {
    const url = 'https://maps.google.com/?q=Ramky+Grandiose+Gachibowli';
    Linking.openURL(url).catch(err => console.error("Couldn't load map", err));
  };
  useEffect(() => {
    if (userInfo?.customerData?.matchedUser?.Email) {
      dispatch(
        getLetsTalk({userEmail: userInfo.customerData.matchedUser.Email}),
      );
    }
  }, [dispatch, userInfo]);

  const projectNames = useMemo(() => {
    return letsTalkData?.projects?.map((p: any) => p.project_name) || [];
  }, [letsTalkData]);

  useEffect(() => {
    if (projectNames.length) {
      if (!selectedProject) {
        setSelectedProject(projectNames[0]);
      }
      const selected = letsTalkData.projects.find(
        (p: any) => p.project_name === (selectedProject || projectNames[0]),
      );
      setContacts(selected?.property || []);
    }
  }, [letsTalkData, selectedProject, projectNames]);

  const onSelectProject = (projName: string) => {
    setSelectedProject(projName);
    if (letsTalkData?.projects) {
      const selected = letsTalkData.projects.find(
        (p: any) => p.project_name === projName,
      );
      setContacts(selected?.property || []);
    }
  };
  // console.log('projectNames', projectNames);

  return (
    <View style={styles.container}>
      <CustomLoader visible={letsTalkLoading} />
      {letsTalkError && (
        <BaseText
          style={{color: 'red', textAlign: 'center', marginVertical: 10}}>
          {letsTalkError}
        </BaseText>
      )}
      <BackButton onPress={() => navigation.goBack()} />

      {!letsTalkLoading && (
        <>
          {contacts && contacts.length > 0 ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Header */}
              <View style={styles.heading}>
                <BaseTextBold style={styles.header}>Let's Talk</BaseTextBold>
                <BaseText style={styles.subBaseText}>
                  Need to get in touch with us?
                </BaseText>
              </View>

              <FilterDropdown
                isIconRight={true}
                style={styles.dropdownStyle}
                options={projectNames}
                selected={selectedProject}
                onSelect={onSelectProject}
              />

              {contacts &&
                contacts?.map((item: any, index: number) => (
                  <Card key={index}>
                    <View style={styles.row}>
                      {item?.type === 'Email' && (
                        <Imagepath.EMAIL_SVG width={40} height={40} />
                      )}
                      {item?.type === 'CRM Contact' && (
                        <Imagepath.CALL_SVG width={40} height={40} />
                      )}
                      {item?.type?.toLowerCase().includes('address') && (
                        <Imagepath.LOCATION_SVG width={40} height={40} />
                      )}

                      <BaseTextBold style={styles.cardTitle}>
                        {' '}
                        {item?.type}
                      </BaseTextBold>
                    </View>

                    <BaseText style={styles.cardBaseText}>
                      {item?.value}
                    </BaseText>

                    <TouchableOpacity
                      onPress={() => Linking.openURL(item?.action_url)}
                      style={styles.rowEnd}>
                      <BaseText style={styles.cardLink}>
                        {item?.action_label}
                      </BaseText>
                      <Imagepath.RightArrW width={25} height={25} />
                    </TouchableOpacity>
                  </Card>
                ))}
            </ScrollView>
          ) : (
            <EmptyList
              title="No Contact Information Available"
              description="We're sorry, but there's currently no contact info for this property."
              SvgIcon={Imagepath.Talk}
            />
          )}
        </>
      )}
    </View>
  );
};

export default ContactUs;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.Light_Grey,
      paddingHorizontal: 16,
    },
    heading: {
      marginBottom: 16,
      paddingHorizontal: 4,
      marginTop: 55,
    },
    header: {
      fontSize: RFValue(16),
      color: colors.text1,
    },
    subBaseText: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginBottom: 10,
    },
    dropdownStyle: {
      backgroundColor: colors.bgcard,
      borderColor: colors.BorderColor,
      borderWidth: 1,
      // marginBottom: 20,
      height: 60,
    },
    dropdownBaseText: {
      fontSize: RFValue(14),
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
      fontSize: RFValue(14),
      color: colors.text1,
    },
    cardBaseText: {
      fontSize: RFValue(12),
      color: colors.text3,
      marginVertical: 4,
    },
    cardLink: {
      fontSize: RFValue(13),
      fontWeight: '500',
      color: colors.text3,
    },
  });
