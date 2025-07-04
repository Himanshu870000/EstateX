import React, { useState } from "react";
import { View, StyleSheet} from "react-native";
import Dropdown from "../ReusableComponents/DropDown";
import SupportType from "../components/Support/SupportType";
import BackButton from "../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import BaseText from "../components/Common/BaseText";

const SupportScreen: React.FC = () => {
    const [selectedMonth, setSelectedMonth] = useState("This Month");
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View style={styles.container}>
              <BackButton onPress={() => navigation.goBack()} />
            <BaseText style={{fontWeight:'bold',marginBottom:30,fontSize:20,marginTop:60}}>Support</BaseText>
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
        backgroundColor: "#f7f7f7",
    },
});
