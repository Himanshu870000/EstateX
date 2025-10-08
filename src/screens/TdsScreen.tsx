/* eslint-disable react/no-unstable-nested-components */
import React, {useContext} from 'react';
import {
  View,
  StyleSheet,
  Linking,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import BackButton from '../ReusableComponents/BackButton';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../navigation/type';
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';
type StepProps = {
  number: number;
  description?: string;
  ImageComponent: React.FC;
  subTitle: string;
};

const TdsScreen: React.FC = () => {
  const openWebsite = () => {
    Linking.openURL('https://www.incometax.gov.in/iec/foportal/');
  };

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);

  const Step: React.FC<StepProps> = ({
    number,
    description,
    ImageComponent,
    subTitle,
  }) => (
    <View style={{marginBottom: 24}}>
      {description && (
        <BaseText style={styles.stepBaseText}>
          <BaseTextBold style={styles.boldBaseText}>
            Step {number} :
          </BaseTextBold>{' '}
          <BaseTextBold style={[styles.boldBaseText, styles.prop]}>
            {subTitle}
          </BaseTextBold>
          {'\n'}
          {description}
        </BaseText>
      )}
      <View style={{marginTop: 10}}>
        <ImageComponent />
      </View>
    </View>
  );

  return (
    <View style={styles.container1}>
      <BackButton onPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.container}>
        <BaseTextBold style={styles.heading}>
          How to pay TDS through challan 26QB online?
        </BaseTextBold>

        <BaseText style={styles.paragraph}>
          At Ramky Estates, we guide you through the TDS payment process. Visit
          the TIN NSDL website, fill in your property details, your & Estate
          information, buyer and seller details, and the TDS amount. Complete
          the payment using net banking or debit card, and download the
          acknowledgment receipt for your records.Here are the detailed steps to
          be followed:
        </BaseText>

        <View style={styles.stepContainer}>
          <BaseTextBold style={[styles.linkLabel, styles.boldBaseText]}>
            Website Link:{'  '}
          </BaseTextBold>
          <TouchableOpacity onPress={openWebsite}>
            <BaseText style={styles.linkUrl}>
              https://www.incometax.gov.in/iec/foportal/
            </BaseText>
          </TouchableOpacity>
        </View>

        <Card>
          <Step
            number={1}
            subTitle="Login and Navigate to e-Pay Tax"
            description="Log in to your account on the Income Tax e-filing portal. Select e-File > click on e-Pay Tax from the dropdown as shown below"
            ImageComponent={Imagepath.STEP1_SVG}
          />
          <Step
            number={2}
            subTitle="Initiate New Payment"
            description="Click on ‘+ New Payment’"
            ImageComponent={Imagepath.STEP2_SVG}
          />
          <Step
            number={3}
            subTitle="Proceed with 26QB"
            description="Click on the proceed button on the tab ‘26QB- TDS on Property’ as highlighted below"
            ImageComponent={Imagepath.STEP3_SVG}
          />
          <View style={{paddingBottom: 20}}>
            <BaseText style={styles.stepBaseText}>
              <BaseTextBold style={styles.stepBaseText}>Note:</BaseTextBold> In
              the next few steps, you will have to add the following details:
            </BaseText>

            <View style={{paddingLeft: 10}}>
              <BaseText style={styles.stepBaseText}>
                • Add Buyer's Details
              </BaseText>
              <BaseText style={styles.stepBaseText}>
                • Add Seller's Details
              </BaseText>
              <BaseText style={styles.stepBaseText}>
                • Add Property Transferred Details
              </BaseText>
              <BaseText style={styles.stepBaseText}>
                • Add Payment Details
              </BaseText>
            </View>
          </View>
          <View>
            <Step
              number={4}
              subTitle="Add buyer’s details"
              description="All your details will be auto-filled, but you can also change them if needed. After entering the details, click on ‘Continue’"
              ImageComponent={Imagepath.STEP4_SVG}
            />
          </View>
          <Step
            number={5}
            subTitle="Add buyer’s details"
            description="Add all the details of the Seller like their PAN, address"
            ImageComponent={Imagepath.STEP5_SVG}
          />
          <Step
            number={6}
            subTitle="Add buyer’s details"
            description="Add all the property details like type, address and also the sale details like date of agreement, value etc. The tax amount will be calculated automatically. Once done, click on 'continue'"
            ImageComponent={Imagepath.STEP6_SVG}
          />
          <Step
            number={7}
            subTitle="Add buyer’s details"
            description="Select the payment mode and proceed to complete the payment. Once the payment is done, a challan will be generated."
            ImageComponent={Imagepath.STEP7_SVG}
          />
        </Card>
      </ScrollView>
    </View>
  );
};

export default TdsScreen;

const style = (colors: any) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingBottom: 24,
      backgroundColor: colors.background,
    },
    container1: {
      backgroundColor: colors.background,
    },
    heading: {
      fontSize: RFValue(18),
      marginBottom: 12,
      marginTop: Platform.OS === 'ios' ? '15%' : '10%',
      color: colors.text1,
      fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    },
    paragraph: {
      fontSize: RFValue(13),
      color: colors.text3,
      lineHeight: 20,
      marginBottom: 10,
    },
    linkLabel: {
      fontSize: RFValue(12),
      color: colors.text3,
    },
    linkUrl: {
      fontSize: RFValue(11),
      color: GlobalStyles.colors.Light_blue,
      textDecorationLine: 'none',
    },
    boldBaseText: {
      fontSize: RFValue(12),
      color: colors.text1,
    },
    stepBaseText: {
      fontSize: RFValue(13),
      lineHeight: 22,
      flexShrink: 1,
      color: colors.text4,
    },
    stepContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    prop: {
      paddingRight: 10,
    },
  });
