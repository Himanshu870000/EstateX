import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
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

const ApplicantCard = ({ label, name, color, icon }: any) => {
    const navigation: any = useNavigation();
    const IconComponent = icon;



    return (
        <View style={styles.card}>
            <View>
                <Text style={styles.cardLabel}>{label}</Text>
                <Text style={styles.cardName}>{name}</Text>
                <TouchableOpacity style={styles.detailsRow} onPress={() => navigation.navigate("ApplicantDetailsScreen")}>
                    <Text style={styles.detailsLink}>View details</Text>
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


const BookingDetailsScreen = ({ route }: any) => {
    const [activeTab, setActiveTab] = useState('Booking Details');
    const [showViewer, setShowViewer] = useState(false);
    const [currentDocUrl, setCurrentDocUrl] = useState('');
    const [searchText, setSearchText] = useState('');
    const [filterList, setFilterList] = useState<any>([
        { label: 'All', value: 0 },
        { label: 'Option1', value: 1 },
        { label: 'Option2', value: 2 },
    ]);
    const { booking_data } = route.params;

    console.log(route?.params?.booking_data);
    const navigation = useNavigation()

    const paymentData = booking_data?.payment_plan?.payment_list || [];
    const [filteredPayments, setFilteredPayments] = useState(paymentData);

    useEffect(() => {
        if (searchText.trim() === '') {
            setFilteredPayments(paymentData);
        } else {
            const lowerSearch = searchText.toLowerCase();
            const filtered = paymentData.filter(item =>
                item.payment_name.toLowerCase().includes(lowerSearch) ||
                item.reciept_no.toLowerCase().includes(lowerSearch) ||
                item.payment_status.toLowerCase().includes(lowerSearch)
            );
            setFilteredPayments(filtered);
        }
    }, [searchText, booking_data]);

    useEffect(() => {
        if (searchText.trim() === '') {
            setFilteredPayments(paymentData);
        } else {
            const lowerSearch = searchText.toLowerCase();
            const filtered = paymentData.filter(item =>
                item.payment_name.toLowerCase().includes(lowerSearch) ||
                item.receiptNo.toLowerCase().includes(lowerSearch) //||
                // item.payment_status.toLowerCase().includes(lowerSearch)
            );
            setFilteredPayments(filtered);
        }
    }, [searchText]);

    const formatToLakh = (amount: string) => {
        const num = parseFloat(amount.replace(/,/g, ''));
        if (isNaN(num)) return amount;
        return `${(num / 100000).toFixed(1)} L`;
    };




    const renderTab = (label: any, index: number) => (
        <TouchableOpacity key={`key_${index}`} onPress={() => setActiveTab(label)} style={styles.tabItem}>
            <Text style={[styles.tabText, activeTab === label && styles.activeTabText]}>
                {label}
            </Text>
            {activeTab === label && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
    );

    return (
        <View style={{ flex: 1 }}>
            <BackButton onPress={() => navigation.goBack()} />
            <DocumentViewer visible={showViewer}
                onClose={() => setShowViewer(false)}
                uri={currentDocUrl}// or .png, .jpg "https://www.princexml.com/samples/invoice-colorful/invoicesample.pdf" 
            />
            <ScrollView style={styles.container}>

                <Text style={styles.projectTitle}>{booking_data?.project}</Text>
                <Text style={styles.bookingId}>Booking ID: {booking_data?.booking_id}</Text>


                {booking_data?.applicants?.map((applicant: any, index: number) => (
                    <ApplicantCard
                        key={`applicant_${index}`}
                        label={applicant?.role}
                        name={applicant.name}
                        color={index === 0 ? "#4AA2E9" : "#F7931E"}
                        icon={index === 0 ? Imagepath.BLUE_PERSON_SVG : Imagepath.ORANGE_PERSON_SVG}
                    />
                ))}
                <View style={styles.infoCard}>
                    <View style={styles.tabsContainer}>
                        {['Booking Details', 'Documents', 'Payment Plan'].map(renderTab)}
                    </View>

                    {activeTab === 'Booking Details' && (
                        <View style={styles.detailsContainer}>
                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Booking Date:</Text>
                                    <Text style={styles.value}>12/06/2024</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>No. of car parks:</Text>
                                    <Text style={styles.value}>2</Text>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Flat/Villa:</Text>
                                    <Text style={styles.value}>Flat</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Property Value (GST Ex.):</Text>
                                    <Text style={styles.value}>2,11,69,460.00</Text>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Tower/Block/Villa:</Text>
                                    <Text style={styles.value}>Block A</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Other Charges (GST Ex.):</Text>
                                    <Text style={styles.value}>-</Text>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Unit Type:</Text>
                                    <Text style={styles.value}>2BHK</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Maintenance:</Text>
                                    <Text style={styles.value}>-</Text>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Unit Number:</Text>
                                    <Text style={styles.value}>801</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Corpus Fund:</Text>
                                    <Text style={styles.value}>-</Text>
                                </View>
                            </View>

                            <View style={styles.row}>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Square Feet:</Text>
                                    <Text style={styles.value}>1235</Text>
                                </View>
                                <View style={styles.column}>
                                    <Text style={styles.label}>Legal & Documentation Charges:</Text>
                                    <Text style={styles.value}>-</Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {activeTab === 'Documents' && (
                        <View style={styles.detailsContainer}>

                            {booking_data?.documents?.map((doc: any, index: number) => (
                                <View key={index} style={styles.docRow}>
                                    <Text style={styles.docTitle}>{doc.document_title}</Text>
                                    <View style={styles.docIcons}>
                                        <Imagepath.ATTACHMENT_SVG onPress={() => {
                                            setCurrentDocUrl(doc?.document_url)
                                            setShowViewer(true);
                                            // If using DocumentViewer, you need to pass the correct URL too
                                        }} />
                                        <Imagepath.DownloadIcon onPress={() => {
                                            // Logic to download or preview
                                        }} />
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
                                    <Text style={styles.summaryAmount}>₹{formatToLakh(booking_data.payment_plan.payment_summary.total)}</Text>
                                    <Text style={styles.summarySubText}>+GST</Text>
                                    <Text style={styles.summaryLabel}>Total Amount</Text>
                                </View>
                                <View style={[styles.summaryBox, { backgroundColor: '#E77817' }]}>
                                    <Text style={styles.summaryAmount}>₹{formatToLakh(booking_data.payment_plan.payment_summary.amount_due)}</Text>
                                    <Text style={styles.summarySubText}>+GST</Text>
                                    <Text style={styles.summaryLabel}>Amount Due</Text>
                                </View>
                                <View style={[styles.summaryBox, { backgroundColor: '#21B354' }]}>
                                    <Text style={styles.summaryAmount}>₹{formatToLakh(booking_data.payment_plan.payment_summary.amount_paid)}</Text>
                                    <Text style={styles.summarySubText}>+GST</Text>
                                    <Text style={styles.summaryLabel}>Amount Paid</Text>
                                </View>
                            </View>

                            {/* Filters */}
                            <View style={styles.filterRow}>
                                <DropdownModal
                                    placeholder={'Select'}
                                    data={filterList}
                                    onSelect={(item: any) => {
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
                                        onChangeText={text => setSearchText(text)}
                                    />
                                </View>
                            </View>

                            {/* Coming Soon */}
                            <View style={styles.comingSoonBanner}>
                                <Text style={styles.comingSoonText}>Payment gateway “COMING SOON”</Text>
                            </View>

                            {filteredPayments.map((item, index) => (
                                <View style={styles.paymentCard} key={`pay_${index}`}>
                                    <Text style={styles.paymentTitle} numberOfLines={1} ellipsizeMode="tail">
                                        {item.payment_name}
                                    </Text>
                                    <Text style={styles.paymentSub}>Receipt No: {item.reciept_no}</Text>

                                    {/* Status Badge */}
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            item.payment_status === 'Paid'
                                                ? { backgroundColor: '#23A455' }
                                                : item.payment_status === 'Partial Paid'
                                                    ? { backgroundColor: '#0079D0' }
                                                    : { backgroundColor: '#FFA500' },
                                        ]}
                                    >
                                        <Text style={styles.statusText}>{item.payment_status}</Text>
                                    </View>

                                    <Text style={styles.alignment}>Amount: ₹{item.amount}</Text>
                                    <Text style={styles.alignment}>Due Date: {item.due_date}</Text>
                                    <Text style={styles.alignment}>Unpaid Amount: ₹{item.unpaid_amount}</Text>

                                    <View style={styles.paymentActions}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flex: 1, marginRight: 50, gap: 15 }}>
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
                                            disabled={item.payment_status === 'Paid'}
                                        >
                                            <Text
                                                style={{
                                                    color: item.payment_status === 'Paid' ? '#999' : '#000',
                                                    fontWeight: '500', textAlign: 'center'
                                                }}
                                            >
                                                Pay Now
                                            </Text>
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
    backText: {
        fontSize: 16,
        marginLeft: 6,
        color: '#000',
    },
    projectTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 70,
        marginBottom: 10
    },
    bookingId: {
        fontSize: 14,
        color: '#777',
        marginBottom: 25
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
    tabText: {
        fontSize: 14,
        color: '#282828',
        fontWeight: '400',
    },
    activeTabText: {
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
        fontWeight: 'bold',
        color: '#fff',
        left: 7
    },
    summarySubText: {
        fontSize: 12,
        color: '#fff',
        left: 7,
        top: 4

    },
    summaryLabel: {
        fontSize: 10,
        color: '#fff',
        marginTop: 4,
        top: 8,
        marginBottom: 10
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
    comingSoonText: {
        fontWeight: 'bold',
        color: '#000',
        fontStyle: 'italic'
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
        fontWeight: 'bold',
        fontSize: 15,
        marginBottom: 4,
    },
    paymentSub: {
        fontSize: 13,
        color: '#666',
        marginBottom: 6,
        top: 5,
        bottom: 10
    },
    statusBadgePaid: {
        alignSelf: 'flex-start',
        backgroundColor: '#21B354',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
        top: 5

    },
    statusBadgePartial: {
        alignSelf: 'flex-start',
        backgroundColor: '#007AFF',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
    },
    statusText: {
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
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        width: 40
    },
    statusBadge: {
        alignSelf: 'flex-start',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 10,
        marginTop: 10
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
    alignment: {
        marginTop: 7,
        bottom: 10
    },
});

export default BookingDetailsScreen;
