import React from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import BackButton from '../../ReusableComponents/BackButton';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/type";
import BaseText from '../../components/Common/BaseText';
import BaseTextBold from '../../components/Common/BaseTextBold';
import { RFValue } from "react-native-responsive-fontsize";
import { heightPercentageToDP as hp,widthPercentageToDP as wp } from "react-native-responsive-screen";

// SVG Imports
import TypeAIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeBIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeCIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeDIcon from '../../assets/SVGImages/handoverTag.svg';
import BuildingIcon from '../../assets/SVGImages/hangoverBanner.svg';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

const checklistData = [
    {
        type: 'Type A',
        items: 0,
        status: 'Completed',
        color: '#E74C3C',
        Icon: TypeAIcon,
    },
    {
        type: 'Type B',
        items: 13,
        color: '#2980B9',
        Icon: TypeBIcon,
    },
    {
        type: 'Type C',
        items: 26,
        color: '#E67E22',
        Icon: TypeCIcon,
    },
    {
        type: 'Type D',
        items: 30,
        color: '#9B59B6',
        Icon: TypeDIcon,
    },
];

const HandoverList = () => {
      const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    return (
        <View style={styles.container}>
            {/* Back + Title */}
            <View style={styles.header}>
                <BackButton onPress={() => navigation.goBack()} />
            </View>



            {/* Checklist */}
            <ScrollView contentContainerStyle={styles.list}>

                <BaseTextBold style={styles.pageTitle}>
                    Handover (Checklist for final handling over)
                </BaseTextBold>

                <LinearGradient colors={['#3A0CA3', '#0077B6']} style={styles.projectCard}>
                    <BuildingIcon width={90} height={90} style={styles.projectImage} />
                    <View style={styles.projectInfo}>
                        <BaseTextBold style={styles.projectName}>Ramky Integrated Township LTD.</BaseTextBold>
                        <BaseText style={styles.projectLocation}>
                            Project Name: Ramky Gardenia Grove Villas
                        </BaseText>
                    </View>
                </LinearGradient>
                {checklistData.map(({ type, items, status, color, Icon }, index) => (
                    <View key={index} style={styles.card}>
                        <TouchableOpacity onPress={() => navigation.navigate('HandoverChecklist')}>
                            <BaseTextBold style={styles.cardTitle}>{type}</BaseTextBold>
                            <BaseText style={styles.cardSubtitle}>
                                {items === 0
                                    ? 'No action items required'
                                    : `${items} action items required`}
                            </BaseText>
                            {status === 'Completed' && (
                                <View style={styles.completedBadge}>
                                    <BaseText style={styles.completedBaseText}>Completed</BaseText>
                                </View>
                            )}
                        </TouchableOpacity>
                        <Icon width={80} height={80} fill={color} style={{ position: 'absolute', bottom: 0, right: 10 }} />
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: GlobalStyles.colors.Light_Grey,
    },
    header: {
        marginBottom: 8,
    },
    backButton: {
        paddingVertical: 20,
        paddingLeft: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: GlobalStyles.colors.White
    },
    backBaseText: {
        fontSize: RFValue(14),
        color: GlobalStyles.colors.Black,
        marginLeft: 4
    },
    pageTitle: {
        fontSize: RFValue(18),
        marginBottom: 25,
        marginTop: 70
    },
    projectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    projectImagePlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 6,
        marginRight: 12,
    },
    projectInfo: {
        flex: 1,
    },
    projectName: {
        fontSize: RFValue(15),
        color: GlobalStyles.colors.White,
        marginBottom: 4,
    },
    projectLocation: {
        fontSize: RFValue(13),
        color:GlobalStyles.colors.Light_Grey,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    card: {
        backgroundColor: GlobalStyles.colors.White,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: GlobalStyles.colors.Black,
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        height: 104,
        marginVertical: 10
    },
    cardTitle: {
        fontSize: RFValue(14),
        fontWeight: '600',
        color: GlobalStyles.colors.Dark_Grey,
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: RFValue(11),
        color: GlobalStyles.colors.Light_Gray,
    },
    completedBadge: {
        backgroundColor: GlobalStyles.colors.Primary_Green,
        paddingHorizontal: 12,
        borderRadius: 16,
        marginTop: 8,
        alignSelf: 'flex-start',
        bottom:3
    },
    completedBaseText: {
        color: GlobalStyles.colors.White,
        fontSize: RFValue(10),
        fontWeight: '600',
    },
    projectImage: {
        marginRight: 12,
    }
});

export default HandoverList;
