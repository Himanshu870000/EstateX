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
            <BaseText style={styles.heading}>
                How to pay TDS through challan 26QB online?
            </BaseText>

            <BaseText style={styles.paragraph}>
                At Ramky Estates, we guide you through the TDS payment process. Visit
                the TIN NSDL website, fill in your property details, your & Estate
                information, buyer and seller details, and the TDS amount. Complete the
                payment using net banking or debit card, and download the acknowledgment
                receipt for your records.
            </BaseText>

            <BaseText style={styles.paragraph}>Here are the detailed steps to be followed:</BaseText>

            <TouchableOpacity onPress={openWebsite}>
                <BaseText style={[styles.linkLabel, styles.boldBaseText]}>
                    Website Link:{' '}
                    <BaseText style={styles.linkUrl}>
                        https://www.incometax.gov.in/iec/foportal/
                    </BaseText>
                </BaseText>
            </TouchableOpacity>

            <Card>
                <Step
                    number={1}
                    description="Log in to your account on the Income Tax e-filing portal. Select e-File > click on e-Pay Tax from the dropdown."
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
                <BaseText style={styles.boldBaseText}>Step {number}:</BaseText> {description}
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
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#222',
        marginTop:50
    },
    paragraph: {
        fontSize: 14,
        color: '#444',
        lineHeight: 20,
        marginBottom: 10,
    },
    linkLabel: {
        fontSize: 14,
        color: '#222',
        marginBottom: 14,
    },
    linkUrl: {
        fontSize: 14,
        color: '#217AFF',
        textDecorationLine: 'none',
    },
    boldBaseText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#222',
    },
    stepBaseText: {
        fontSize: 14,
        color: '#444',
        lineHeight: 22,
        flexShrink: 1,
    },
});
