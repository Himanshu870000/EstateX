import React, { useState } from "react";
import { View, StyleSheet} from "react-native";
import Dropdown from "../ReusableComponents/DropDown";
import SupportType from "../components/Support/SupportType";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseTextBold from "../components/Common/BaseTextBold";
import GlobalStyles from "../assets/GlobalStyles/ColorCode";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const SupportScreen: React.FC = () => {
    const [selectedMonth, setSelectedMonth] = useState("This Month");
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View style={styles.container}>
              <BackButton onPress={() => navigation.goBack()} />
            <BaseTextBold style={{marginBottom:30,fontSize:RFValue(20),marginTop:60}}>Support</BaseTextBold>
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: GlobalStyles.colors.Light_Gray,
    },
});
