import React, { useState, useEffect, useContext } from "react";
import {
  View,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from "react-native";
import Imagepath from "../Utils/imagepath";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import BaseText from "../components/Common/BaseText";
import BaseTextBold from "../components/Common/BaseTextBold";
import BackButton from "../ReusableComponents/BackButton";
import GlassmorphismEffect from '../ReusableComponents/GlassmorphismEffect';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "react-native-responsive-screen";
import { useSelector, useDispatch } from "react-redux";
import { deleteAccount } from "../redux/Slices/authSlice/thunk"
import { ThemeContext } from "../theme/ThemeProvider";

const ProfileScreen: React.FC = () => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const { colors } = useContext(ThemeContext);
  const styles = style(colors);

  const { userInfo, isDeletingAccount, deleteAccountSuccess, deleteAccountError } = useSelector((state: any) => state.user);

  const toggleEdit = () => setIsEditing(prev => !prev);

  const handleDeleteAccount = async () => {
    try {
      const deleteRequest = {
        userEmail: userInfo.customerData.matchedUser.Email
      };
      const result = await dispatch(deleteAccount(deleteRequest) as any);
    } catch (error) {
      console.error("Error in handleDeleteAccount:", error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <View style={{ flex: 1 }}>
        <BackButton onPress={() => navigation.goBack()} />
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View>
            <View style={styles.profileTop}>
              <Imagepath.PROFILE_ICON_SVG />
            </View>


            <View style={styles.fieldContainer}>
              <BaseText style={styles.label}>First Name</BaseText>
              <TextInput
                editable={isEditing}
                style={[
                  styles.input,
                  isEditing && styles.inputEditing,
                  { color: colors.text }
                ]}
                placeholder="Enter First Name"
                value={userInfo?.customerData?.matchedUser?.Name?.split(" ")[0]}
              />
            </View>

            <View style={styles.fieldContainer}>
              <BaseText style={styles.label}>Last Name</BaseText>
              <TextInput
                editable={isEditing}
                style={[
                  styles.input,
                  isEditing && styles.inputEditing,
                  { color: colors.text }
                ]}
                placeholder="Enter Last Name"
                value={userInfo?.customerData?.matchedUser?.Name?.split(" ")[1]}
              />
            </View>

            <View style={styles.fieldContainer}>
              <BaseText style={styles.label}>Email ID</BaseText>
              <TextInput
                editable={isEditing}
               style={[
                  styles.input, 
                  isEditing && styles.inputEditing,
                 { color:colors.text}
                ]}
                placeholder="Enter Email ID"
                keyboardType="email-address"
                value={userInfo?.customerData?.matchedUser?.Email}
              />
            </View>

            <View style={styles.fieldContainer}>
              <BaseText style={styles.label}>Phone Number</BaseText>
              <View style={[styles.inputWithFlag, isEditing && styles.inputEditing]}>
                <Imagepath.INDIAN_FLAG_SVg width={24} height={24} />
                <TextInput
                  editable={isEditing}
                  style={[styles.phoneInput
                    ,{color:colors.text}
                  ]}

                  keyboardType="phone-pad"
                  value={userInfo?.customerData?.matchedUser?.Phone}
                />
              </View>
            </View>

            {/* Delete Account */}
            <TouchableOpacity
              onPress={() => setShowDeleteModal(true)}
              disabled={isDeletingAccount}
            >
              <BaseTextBold style={[styles.delete, isDeletingAccount && styles.disabledButton]}>
                Delete Account
              </BaseTextBold>
            </TouchableOpacity>
            <BaseText style={styles.deleteText}>
              Deleting your account will delete all your saved properties, transaction history, and any active referrals.
            </BaseText>
          </View>
        </ScrollView>

        {/* Glassmorphism Modal */}
        <GlassmorphismEffect
          showModal={showDeleteModal}
          onPressBackDrop={() => !isDeletingAccount && setShowDeleteModal(false)}
          modalWidth={wp(90)}
          modalHeight={hp(45)}
        >
          <View style={{ flex: 1, width: '100%', alignItems: 'center', padding: 20, justifyContent: 'space-between' }}>
            <Imagepath.DELETE_ICON style={{ marginBottom: 10 }} />
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <BaseTextBold
                style={{
                  fontSize: RFValue(16),
                  textAlign: 'center',
                  color: GlobalStyles.colors.White,
                  marginBottom: 5,
                }}
              >
                Delete account?
              </BaseTextBold>
              <BaseTextBold
                style={{
                  fontSize: RFValue(14),
                  textAlign: 'center',
                  color: GlobalStyles.colors.White,
                  marginBottom: 10,
                }}
              >
                Are you sure you want to delete your account?
              </BaseTextBold>

              {/* Loading Indicator */}
              {isDeletingAccount && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={GlobalStyles.colors.White} />
                  <BaseText style={styles.loadingText}>Deleting account...</BaseText>
                </View>
              )}
            </View>

            {/* Buttons */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                disabled={isDeletingAccount}
                style={{
                  flex: 1,
                  marginRight: 10,
                  backgroundColor: GlobalStyles.colors.Light_Grey,
                  paddingVertical: 10,
                  borderRadius: 25,
                  borderWidth: 1,
                  borderColor: GlobalStyles.colors.Dark_Blue,
                  opacity: isDeletingAccount ? 0.6 : 1,
                }}
              >
                <BaseTextBold style={{ textAlign: 'center', color: GlobalStyles.colors.Dark_Grey }}>
                  Back
                </BaseTextBold>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDeleteAccount}
                disabled={isDeletingAccount}
                style={{
                  flex: 1,
                  marginLeft: 10,
                  backgroundColor: isDeletingAccount ? GlobalStyles.colors.Dark_Grey : GlobalStyles.colors.Dark_Blue,
                  paddingVertical: 10,
                  borderRadius: 25,
                  opacity: isDeletingAccount ? 0.6 : 1,
                }}
              >
                <BaseTextBold style={{ textAlign: 'center', color: GlobalStyles.colors.White }}>
                  Yes, Delete
                </BaseTextBold>

              </TouchableOpacity>
            </View>
          </View>
        </GlassmorphismEffect>
      </View>
    </KeyboardAvoidingView>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    scrollContainer: {
      flexGrow: 1,
      backgroundColor: colors.Light_Grey,
      padding: 20,
    },
    profileTop: {
      alignItems: "center",
      marginBottom: 30,
      marginTop: 90,
    },
    fieldContainer: {
      marginBottom: 15,
    },
    label: {
      fontSize: RFValue(14),
      marginBottom: 4,
      color: colors.text2
    },
    input: {
      borderWidth: 1,
      height: 55,
      borderColor: GlobalStyles.colors.Dark_Grey,
      borderRadius: 15,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: RFValue(13),
      // backgroundColor: colors.card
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
      paddingHorizontal: 10,
      height: 55,
      //backgroundColor: colors.card
    },
    phoneInput: {
      flex: 1,
      fontSize: RFValue(13),
      paddingHorizontal: 10,
    },
    delete: {
      color: GlobalStyles.colors.Primary_Red,
      fontSize: RFValue(16),
      marginTop: 20,
    },
    deleteText: {
      fontSize: RFValue(14),
      marginTop: 8,
      color: colors.text2
    },
    disabledButton: {
      opacity: 0.6,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
    },
    loadingText: {
      color: GlobalStyles.colors.White,
      fontSize: RFValue(12),
      marginLeft: 8,
    },
  });

export default ProfileScreen;