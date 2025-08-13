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

const SupportScreen: React.FC = () => {
    const [selectedMonth, setSelectedMonth] = useState("This Month");
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const { colors } = useContext(ThemeContext);
    const styles = style(colors);

    return (
        <View style={styles.container}>
              <BackButton onPress={() => navigation.goBack()} />
            <BaseTextBold style={styles.header}>Support</BaseTextBold>
            <Dropdown
                options={["This Month", "Last Month", "This Year"]}
                selected={selectedMonth}
                onSelect={(val) => setSelectedMonth(val)}
            />
            <SupportType/>
        </View>
    );
};

export default SupportScreen;

const style = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: colors.LightGrey,
    },
    header:{marginBottom:30,fontSize:RFValue(18),marginTop:60,
        color:colors.text1,
        fontWeight:Platform.OS === 'ios' ? 'bold' : 'normal'
    }
});
