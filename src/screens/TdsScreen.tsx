import React from 'react';
import {
    View,
    StyleSheet,
    Linking,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import Card from '../ReusableComponents/Card';
import Imagepath from '../Utils/imagepath';
import BackButton from '../ReusableComponents/BackButton';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseText from '../components/Common/BaseText';
import BaseTextBold from '../components/Common/BaseTextBold'
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
            

const TdsScreen: React.FC = () => {
    const openWebsite = () => {
        Linking.openURL('https://www.incometax.gov.in/iec/foportal/');
    };

      const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View>
              <BackButton onPress={() => navigation.goBack()} />
        
        <ScrollView contentContainerStyle={styles.container}>
            <BaseTextBold style={styles.heading}>
                How to pay TDS through challan 26QB online?
            </BaseTextBold>

            <BaseText style={styles.paragraph}>
                At Ramky Estates, we guide you through the TDS payment process. Visit
                the TIN NSDL website, fill in your property details, your & Estate
                information, buyer and seller details, and the TDS amount. Complete the
                payment using net banking or debit card, and download the acknowledgment
                receipt for your records.Here are the detailed steps to be followed:
            </BaseText>

            <TouchableOpacity onPress={openWebsite}>
                <BaseTextBold style={[styles.linkLabel, styles.boldBaseText]}>
                    Website Link:{' '}
                    <BaseTextBold style={styles.linkUrl}>
                        https://www.incometax.gov.in/iec/foportal/
                    </BaseTextBold>
                </BaseTextBold>
            </TouchableOpacity>

            <Card>
                <Step
                    number={1}
                    description="Log in to your account on the Income Tax e-filing portal. Select e-File > click on e-Pay Tax from the dropdown as shown below"
                    ImageComponent={Imagepath.STEP1_SVG}
                />
                <Step number={2} ImageComponent={Imagepath.STEP2_SVG} />
                <Step number={3} ImageComponent={Imagepath.STEP3_SVG} />
                <Step number={4} ImageComponent={Imagepath.STEP4_SVG} />
                <Step number={5} ImageComponent={Imagepath.STEP5_SVG} />
                <Step number={6} ImageComponent={Imagepath.STEP6_SVG} />
                <Step number={7} ImageComponent={Imagepath.STEP7_SVG} />
            </Card>
        </ScrollView>
        </View>
    );
};

type StepProps = {
    number: number;
    description?: string;
    ImageComponent: React.FC;
};

const Step: React.FC<StepProps> = ({ number, description, ImageComponent }) => (
    <View style={{ marginBottom: 24 }}>
        {description && (
            <BaseText style={styles.stepBaseText}>
                <BaseTextBold style={styles.boldBaseText}>Step {number}:</BaseTextBold> {description}
            </BaseText>
        )}
        <View style={{ marginTop: 10 }}>
            <ImageComponent />
        </View>
    </View>
);

export default TdsScreen;

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 24,
        backgroundColor:GlobalStyles.colors.Light_Grey
    },
    heading: {
        fontSize: RFValue(20),
        marginBottom: 12,
        marginTop:70
    },
    paragraph: {
        fontSize: RFValue(14),
        color: GlobalStyles.colors.Dark_Grey,
        lineHeight: 20,
        marginBottom: 10,
    },
    linkLabel: {
        fontSize: RFValue(14),
        color: GlobalStyles.colors.Gray,
        marginBottom: 14,
    },
    linkUrl: {
        fontSize: RFValue(13),
        color: GlobalStyles.colors.Light_blue,
        textDecorationLine: 'none',
    },
    boldBaseText: {
        fontSize: RFValue(14),
    },
    stepBaseText: {
        fontSize: RFValue(14),
        lineHeight: 22,
        flexShrink: 1,
        color: GlobalStyles.colors.Dark_Grey
    },
});
