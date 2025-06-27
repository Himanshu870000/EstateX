import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    FlatList,
} from 'react-native';
import Imagepath from '../Utils/imagepath';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Card from '../ReusableComponents/Card';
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


const BookingDetailsScreen = () => {
    const [activeTab, setActiveTab] = useState('Booking Details');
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


    const renderTab = (label: any) => (
        <TouchableOpacity onPress={() => setActiveTab(label)} style={styles.tabItem}>
            <Text style={[styles.tabText, activeTab === label && styles.activeTabText]}>
                {label}
            </Text>
            {activeTab === label && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
    );

    return (
        <View style={{flex:1}}>
            <BackButton onPress={() => navigation.goBack()} />
            <ScrollView style={styles.container}>
                <Text style={styles.projectTitle}>Ramky One Odyssey</Text>
                <Text style={styles.bookingId}>Booking ID: 0090</Text>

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
                        {[
                            'Booking Form',
                            'Invoice Copy',
                            'Agreement of Sale',
                            'Sale Deed',
                            'Sale Deed Acknowledgement',
                            'Handover & Possession Letter',
                        ].map((doc, index) => (
                            <View key={index} style={styles.docRow}>
                                <Text style={styles.docTitle}>{doc}</Text>
                                <View style={styles.docIcons}>
                                    <Image source={require('../assets/eyeicon.png')} style={{ height: 20, width: 20, marginRight: 10 }} />
                                    {/* <Icon name="download-outline" size={20} color="#000" /> */}
                                </View>
                            </View>
                        ))}
                    </View>
                )}
                {activeTab === 'Payment Plan' && (
                    <View style={styles.detailsContainer}>
                        {/* Top 3 summary boxes */}
                        <View style={styles.summaryRow}>
                            <View style={[styles.summaryBox, { backgroundColor: '#0079D0' }]}>
                                <Text style={styles.summaryAmount}>₹29.9 L</Text>
                                <Text style={styles.summarySubText}>+GST</Text>
                                <Text style={styles.summaryLabel}>Total Amount</Text>
                            </View>
                            <View style={[styles.summaryBox, { backgroundColor: '#F7941D' }]}>
                                <Text style={styles.summaryAmount}>₹22.2 L</Text>
                                <Text style={styles.summarySubText}>+GST</Text>
                                <Text style={styles.summaryLabel}>Amount Due</Text>
                            </View>
                            <View style={[styles.summaryBox, { backgroundColor: '#23A455' }]}>
                                <Text style={styles.summaryAmount}>₹7.6 L</Text>
                                <Text style={styles.summarySubText}>+GST</Text>
                                <Text style={styles.summaryLabel}>Amount Paid</Text>
                            </View>
                        </View>

                        {/* Filters */}
                        <View style={styles.filterRow}>
                            <TouchableOpacity style={styles.dropdown}>
                                <Text style={{ color: '#000' }}>▼ All</Text>
                            </TouchableOpacity>
                            <View style={styles.searchBox}>
                                <Icon name="search-outline" size={18} color="#999" />
                                <Text style={{ marginLeft: 6, color: '#888' }}>Search</Text>
                            </View>
                        </View>

                        {/* Coming Soon */}
                        <View style={styles.comingSoonBanner}>
                            <Text style={styles.comingSoonText}>Payment gateway “COMING SOON”</Text>
                        </View>

                        <FlatList
                            data={paymentData}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={{ paddingBottom: 20 }}
                            renderItem={({ item }) => (
                                <View style={styles.paymentCard}>
                                    <Text style={styles.paymentTitle} numberOfLines={1} ellipsizeMode="tail">
                                        {item.title}
                                    </Text>
                                    <Text style={styles.paymentSub}>Receipt No: {item.receiptNo}</Text>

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
                                        <Text style={styles.statusText}>{item.status}</Text>
                                    </View>

                                    <Text>Amount: {item.amount}</Text>
                                    <Text>Due Date: {item.dueDate}</Text>
                                    <Text>Unpaid Amount: {item.unpaidAmount}</Text>

                                    <View style={styles.paymentActions}>
                                        <TouchableOpacity style={styles.iconCircle}>
                                            <Icon name="eye-outline" size={20} color="#fff" />
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.iconCircle}>
                                            <Icon name="download-outline" size={20} color="#fff" />
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[
                                                styles.payNowButton,
                                                item.status === 'Paid' && styles.payNowDisabled,
                                            ]}
                                            disabled={item.status === 'Paid'}
                                        >
                                            <Text
                                                style={{
                                                    color: item.status === 'Paid' ? '#999' : '#000',
                                                    fontWeight: '500',
                                                }}
                                            >
                                                Pay Now
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        />

                    </View>
                )}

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
        borderRadius: 16,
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
        fontSize: 13,
        color: '#999',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#0057B8',
        fontWeight: '600',
    },
    tabIndicator: {
        height: 2,
        backgroundColor: '#0057B8',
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
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    docTitle: {
        fontSize: 14,
        color: '#222',
        flex: 1,
    },
    docIcons: {
        flexDirection: 'row',
        alignItems: 'center',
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
    },
    summarySubText: {
        fontSize: 12,
        color: '#fff',
    },
    summaryLabel: {
        fontSize: 13,
        color: '#fff',
        marginTop: 4,
    },
    filterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    dropdown: {
        backgroundColor: '#f3f3f3',
        padding: 10,
        borderRadius: 20,
        paddingHorizontal: 16,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f3f3f3',
        padding: 10,
        borderRadius: 20,
        paddingHorizontal: 16,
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
    },
    paymentCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 0.7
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
    },
    statusBadgePaid: {
        alignSelf: 'flex-start',
        backgroundColor: '#23A455',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
    },
    statusBadgePartial: {
        alignSelf: 'flex-start',
        backgroundColor: '#0079D0',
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
    },
    iconCircle: {
        backgroundColor: '#0079D0',
        padding: 10,
        borderRadius: 25,
        marginRight: 10,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 6,
    },
    payNowButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        marginLeft: 'auto',
    },
    payNowDisabled: {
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
        paddingRight: 8,
    },
    label: {
        fontSize: 13,
        color: '#555',
    },
    value: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
        marginTop: 2,
    },



});

export default BookingDetailsScreen;
