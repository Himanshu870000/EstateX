import React, { useContext, useState } from "react";
import { View, StyleSheet, Platform} from "react-native";
import Dropdown from "../ReusableComponents/DropDown";
import SupportType from "../components/Support/SupportType";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseTextBold from "../components/Common/BaseTextBold";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import { RFValue } from "react-native-responsive-fontsize";
import { ThemeContext } from "../theme/ThemeProvider";
import { wp } from "../Utils/Responsive";

const SupportScreen: React.FC = () => {
    
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const { colors } = useContext(ThemeContext);
    const styles = style(colors);

    return (
        <View style={styles.container}>
              <BackButton onPress={() => navigation.goBack()} />
            <BaseTextBold style={styles.header}>Support</BaseTextBold>
            
            <SupportType/>
        </View>
    );
};

export default SupportScreen;

const style = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        backgroundColor: colors?.currentTheme === 'dark' ? GlobalStyles.colors.Black : GlobalStyles.colors.Light_Grey,
    },
    header:{
        marginBottom: 10,
        fontSize: RFValue(18),
        marginTop: wp('12'),
        color: colors.text1,
        fontWeight: Platform.OS === 'ios' ? 'bold' : 'normal',
    }
});
