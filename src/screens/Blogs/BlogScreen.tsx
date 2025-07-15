import React from "react";
import { View,StyleSheet, ScrollView } from 'react-native';
import Imagepath from "../../Utils/imagepath";
import BackButton from "../../ReusableComponents/BackButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import GlobalStyles from "../../assets/GlobalStyles/ColorCode";
import BaseText from "../../components/Common/BaseText";
import BaseTextBold from "../../components/Common/BaseTextBold";
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

const BlogScreen = () => {
    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View>
            <ScrollView contentContainerStyle={styles.container}>
                <BackButton onPress={() => navigation.goBack()} />
                <View style={styles.imageContainer}>
                    <Imagepath.BLOG_1_SVG />
                </View>

                <View style={styles.titleRow}>
                    <BaseText style={styles.title}>Real Estate 101</BaseText>
                    <BaseText style={styles.date}>4 December, 2024</BaseText>
                </View>

                <BaseTextBold style={styles.subtitle}>
                    Why Fresh Bookings are a Smart Choice Over Resale Homes
                </BaseTextBold>

                <View style={styles.logoSection}>
                    <Imagepath.MAIN_LOGO_SVG width={50} height={50} />
                    <BaseText style={styles.author}>Ramky Group</BaseText>
                    <View style={{ left: 120 }}>
                        <Imagepath.SHARE_SVG width={30} height={30} />
                    </View>
                </View>

                <BaseText style={styles.content}>
                    Choosing between Fresh Bookings or Resale Homes is a significant
                    decision for any potential homeowner. Both options have unique
                    benefits, but fresh bookings often stand out for their modern
                    conveniences, energy efficiency, and customization opportunities. These
                    advantages can significantly enhance your lifestyle and investment
                    value. In this guide, we will explore why fresh bookings might be the
                    best choice for your new home, helping you make an informed decision
                    that aligns with your needs and future aspirations.
                </BaseText>

                <View style={styles.footer}>
                    <Imagepath.EYE_SVG width={25} height={25} />
                    <BaseText style={styles.views}>563 Views</BaseText>

                    <View style={styles.socialIcons}>
                        <Imagepath.INSTAGRAM_SVG width={30} height={30} />
                        <Imagepath.FACEBOOK_SVG width={30} height={30} />
                        <Imagepath.LINKEDIN_SVG width={30} height={30} />
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: GlobalStyles.colors.Light_Grey,
    },
    header: {
        marginBottom: 16,
    },
    imageContainer: {
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 80
    },
    title: {
        fontSize: RFValue(13),
    },
    date: {
        color: GlobalStyles.colors.Gray,
        marginVertical: 4,
        fontSize: RFValue(13)
    },
    subtitle: {
        fontSize: RFValue(24),
        marginBottom: 12,
    },
    logoSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    author: {
        marginHorizontal: 8,
        fontSize: RFValue(15),
        right: 10
    },
    content: {
        fontSize: RFValue(16),
        lineHeight: 20,
        marginBottom: 20
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    views: {
        marginLeft: 6,
        fontSize: RFValue(15),
        color: GlobalStyles.colors.Gray,
        right: 80
    },
    socialIcons: {
        flexDirection: 'row',
        gap: 12,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },

});

export default BlogScreen;
