import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    FlatList,
    TextInput,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Card from '../ReusableComponents/Card';
import DocumentViewer from '../ReusableComponents/DocumentViewer';
import DropdownModal from '../ReusableComponents/DropdownModal';
import BackButton from '../ReusableComponents/BackButton';
import BaseTextBold from '../components/Common/BaseTextBold';
import BaseText from '../components/Common/BaseText';

const ApplicantCard = ({ label, name, color, icon }: any) => {
    const navigation: any = useNavigation();
    const IconComponent = icon;

    return (
        <View style={styles.card}>
            <View>
                <BaseTextBold style={styles.cardLabel}>{label}</BaseTextBold>
                <BaseText style={styles.cardName}>{name}</BaseText>
                <TouchableOpacity style={styles.detailsRow} onPress={() => navigation.navigate("ApplicantDetailsScreen")}>
                    <BaseTextBold style={styles.detailsLink}>View details</BaseTextBold>
                    <Imagepath.RIGHT_ARROW_CIRCLE_SVG />
                </TouchableOpacity>
            </View>
            <View style={[styles.iconContainer, { marginTop: -25 }]}>
                <View style={{ width: 60, height: 80 }}>
                    <IconComponent width="120%" height="170%" />
                </View>
            </View>
        </View>
    );
};


const BookingDetailsScreen = () => {
    const [activeTab, setActiveTab] = useState('Booking Details');
    const [showViewer, setShowViewer] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [filterList, setFilterList] = useState<any>([
        { label: 'All', value: 0 },
        { label: 'Option1', value: 1 },
        { label: 'Option2', value: 2 },
    ]);
    const navigation = useNavigation()
    const paymentData = [
        {
            id: '1',
            title: 'Booking Amount',
            receiptNo: 'RM001',
            status: 'Paid',
            amount: '₹5,66,255',
            dueDate: '25/5/2025',
            unpaidAmount: '₹0',
        },
        {
            id: '2',
            title: '30 Days from booking',
            receiptNo: 'RM002',
            status: 'Partial Paid',
            amount: '₹5,66,255',
            dueDate: '25/5/2025',
            unpaidAmount: '₹0',
        },
        {
            id: '3',
            title: 'Basement Slab of respective block',
            receiptNo: 'RM003',
            status: 'Unpaid',
            amount: '₹5,66,255',
            dueDate: '25/5/2025',
            unpaidAmount: '₹0',
        },
    ];
    const [filteredPayments, setFilteredPayments] = useState(paymentData);

    useEffect(() => {
        if (searchText.trim() === '') {
            setFilteredPayments(paymentData);
        } else {
            const lowerSearch = searchText.toLowerCase();
            const filtered = paymentData.filter(item =>
                item.title.toLowerCase().includes(lowerSearch) ||
                item.receiptNo.toLowerCase().includes(lowerSearch) ||
                item.status.toLowerCase().includes(lowerSearch)
            );
            setFilteredPayments(filtered);
        }
    }, [searchText]);



    const renderTab = (label: any, index: number) => (
        <TouchableOpacity key={`key_${index}`} onPress={() => setActiveTab(label)} style={styles.tabItem}>
            <BaseTextBold style={[styles.tabBaseText, activeTab === label && styles.activeTabBaseText]}>
                {label}
            </BaseTextBold>
            {activeTab === label && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
    );

    return (
        <View style={{ flex: 1 }}>
            <BackButton onPress={()=>navigation.goBack()} />
            <DocumentViewer visible={showViewer}
                onClose={() => setShowViewer(false)}
                uri="https://www.princexml.com/samples/invoice-colorful/invoicesample.pdf" // or .png, .jpg
            />
            <ScrollView style={styles.container}>

                <BaseTextBold style={styles.projectTitle}>Ramky One Odyssey</BaseTextBold>
                <BaseText style={styles.bookingId}>Booking ID: 0090</BaseText>

                <ApplicantCard
                    label="First Applicant"
                    name="Ayush Mehta"
                    color="#4AA2E9"
                    icon={Imagepath.BLUE_PERSON_SVG}
                />
                <ApplicantCard
                    label="Second Applicant"
                    name="Rekha Mehta"
                    color="#F7931E"
                    icon={Imagepath.ORANGE_PERSON_SVG}
                />
                <View style={styles.infoCard}>
                    <View style={styles.tabsContainer}>
                        {['Booking Details', 'Documents', 'Payment Plan'].map(renderTab)}
                    </View>

                    {activeTab === 'Booking Details' && (
                        <View style={styles.detailsContainer}>
                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Booking Date:</BaseTextBold>
                                    <BaseText style={styles.value}>12/06/2024</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>No. of car parks:</BaseTextBold>
                                    <BaseText style={styles.value}>2</BaseText>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Flat/Villa:</BaseTextBold>
                                    <BaseText style={styles.value}>Flat</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Property Value (GST Ex.):</BaseTextBold>
                                    <BaseText style={styles.value}>2,11,69,460.00</BaseText>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Tower/Block/Villa:</BaseTextBold>
                                    <BaseText style={styles.value}>Block A</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Other Charges (GST Ex.):</BaseTextBold>
                                    <BaseText style={styles.value}>-</BaseText>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Unit Type:</BaseTextBold>
                                    <BaseText style={styles.value}>2BHK</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Maintenance:</BaseTextBold>
                                    <BaseText style={styles.value}>-</BaseText>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Unit Number:</BaseTextBold>
                                    <BaseText style={styles.value}>801</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Corpus Fund:</BaseTextBold>
                                    <BaseText style={styles.value}>-</BaseText>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Square Feet:</BaseTextBold>
                                    <BaseText style={styles.value}>1235</BaseText>
                                </View>
                                <View style={styles.column}>
                                    <BaseTextBold style={styles.label}>Legal & Documentation Charges:</BaseTextBold>
                                    <BaseText style={styles.value}>-</BaseText>
                                </View>
                            </View>
                        </View>
                    )}

                    {activeTab === 'Documents' && (
                        <View style={styles.detailsContainer}>
                            {[
                                'Booking Form',
                                'Invoice Copy',
                                'Agreement of Sale',
                                'Sale Deed',
                                'Sale Deed Acknowledgement',
                                'Handover & Possession Letter',
                            ].map((doc, index) => (
                                <View key={index} style={styles.docRow}>
                                    <BaseText style={styles.docTitle}>{doc}</BaseText>
                                    <View style={styles.docIcons}>
                                        <Imagepath.ATTACHMENT_SVG  onPress={() => setShowViewer(true)} />
                                        <Imagepath.DownloadIcon  onPress={() => setShowViewer(true)} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                    {activeTab === 'Payment Plan' && (
                        <View style={styles.detailsContainer}>
                            {/* Top 3 summary boxes */}
                            <View style={styles.summaryRow}>
                                <View style={[styles.summaryBox, { backgroundColor: '#0074B7' }]}>
                                    <BaseTextBold style={styles.summaryAmount}>₹29.9 L</BaseTextBold>
                                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                                    <BaseText style={styles.summaryLabel}>Total Amount</BaseText>
                                </View>
                                <View style={[styles.summaryBox, { backgroundColor: '#E77817' }]}>
                                    <BaseTextBold style={styles.summaryAmount}>₹22.2 L</BaseTextBold>
                                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                                    <BaseText style={styles.summaryLabel}>Amount Due</BaseText>
                                </View>
                                <View style={[styles.summaryBox, { backgroundColor: '#21B354' }]}>
                                    <BaseTextBold style={styles.summaryAmount}>₹7.6 L</BaseTextBold>
                                    <BaseText style={styles.summarySubBaseText}>+GST</BaseText>
                                    <BaseText style={styles.summaryLabel}>Amount Paid</BaseText>
                                </View>
                            </View>

                            {/* Filters */}
                            <View style={styles.filterRow}>
                                <DropdownModal
                                    placeholder={'All'}
                                    data={filterList}
                                    onSelect={(item:any) => {
                                    }}
                                    style={styles.dropdown}
                                />
                                <View style={styles.searchBox}>
                                    <Imagepath.SEARCH_SVG />
                                    <TextInput
                                        placeholder="Search"
                                        placeholderTextColor="#585858"
                                        style={{ marginLeft: 8, flex: 1, padding: 0, color: '#000' }}
                                        value={searchText}
                                        onChangeText={Text => setSearchText(Text)}
                                    />
                                </View>
                            </View>

                            {/* Coming Soon */}
                            <View style={styles.comingSoonBanner}>
                                <BaseTextBold style={styles.comingSoonBaseText}>Payment gateway “COMING SOON”</BaseTextBold>
                            </View>

                            {filteredPayments.map((item, index) => (
                                <View style={styles.paymentCard} key={`pay_${index}`}>
                                    <BaseTextBold style={styles.paymentTitle} numberOfLines={1} ellipsizeMode="tail">
                                        {item.title}
                                    </BaseTextBold>
                                    <BaseText style={styles.paymentSub}>Receipt No: {item.receiptNo}</BaseText>

                                    {/* Status Badge */}
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            item.status === 'Paid'
                                                ? { backgroundColor: '#23A455' }
                                                : item.status === 'Partial Paid'
                                                    ? { backgroundColor: '#0079D0' }
                                                    : { backgroundColor: '#FFA500' },
                                        ]}
                                    >
                                        <BaseText style={styles.statusBaseText}>{item.status}</BaseText>
                                    </View>

                                    <BaseText style={styles.alignment}>Amount: {item.amount}</BaseText>
                                    <BaseText style={styles.alignment}>Due Date: {item.dueDate}</BaseText>
                                    <BaseText style={styles.alignment}>Unpaid Amount: {item.unpaidAmount}</BaseText>

                                    <View style={styles.paymentActions}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flex: 1, marginRight: 50,gap:15 }}>
                                            <TouchableOpacity style={styles.iconCircle}>
                                                <Imagepath.EYE_BLUE_SVG />
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.iconCircle}>
                                                <Imagepath.DOWNLOAD_BLUE_SVG />
                                            </TouchableOpacity>
                                        </View>

                                        <TouchableOpacity
                                            style={[
                                                styles.payNowButton,
                                                styles.payNowDisabled,
                                            ]}
                                            disabled={item.status === 'Paid'}
                                        >
                                            <BaseText
                                                style={{
                                                    color: item.status === 'Paid' ? '#999' : '#000',
                                                    fontWeight: '500',textAlign: 'center'
                                                }}
                                            >
                                                Pay Now
                                            </BaseText>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}

                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F6F9',
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    backBaseText: {
        fontSize: 16,
        marginLeft: 6,
        color: '#000',
    },
    projectTitle: {
        fontSize: 18,
        marginTop:70,
        marginBottom:10
    },
    bookingId: {
        fontSize: 14,
        color: '#777',
        marginBottom:25
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    cardLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
        color: '#222',
    },
    cardName: {
        fontSize: 14,
        color: '#444',
        marginBottom: 8,
    },
    detailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailsLink: {
        fontSize: 13,
        color: GlobalStyles.colors.Dark_Blue,
        marginRight: 4,
    },
    cardIcon: {
        width: 80,
        height: 40,
        resizeMode: 'contain',
    },
    iconContainer: {
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        marginRight: 20,
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        // borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
    },
    tabItem: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderColor: '#eee',
    },
    tabBaseText: {
        fontSize: 14,
        color: '#282828',
        fontWeight: '400',
    },
    activeTabBaseText: {
        color: '#02468F',
        fontWeight: '600',
    },
    tabIndicator: {
        height: 3,
        backgroundColor: '#02468F',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    docRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    docTitle: {
        fontSize: 16,
        color: '#232323',
        fontWeight: '400',
        flex: 1,
    },
    docIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 86,
        justifyContent: 'space-between'
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    summaryBox: {
        flex: 1,
        borderRadius: 8,
        padding: 10,
        marginHorizontal: 4,
    },
    summaryAmount: {
        fontSize: 16,
        color: '#fff',
        left :7
    },
    summarySubBaseText: {
        fontSize: 12,
        color: '#fff',
        left:7,
        top:4
        
    },
    summaryLabel: {
        fontSize: 10,
        color: '#fff',
        marginTop: 4,
        top:8,
        marginBottom:10
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    dropdown: {
        backgroundColor: '#ffffff',
        padding: 10,
        borderRadius: 20,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#D8D8D8',
        flexDirection: 'row',
        // width: '48%'
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D8D8D8',
        padding: 10,
        borderRadius: 20,
        paddingHorizontal: 16,
        width: '48%'
    },
    comingSoonBanner: {
        backgroundColor: '#FFD700',
        padding: 8,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    comingSoonBaseText: {
        fontStyle: 'italic',
        fontWeight:'bold'
    },
    paymentCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 0.7,
        borderColor: '#EBEAEA'
    },
    paymentTitle: {
        fontSize: 15,
        marginBottom: 4,
    },
    paymentSub: {
        fontSize: 13,
        color: '#666',
        marginBottom: 6,
        top:5,
        bottom:10
    },
    statusBadgePaid: {
        alignSelf: 'flex-start',
        backgroundColor: '#21B354',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
        top:5
    
    },
    statusBadgePartial: {
        alignSelf: 'flex-start',
        backgroundColor: '#007AFF',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
    },
    statusBaseText: {
        fontSize: 12,
        color: '#fff',
    },
    paymentActions: {
        flexDirection: 'row',
        marginTop: 12,
        justifyContent: 'space-around',
    },
    iconCircle: {
        backgroundColor: '#0079D0',
        padding: 10,
        borderRadius: 25,
        alignItems:'center',
        justifyContent:'center',
        height: 40,
        width: 40
    },
    statusBadge: {
        alignSelf: 'flex-start',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 10,
        marginTop:10
    },
    payNowButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        // marginLeft: 'auto',
    },
    payNowDisabled: {
        flex: 1,
        borderColor: '#ccc',
        backgroundColor: '#f2f2f2',
    },
    detailsContainer: {
        padding: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    column: {
        flex: 1,
        paddingRight: 4,
    },
    label: {
        fontSize: 14,
        color: '#232323',
        fontWeight: '500'
    },
    value: {
        fontSize: 14,
        fontWeight: '400',
        color: '#585858',
        marginTop: 2,
        fontFamily: 'SF Pro'
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    alignment:{
        marginTop:7,
        bottom:10
    },
});

export default BookingDetailsScreen;
