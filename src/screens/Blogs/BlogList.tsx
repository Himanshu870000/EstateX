import React from "react";
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from "react-native";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import Imagepath from "../../Utils/imagepath";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BaseText from "../../components/Common/BaseText";
import BaseTextBold from "../../components/Common/BaseTextBold";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";


const data = [
    {
        image: Imagepath.BLOG_1_SVG,
        content: "Why Fresh Bookings are a Smart Choice Over Resale Homes",
        date: "10 December, 2024",
    },
    {
        image: Imagepath.BLOG_2_SVG,
        content: "Why NRIs Should Choose Hyderabad as Their Investment Destination",
        date: "4 December, 2024",
    },
    {
        image: Imagepath.BLOG_3_SVG,
        content: "Buying a Home, The Impact of Market Trends on Your Decision",
        date: "40 December, 2024",
    },
];

const type = ["Real Estate 101", "Gated Communities", "Hyd Real Estate"];

const BlogList = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();


    return (
        <View>
            <ScrollView contentContainerStyle={styles.container}>
                <BackButton onPress={() => navigation.goBack()} />
                <BaseTextBold style={styles.heading}>Recommended Blogs</BaseTextBold>

                {data.map((item, index) => {
                    const SvgImage = item.image;
                    return (
                        <View key={index} style={styles.card}>
                            <View style={styles.imageWrapper}>
                                <SvgImage />

                                <View style={styles.typeRow}>
                                    <BaseText style={styles.typeBaseText}>{type[index]}</BaseText>
                                    <Imagepath.BOOKMARK_SVG width={20} height={20} />
                                </View>
                            </View>

                            {/* Blog content */}
                            <BaseTextBold style={styles.content}>{item.content}</BaseTextBold>

                            {/* Date and Read more row */}
                            <View style={styles.row}>
                                <BaseTextBold style={styles.date}>{item.date}</BaseTextBold>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate("BlogScreen")}
                                >
                                    <BaseTextBold style={styles.readMore}>Read more</BaseTextBold>
                                </TouchableOpacity>
                            </View>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
};

export default BlogList;

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 40,
        backgroundColor: GlobalStyles.colors.Light_Grey,
    },
    heading: {
        fontSize: RFValue(20),
        marginBottom: 30,
        marginTop: 60,
    },
    card: {
        marginBottom: 30,
    },
    imageWrapper: {
        position: "relative",
        width: "100%",
        aspectRatio: 1.6,
        marginBottom: 12,
    },
    typeRow: {
        position: "absolute",
        top: 15,
        left: 10,
        right: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    typeBaseText: {
        fontSize: RFValue(14),
        fontWeight: "600",
        color: GlobalStyles.colors.White,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        paddingHorizontal: 8,
        paddingVertical: 8,
        borderRadius: 8
    },
    content: {
        fontSize: RFValue(16),
        textAlign: "left",
        marginTop: -20

    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignSelf: "stretch",
        marginTop: 8,
    },
    date: {
        fontSize: RFValue(14),
        color: GlobalStyles.colors.Gray,
        marginBottom: 40
    },
    readMore: {
        fontSize: RFValue(14),
        color: GlobalStyles.colors.Primary_Blue,

    },
});
