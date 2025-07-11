import React, { useState } from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import GlassmorphismEffect from '../../ReusableComponents/GlassmorphismEffect';
import Imagepath from '../../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import BaseText from '../Common/BaseText';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BackButton from '../../ReusableComponents/BackButton';
import BaseTextBold from '../Common/BaseTextBold';
import FilterDropdown from '../../ReusableComponents/FilterDropdown';

const ScheduleForm: React.FC = () => {
    const [showSuccess, setShowSuccess] = useState(false);
    const [showButton, setShowButton] = useState(true);
    const [selectedProject, setSelectedProject] = useState('All');

    const handleScheduleNow = () => {
        setShowSuccess(true);
        setShowButton(false);
    };

    const handleContinue = () => {
        setShowSuccess(false);
        setShowButton(true);
    };

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <ScrollView>
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <BackButton onPress={() => navigation.goBack()} />
            <View style={styles.container}>
                <BaseTextBold style={styles.heading}>Schedule a Visit</BaseTextBold>
                <BaseText style={styles.subHeading}>
                    Please select an appointment time that works{"\n"}better for you.
                </BaseText>

                <BaseText style={styles.label}>Select Property</BaseText>
                <FilterDropdown
                    style={styles.dropdown}
                     options={['Select -', 'Ramky ']}
                    selected={selectedProject}
                    onSelect={val => setSelectedProject(val)}
                    isIconRight={true}
                />
                {/* <View style={styles.inputContainer}>
                    <TextInput style={styles.input} placeholder="Select -" />
                    <View style={styles.iconWrapper}>
                        <Imagepath.DOWN_ARROW_SVG />
                    </View>
                </View> */}

                <BaseText style={styles.label}>Date of Visit</BaseText>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Select Date Of Visit"
                        editable={false}
                    />
                    <View style={styles.iconWrapper}>
                        <Imagepath.CALENDAR_SVg width={30} height={30} />
                    </View>
                </View>

                <BaseText style={styles.label}>Time of Visit</BaseText>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Select Time Of Visit"
                        editable={false}
                    />
                    <View style={styles.iconWrapper}>
                        <Imagepath.CLOCK_SVG />
                    </View>
                </View>

                <BaseText style={styles.label}>Visit Type</BaseText>
                <FilterDropdown
                    style={styles.dropdown}
                    options={['Select -', 'Ramky ']}
                    selected={selectedProject}
                    onSelect={val => setSelectedProject(val)}
                    isIconRight={true}
                />

                <BaseText style={styles.label}>Visit Details</BaseText>
                <TextInput
                    style={styles.input}
                    placeholder="Write the Purpose of your visit"
                />
            </View>

            {showButton && (
                <View>
                    <TouchableOpacity style={styles.button} onPress={handleScheduleNow}>
                        <BaseTextBold style={styles.buttonBaseText}>Schedule Now</BaseTextBold>
                    </TouchableOpacity>
                </View>
            )}

            <GlassmorphismEffect showModal={showSuccess} modalHandler={handleContinue} onPressBackDrop={() => { }}>
                <FastImage
                    source={Imagepath.EVENT_CALENDAR_GIF}
                    style={{ width: 80, height: 80, alignSelf: 'center', marginBottom: 20 }}
                />
                <BaseTextBold style={styles.successBaseText}>Your visit has been {"\n"}scheduled!</BaseTextBold>
                <BaseText style={styles.modalDescription}>
                    Your site visit to Ramky One North has been
                    scheduled for 24/07/2024 at 12:00 PM.
                    We look forward to showing you the property.
                </BaseText>
                <TouchableOpacity
                    onPress={handleContinue}
                    style={styles.continueButton}
                >
                    <BaseTextBold style={styles.continueButtonBaseText}>Continue</BaseTextBold>
                </TouchableOpacity>
            </GlassmorphismEffect>
        </KeyboardAvoidingView>
      </ScrollView>
    );
};

export default ScheduleForm;

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: GlobalStyles.colors.Light_Grey,
        flex: 1,
    },
    heading: {
        fontSize: 22,
        marginTop: 65,
        marginBottom: 8
    },
    subHeading: {
        fontSize: 16,
        color: GlobalStyles.colors.Dark_Grey,
        marginBottom: 20
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
        marginBottom: 6
    },
    inputContainer: {
        position: 'relative',
        marginBottom: 14
    },
    input: {
        borderWidth: 1,
        borderColor: GlobalStyles.colors.Silver_Gray,
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        backgroundColor: GlobalStyles.colors.Half_White,
        paddingRight: 50
    },
    iconWrapper: {
        position: 'absolute',
        right: 14,
        top: 16,
        zIndex: 1
    },
    button: {
        backgroundColor: GlobalStyles.colors.Dark_Blue,
        paddingVertical: 8,
        borderRadius: 50,
        alignItems: 'center',
        marginLeft:20,
        marginRight:20
    },
    buttonBaseText: {
        color: GlobalStyles.colors.White,
        fontSize: 16
    },
    successBaseText: {
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 12,
        color: GlobalStyles.colors.White
    },
    modalDescription: {
        fontSize: 12,
        color: GlobalStyles.colors.White,
        textAlign: 'center',
        marginBottom: 20
    },
    continueButton: {
        backgroundColor: GlobalStyles.colors.White,
        paddingVertical: 8,
        paddingHorizontal: 85,
        borderRadius: 50,
        alignSelf: 'center'
    },
    continueButtonBaseText: {
        color: GlobalStyles.colors.Dark_Blue,
        fontSize: 16
    },
    dropdown: {
        backgroundColor: '#ffffff',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D8D8D8',
        flexDirection: 'row',
        width: '100%',
        height: 55,
        marginTop: '7%',
    },
});
