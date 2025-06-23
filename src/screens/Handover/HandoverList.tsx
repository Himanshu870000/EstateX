import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

// SVG Imports
import TypeAIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeBIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeCIcon from '../../assets/SVGImages/handoverTag.svg';
import TypeDIcon from '../../assets/SVGImages/handoverTag.svg';
import BuildingIcon from '../../assets/SVGImages/hangoverBanner.svg';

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

const HandoverList = ({ navigation }) => {
    return (
        <View style={styles.container}>
            {/* Back + Title */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={20} color="#000" />
                    <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.pageTitle}>
                Handover (Checklist for final handling over)
            </Text>

            <LinearGradient colors={['#3A0CA3', '#0077B6']} style={styles.projectCard}>
                <BuildingIcon width={60} height={60} style={styles.projectImage} />
                <View style={styles.projectInfo}>
                    <Text style={styles.projectName}>Ramky Integrated Township LTD.</Text>
                    <Text style={styles.projectLocation}>
                        Project Name: Ramky Gardenia Grove Villas
                    </Text>
                </View>
            </LinearGradient>


            {/* Checklist */}
            <ScrollView contentContainerStyle={styles.list}>
                {checklistData.map(({ type, items, status, color, Icon }, index) => (
                    <View key={index} style={styles.card}>
                        <TouchableOpacity onPress={()=>navigation.navigate('HandoverChecklist')}>
                            <Text style={styles.cardTitle}>{type}</Text>
                            <Text style={styles.cardSubtitle}>
                                {items === 0
                                    ? 'No action items required'
                                    : `${items} action items required`}
                            </Text>
                            {status === 'Completed' && (
                                <View style={styles.completedBadge}>
                                    <Text style={styles.completedText}>Completed</Text>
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
        backgroundColor: '#F77F7',
    },
    header: {
        marginBottom: 8,
    },
    backButton: {
        paddingVertical: 20,
        paddingLeft: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff'
    },
    backText: {
        fontSize: 16,
        color: '#000',
        marginLeft: 4,
    },
    pageTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    projectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    projectImagePlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 6,
        backgroundColor: '#ccc',
        marginRight: 12,
    },
    projectInfo: {
        flex: 1,
    },
    projectName: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
        marginBottom: 4,
    },
    projectLocation: {
        fontSize: 13,
        color: '#E0E0E0',
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        height: 104,
        marginVertical: 10
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: 13,
        color: '#666',
    },
    completedBadge: {
        backgroundColor: '#27AE60',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 16,
        marginTop: 8,
        alignSelf: 'flex-start',
    },
    completedText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    projectImage: {
  marginRight: 12,
}
});

export default HandoverList;
