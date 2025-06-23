import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import Dropdown from "../ReusableComponents/DropDown";
import SupportType from "../components/Support/SupportType";

const SupportScreen: React.FC = () => {
    const [selectedMonth, setSelectedMonth] = useState("This Month");

    return (
        <View style={styles.container}>
            <Text style={{fontWeight:'bold',marginBottom:30,fontSize:20}}>Support</Text>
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
