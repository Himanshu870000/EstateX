import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Keyboard,
  Alert,
  AppState,
} from "react-native";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import Imagepath from "../../Utils/imagepath";
import GlassmorphismEffect from "../../ReusableComponents/GlassmorphismEffect";
import FastImage from "react-native-fast-image";
import BackButton from "../../ReusableComponents/BackButton";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import { useNavigation } from "@react-navigation/native";
import BaseText from "../Common/BaseText";
import BaseTextBold from "../Common/BaseTextBold";
import LinearGradient from "react-native-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import DatePicker from "react-native-date-picker";
import { useAppDispatch } from "../../screens/SplashScreen";
import { reScheduleVisit } from "../../redux/Slices/authSlice/thunk";
import { useSelector } from "react-redux";
import { RFValue } from "react-native-responsive-fontsize";
import { RFC_2822 } from "moment";

const propertyDetails: string[] = [
  "Ramky One Odyssey",
  "2nd Phase, 4th cross, 16th Main Rd, KSRTC Layout, Karnataka 560009",
  "2 BHK",
];

const GradientText = ({ text }: { text: string }) => (
  <MaskedView
    maskElement={
      <BaseText style={{ fontSize: RFValue(11), fontWeight: "bold" }}>{text}</BaseText>
    }
  >
    <LinearGradient
      colors={["#161324", "#1C144F", "#3426AD"]}
      start={{ x: 1, y: 2 }}
      end={{ x: 1, y: 0 }}
    >
      <BaseText style={{ fontSize: RFValue(12), fontWeight: "400", opacity: 0 }}>
        {text}
      </BaseText>
    </LinearGradient>
  </MaskedView>
);

const Reschedule: React.FC = () => {
  const [date, setDate] = useState<any>(new Date());
  const [time, setTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [visitDetails, setVisitDetails] = useState<string>("");
  const [showSuccessMessage, setShowSuccessMessage] = useState<boolean>(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const dispatch =useAppDispatch()
  const {  visits } = useSelector((state: AppState) => state?.user);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

const handleConfirm = () => {
  Keyboard.dismiss();

  // Validation
  if (!date) {
    Alert.alert("Missing Date", "Please select a valid date.");
    return;
  }

  if (!reason.trim()) {
    Alert.alert("Missing Reason", "Please enter the reason for rescheduling.");
    return;
  }

  if (!visitDetails.trim()) {
    Alert.alert("Missing Details", "Please enter the visit details.");
    return;
  }

  // Format date and time
  const visitDate = date.toISOString().split("T")[0]; // yyyy-mm-dd
  const visitTime = date.toISOString().split("T")[1]; // HH:mm:ss.000Z

  const formData = {
    visitId: visits?.current_visit?.visit_details?.visit_info?.visit_id,
    visit_Date: visitDate,
    Visit_Time: visitTime,
    reasonReschedule: reason.trim(),
    visit_Detail: visitDetails.trim(),
  };
  console.log("📦 Form Data to Submit:", formData);
  dispatch(reScheduleVisit(formData));

  // Show success modal
  setShowSuccessMessage(true);

  // Reset form
  setDate(new Date());
  setTime("");
  setReason("");
  setVisitDetails("");
};


console.log(visits?.current_visit?.visit_details);

  return (
    <View style={styles.container}>
      <BackButton onPress={() => navigation.goBack()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <BaseTextBold style={styles.heading}>Reschedule Visit</BaseTextBold>
        <BaseText style={styles.paragraph}>
          Please select a new appointment time that works better for you.
        </BaseText>

        <BaseTextBold style={styles.subHeading}>Property Details</BaseTextBold>
        {/* ✅ White Card with Gradient Texts */}
        <View style={styles.whiteCard}>
          <View style={styles.row}>
            <View style={styles.buildingIcon}>
              <Imagepath.BUILDING_01_SVG width={100} height={100} />
            </View>
            <View style={styles.detailBaseTextContainer}>
              <BaseTextBold style={styles.detailBaseTextBold}>
                {propertyDetails[0]}
              </BaseTextBold>

              <View style={styles.iconRow}>
                <Imagepath.LOCATION_01_svg style={styles.inlineIcon} />
                <GradientText text={propertyDetails[1]} />
              </View>

              <View style={styles.iconRow}>
                <Imagepath.HOME_SVG style={styles.inlineIcon} />
                <GradientText text={propertyDetails[2]} />
              </View>
            </View>
          </View>
        </View>

        <BaseText style={styles.subHeading}>Date Of Visit</BaseText>
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={styles.inputContainer}
        >
          <TextInput
            style={styles.input}
            placeholder="Select Date Of Visit"
            value={date.toDateString('')}
            editable={false}
          />
          <View style={styles.iconWrapper}>
            <Imagepath.CALENDAR_SVg width={30} height={30} />
          </View>
        </TouchableOpacity>

        <BaseText style={styles.subHeading}>Time Of Visit</BaseText>
        <TouchableOpacity
          onPress={() => setShowTimePicker(true)}
          style={styles.inputContainer}
        >
          <TextInput
            style={styles.input}
            placeholder="Select Time Of Visit"
            value={date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            editable={false}
          />
          <View style={styles.iconWrapper}>
            <Imagepath.CLOCK_SVG />
          </View>
        </TouchableOpacity>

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

        <View style={{ height: 140 }} />
      </ScrollView>

      <View style={styles.fixedButtonContainer}>
        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
          <BaseTextBold style={styles.confirmButtonBaseText}>
            Confirm Reschedule
          </BaseTextBold>
        </TouchableOpacity>
      </View>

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
            marginBottom: 20,
          }}
        />
        <BaseTextBold style={styles.modalTitle}>
          Your upcoming visit {"\n"}has been rescheduled!
        </BaseTextBold>
        <BaseText style={styles.modalBaseText}>
          Your site visit to Ramky One North has been rescheduled to 24/07/2024
          at 12:00 PM. We look forward to showing you the property on the new
          date.
        </BaseText>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => setShowSuccessMessage(false)}
        >
          <BaseTextBold style={styles.continueButtonBaseText}>Continue</BaseTextBold>
        </TouchableOpacity>
      </GlassmorphismEffect>
      <DatePicker
        modal
        open={showDatePicker}
        date={date}
        mode="date"
        onConfirm={(selectedDate) => {
          setShowDatePicker(false);
          setDate(selectedDate);
        }}
        onCancel={() => setShowDatePicker(false)}
      />

      {/* Time Picker Modal */}
      <DatePicker
        modal
        open={showTimePicker}
        date={date}
        mode="time"
        onConfirm={(selectedTime) => {
          setShowTimePicker(false);
          setDate(selectedTime);
        }}
        onCancel={() => setShowTimePicker(false)}
      />
    </View>
  );
};

export default Reschedule;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  heading: {
    fontSize: RFValue(18),
    marginBottom: 8,
    marginTop: 70,
  },
  paragraph: {
    fontSize: RFValue(12),
    color: "#555",
    marginBottom: 16,
  },
  subHeading: {
    fontSize: RFValue(14),
    marginTop: 16,
    marginBottom: 8,
  },
  whiteCard: {
    backgroundColor: GlobalStyles.colors.White,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  buildingIcon: {
    marginRight: 12,
    marginTop: 4,
  },
  detailBaseTextContainer: {
    flex: 1,
  },
  detailBaseTextBold: {
    fontSize: RFValue(12),
    marginBottom: 6,
  },
  inputContainer: {
    position: "relative",
    marginBottom: 12,
  },
  input: {
    borderRadius: 10,
    padding: 12,
    backgroundColor: GlobalStyles.colors.White,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Grey,
    fontSize: RFValue(12),
    paddingVertical: 15,
    paddingRight: 40,
  },
  iconWrapper: {
    position: "absolute",
    right: 12,
    top: 12,
    zIndex: 1,
  },
  fixedButtonContainer: {
    position: "absolute",
    bottom: 1,
    left: 0,
    right: 0,
    backgroundColor: GlobalStyles.colors.White,
    padding: 16,
    borderTopWidth: 0.5,
    borderColor: GlobalStyles.colors.Dark_Grey,
    elevation: 10,
    alignItems: "center",
  },
  confirmButton: {
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    paddingVertical: 10,
    borderRadius: 50,
    alignItems: "center",
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
    paddingHorizontal: 90,
  },
  confirmButtonBaseText: {
    color: GlobalStyles.colors.White,
    fontSize: RFValue(12),
  },
  modalTitle: {
    fontSize: RFValue(18),
    marginBottom: 12,
    textAlign: "center",
    color: GlobalStyles.colors.White,
  },
  modalBaseText: {
    fontSize: RFValue(10),
    color: GlobalStyles.colors.Grey,
    marginBottom: 20,
  },
  continueButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 10,
    paddingHorizontal: 80,
    borderRadius: 30,
  },
  continueButtonBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontSize: RFValue(12),
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  inlineIcon: {
    width: 16,
    height: 16,
    marginRight: 8,
    marginTop: 2,
  },
});
