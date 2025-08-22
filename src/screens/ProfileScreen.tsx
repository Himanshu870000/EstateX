import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BaseText from "../components/Common/BaseText";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";
import { useSelector } from "react-redux";

const ProfileScreen: React.FC = () => {
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {userInfo} = useSelector((state: any) => state.user);

  const toggleEdit = () => {
    setIsEditing((prev) => !prev);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <View style={{flex:1}}>
        <BackButton onPress={()=>navigation.goBack()}/>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View>
        <View style={styles.profileTop}>
          <Imagepath.PROFILE_ICON_SVG />
{/* 
          {isEditing && (
            <View style={styles.plusIcon}>
              <Imagepath.PLUS_ICON_SVG width={24} height={24} />
            </View>
          )}

          <BaseText style={styles.header}>{userInfo?.customerData?.matchedUser?.Name}</BaseText>

          <TouchableOpacity style={styles.editButton} onPress={toggleEdit}>
            <BaseText style={styles.editBaseText}>
              {isEditing ? "Save Profile" : "Edit Profile"}
            </BaseText>
          </TouchableOpacity> */}
        </View>

        {/* Input Fields */}
        <View style={styles.fieldContainer}>
          <BaseText style={styles.label}>First Name</BaseText>
          <TextInput
            editable={isEditing}
            style={[styles.input, isEditing && styles.inputEditing]}
            placeholder="Enter First Name"
            value={userInfo?.customerData?.matchedUser?.Name?.split(" ")[0]}
          />
        </View>

        <View style={styles.fieldContainer}>
          <BaseText style={styles.label}>Last Name</BaseText>
          <TextInput
            editable={isEditing}
            style={[styles.input, isEditing && styles.inputEditing]}
            placeholder="Enter Last Name"
            value={userInfo?.customerData?.matchedUser?.Name?.split(" ")[1]}
          />
        </View>

        <View style={styles.fieldContainer}>
          <BaseText style={styles.label}>Email ID</BaseText>
          <TextInput
            editable={isEditing}
            style={[styles.input, isEditing && styles.inputEditing]}
            placeholder="Enter Email ID"
            keyboardType="email-address"
            value={userInfo?.customerData?.matchedUser?.Email}
          />
        </View>

        {/* Phone Number with Flag Icon */}
        <View style={styles.fieldContainer}>
          <BaseText style={styles.label}>Phone Number</BaseText>
          <View style={[styles.inputWithFlag, isEditing && styles.inputEditing]}>
            <Imagepath.INDIAN_FLAG_SVg width={24} height={24} />
            <TextInput
              editable={isEditing}
              style={styles.phoneInput}
              placeholder="Enter Phone Number"
              keyboardType="phone-pad"
              value={userInfo?.customerData?.matchedUser?.Phone}
            />
          </View>
                </View>
      </View>
    </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: GlobalStyles.colors.Light_Grey,
    padding: 20,
  },
  profileTop: {
    alignItems: "center",
    marginBottom: 30,
    marginTop:90
  },
  plusIcon: {
    marginTop: -12,
    marginLeft: 50,
  },
  header: {
    fontSize: RFValue(20),
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 8,
    marginLeft: 10,
  },
  editButton: {
    backgroundColor: GlobalStyles.colors.White,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 50,
    borderColor: GlobalStyles.colors.Dark_Blue,
    borderWidth: 1,
  },
  editBaseText: {
    color: GlobalStyles.colors.Dark_Blue,
    fontWeight: "500",
  },
  fieldContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: RFValue(14),
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    height: 55,
    borderColor: GlobalStyles.colors.Dark_Grey,
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: RFValue(13),
    backgroundColor: GlobalStyles.colors.White,
  },
  inputEditing: {
    backgroundColor: GlobalStyles.colors.Dark_Grey,
  },
  inputWithFlag: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: GlobalStyles.colors.Dark_Grey,
    borderRadius: 15,
    backgroundColor: GlobalStyles.colors.White,
    paddingHorizontal: 10,
    height: 55,
  },
  phoneInput: {
    flex: 1,
    fontSize: RFValue(13),
    paddingHorizontal: 10,
  },
});

export default ProfileScreen;
