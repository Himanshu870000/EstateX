import React, { useState } from "react";
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Keyboard
} from "react-native";
import Card from "../../ReusableComponents/Card";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";
import BackButton from "../../ReusableComponents/BackButton";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useNavigation } from "@react-navigation/native";
import BaseText from "../Common/BaseText";

const propertyDetails: string[] = [
    "Ramky One Odyssey",
    "2nd Phase, 4th cross, 16th Main Rd, KSRTC Layout, Karnataka 560009",
    "2 BHK"
];

const Reschedule: React.FC = () => {
    const [date, setDate] = useState<string>("");
    const [time, setTime] = useState<string>("");
    const [reason, setReason] = useState<string>("");
    const [visitDetails, setVisitDetails] = useState<string>("");
    const [showSuccessMessage, setShowSuccessMessage] = useState<boolean>(false);

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const handleConfirm = () => {
        Keyboard.dismiss();
        setShowSuccessMessage(true);
        setDate("");
        setTime("");
        setReason("");
        setVisitDetails("");
    };

    return (
        <View style={styles.container}>
            <BackButton onPress={() => navigation.goBack()} />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <BaseText style={styles.heading}>Reschedule Visit</BaseText>
                <BaseText style={styles.paragraph}>
                    Please select a new appointment time that works better for you.
                </BaseText>

                <BaseText style={styles.subHeading}>Property Details</BaseText>
                <Card>
                    <View style={styles.row}>
                        <View style={styles.buildingIcon}>
                            <Imagepath.BUILDING_01_SVG width={100} height={100} />
                        </View>
                        <View style={styles.detailBaseTextContainer}>
                            <BaseText style={styles.detailBaseTextBold}>{propertyDetails[0]}</BaseText>

                            <View style={styles.iconRow}>
                                <Imagepath.LOCATION_01_svg style={styles.inlineIcon} />
                                <BaseText style={styles.detailBaseText}>{propertyDetails[1]}</BaseText>
                            </View>

                            <View style={styles.iconRow}>
                                <Imagepath.HOME_SVG style={styles.inlineIcon} />
                                <BaseText style={styles.detailBaseText}>{propertyDetails[2]}</BaseText>
                            </View>
                        </View>
                    </View>
                </Card>

                <BaseText style={styles.subHeading}>Date Of Visit</BaseText>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Select Date Of Visit"
                        value={date}
                        onChangeText={setDate}
                    />
                    <View style={styles.iconWrapper}>
                        <Imagepath.CALENDAR_SVg />
                    </View>
                </View>

                <BaseText style={styles.subHeading}>Time Of Visit</BaseText>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Select Time Of Visit"
                        value={time}
                        onChangeText={setTime}
                    />
                    <View style={styles.iconWrapper}>
                        <Imagepath.CLOCK_SVG />
                    </View>
                </View>

                <BaseText style={styles.subHeading}>Reason for Reschedule</BaseText>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Reason for reschedule"
                        value={reason}
                        onChangeText={setReason}
                    />
                    <View style={styles.iconWrapper}>
                        <Imagepath.DOWN_ARROW_SVG />
                    </View>
                </View>

                <BaseText style={styles.subHeading}>Visit Details</BaseText>
                <TextInput
                    style={styles.input}
                    placeholder="Write the purpose of your visit"
                    value={visitDetails}
                    onChangeText={setVisitDetails}
                />

                <View style={{ height: 140 }} /> {/* space for button */}
            </ScrollView>

            {/* Fixed bottom button */}
            <View style={styles.fixedButtonContainer}>
                <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                    <BaseText style={styles.confirmButtonBaseText}>Confirm Reschedule</BaseText>
                </TouchableOpacity>
            </View>

            {/* Modal for success message */}
            <GlassmorphismEffect
                showModal={showSuccessMessage}
                modalHandler={() => setShowSuccessMessage(false)}
                onPressBackDrop={() => setShowSuccessMessage(false)}
            >
                <FastImage
                    source={Imagepath.EVENT_CALENDAR_GIF}
                    style={{
                        width: 80,
                        height: 80,
                        alignSelf: "center",
                        marginBottom: 20
                    }}
                />
                <BaseText style={styles.modalTitle}>
                    Your upcoming visit {"\n"}has been rescheduled!
                </BaseText>
                <BaseText style={styles.modalBaseText}>
                    Your site visit to Ramky One North has been rescheduled to 24/07/2024 at 12:00 PM.
                    We look forward to showing you the property on the new date.
                </BaseText>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={() => setShowSuccessMessage(false)}
                >
                    <BaseText style={styles.continueButtonBaseText}>Continue</BaseText>
                </TouchableOpacity>
            </GlassmorphismEffect>
        </View>
    );
};

export default Reschedule;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: GlobalStyles.colors.Light_Grey,
        paddingHorizontal: 16
    },
    scrollContent: {
        paddingVertical: 16,
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 8,
        marginTop: 70
    },
    paragraph: {
        fontSize: 14,
        color: "#555",
        marginBottom: 16
    },
    subHeading: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 16,
        marginBottom: 8
    },
    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: GlobalStyles.colors.White
    },
    buildingIcon: {
        marginRight: 12,
        marginTop: 4
    },
    detailBaseTextContainer: {
        flex: 1
    },
    detailBaseText: {
        fontSize: 14,
        color: "#333",
        marginBottom: 6,
        fontWeight: "400"
    },
    detailBaseTextBold: {
        fontSize: 14,
        color: "#333",
        marginBottom: 6,
        fontWeight: "bold"
    },
    inputContainer: {
        position: "relative",
        marginBottom: 12
    },
    input: {
        borderRadius: 10,
        padding: 12,
        backgroundColor: GlobalStyles.colors.White,
        borderWidth: 1,
        borderColor: "#cecbcb",
        fontSize: 14,
        paddingVertical: 15,
        paddingRight: 40
    },
    iconWrapper: {
        position: "absolute",
        right: 12,
        top: 12,
        zIndex: 1
    },
    fixedButtonContainer: {
        position: "absolute",
        bottom: 1,
        left: 0,
        right: 0,
        backgroundColor: GlobalStyles.colors.White,
        padding: 16,
        borderTopWidth: 0.5,
        borderColor: "#ccc",
        elevation: 10,
        alignItems: "center"
    },
    confirmButton: {
        backgroundColor: GlobalStyles.colors.Dark_Blue,
        paddingVertical: 12,
        borderRadius: 50,
        alignItems: "center",
        borderColor: GlobalStyles.colors.Dark_Blue,
        borderWidth: 1,
        paddingHorizontal: 99
    },
    confirmButtonBaseText: {
        color: GlobalStyles.colors.White,
        fontSize: 14,
        fontWeight: "600"
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 12,
        textAlign: "center",
        color: "#fff"
    },
    modalBaseText: {
        fontSize: 12,
        color: "#eee",
        marginBottom: 20
    },
    continueButton: {
        backgroundColor: GlobalStyles.colors.White,
        paddingVertical: 10,
        paddingHorizontal: 90,
        borderRadius: 30
    },
    continueButtonBaseText: {
        color: GlobalStyles.colors.Dark_Blue,
        fontWeight: "bold",
        fontSize: 14
    },
    iconRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 6
    },
    inlineIcon: {
        width: 16,
        height: 16,
        marginRight: 8,
        marginTop: 2
    }
});
