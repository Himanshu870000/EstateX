import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  AppState,
} from 'react-native';
import * as Progress from 'react-native-progress';
import CarouselCard from '../components/CarouselCard';
import { useNavigation } from '@react-navigation/native';
import ConstructionChart from '../components/ConstructionChart';
import ReferImage from '../assets/SVGImages/refer.svg';
import FaqMsg from '../assets/SVGImages/faqMsg.svg';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import Imagepath from '../Utils/imagepath';
import FastImage from 'react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardData } from '../redux/Slices/authSlice/thunk';

const { width } = Dimensions.get('window');

const DashboardScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const dispatch = useDispatch();
  const dashboardData = useSelector((state:AppState) => state.user.dashboardData);
  const currentUser = useSelector((state: AppState) => state.user?.userInfo);

    useEffect(() => {
      const params = {
        user_id: '005J20000023FRWIA2',
      };
  
      dispatch(getDashboardData(params))
        .unwrap()
        .then(response => {
          // console.log('Dashboard response:', response);
        })
        .catch(error => {
          console.error('Error fetching dashboard data:', error);
        });
    }, [dispatch]);
  
    // console.log('dashboardDatadashboardData-->', dashboardData);
  

  const renderProgressCard = (
    title: string,
    percent: number,
    color: string,
    subText: string,
    nav: keyof RootStackParamList | ''
  ) => (
    <TouchableOpacity
      style={styles.progressCard}
      onPress={() => {
        if (nav) navigation.navigate(nav);
      }}
    >
      <Text style={styles.progressTitle}>{title}</Text>
      <Progress.Circle
        size={100}
        progress={percent / 100}
        showsText={false}
        thickness={18}
        color={color}
        unfilledColor="#eee"
        borderWidth={0}
      />
      <View style={styles.progressTextWrap}>
        <Text style={styles.progressLabel}>{percent}%</Text>
        <Text style={styles.progressSubText}>{subText}</Text>
      </View>
    </TouchableOpacity>
  );

  const SHORTCUTS: {
    label: string;
    component?: React.FC<any>;
    screen?: keyof RootStackParamList;
  }[] = [
    { label: 'Bookings', component: Imagepath.BOOKINGS_SVG, screen: 'Bookings' },
    { label: 'Payments', component: Imagepath.PAYMENTS_SVG, screen: 'InvoiceList' },
    { label: 'Unit Details', component: Imagepath.UNIT_SVG, screen: 'UnitDetailList' },
    { label: 'Banking Partners', component: Imagepath.BANK_SVG, screen: 'Bank' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ padding: 12,}}>
          <View style={{ flexDirection: 'row',justifyContent:'space-between'  }}>
            <Text style={styles.welcomeText}>Welcome {currentUser?.customerData?.matchedUser?.Name}</Text>
            <FastImage
              source={Imagepath.HI_GIF}
              style={{ width: 80, height: 80, marginBottom: 20 }}
            />
          </View>
          <Text style={styles.dateText}>
            {new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </Text>
        </View>
        {/* Image Card */}
        {dashboardData?.banner_images_url &&<CarouselCard banner_images_url={dashboardData?.banner_images_url} />}

        {/* Shortcuts */}
        <View style={styles.card}>
          {SHORTCUTS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.item}
              onPress={() => {
                if (item.screen) navigation.navigate(item.screen);
              }}
            >
              {item.component && <item.component width={30} height={30} />}
              <Text style={styles.label}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ConstructionChart construction_status={dashboardData?.construction_status}/>

        {/* Documents */}
        <TouchableOpacity style={styles.infoCard} onPress={() => navigation.navigate("DocumentListScreen")}>
          <View>
            <Text style={styles.infoTitle}>Documents</Text>
            <Text style={styles.infoSub}>My Documents, Project Documents</Text>
          </View>
          <Imagepath.DOCUMENTS_SVG style={{ position: 'absolute', bottom: 0, right: 10 }} />
        </TouchableOpacity>

        {/* TDS */}
        <TouchableOpacity style={styles.infoCard} onPress={() => navigation.navigate('TdsScreen')}>
          <View>
            <Text style={styles.infoTitle}>How to pay TDS?</Text>
            <Text style={styles.infoSub}>A Step-by-step guide to TDS payment</Text>
          </View>
          <Imagepath.TDS_SVG style={{ position: 'absolute', bottom: 0, right: 10 }} />
        </TouchableOpacity>

        {/* Progress Cards */}
        {dashboardData && <View style={styles.progressGrid}>
          {renderProgressCard('Payments', dashboardData?.payment_completion_percentage, '#a855f7', 'Complete', 'InvoiceList')}
          {renderProgressCard('Handover', dashboardData?.handover_completion_percentage, '#22c55e', 'Complete', 'HandoverList')}
          {renderProgressCard('Support', dashboardData?.support_completion_percentage, '#f97316', 'Pending', 'SupportScreen')}
          {renderProgressCard('Refer & Earn', dashboardData?.refer_completion_percentage, '#3b82f6', 'Accepted', 'ReferralList')}
        </View>}

        {/* Refer & Earn */}
        <View style={styles.referralCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.referralText}>
              You love Ramky, your friends are going to love us too.
            </Text>
            <TouchableOpacity style={styles.referralButton} onPress={() => navigation.navigate("ReferralList")}>
              <Text style={styles.referralButtonText}>Refer & Earn Now</Text>
            </TouchableOpacity>
          </View>
          <ReferImage width={100} height={100} style={styles.referralImage} />
        </View>

        {/* FAQs */}
        <TouchableOpacity style={styles.faqCard} onPress={() => navigation.navigate('FaqScreen')}>
          <View>
            <Text style={styles.faqTitle}>FAQs</Text>
            <Text style={styles.faqSubtitle}>Billing, Agreement, Home Loan, etc.</Text>
          </View>
          <FaqMsg width={90} height={100} style={[styles.referralImage, { top: 20, right: 20 }]} />
        </TouchableOpacity>

        {/* Help Section */}
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>We got your back!</Text>
          <View style={styles.helpRow}>
            {[
              { icon: <Imagepath.BLOGS_SVG />, label: 'Blogs', screen: 'BlogList' },
              { icon: <Imagepath.CALENDAR_HOME_SVG/>, label: 'Calendar' },
              { icon: <Imagepath.SCAN_SVG/>, label: 'Scan N Pay' },
              { icon: <Imagepath.SERVICE_HOME_SVG/>, label: 'Services', screen: 'Service' },
            ].map((item, index) => {
              const isTouchable = !!item.screen;
              const content = (
                <>
                  {item.icon}
                  <Text style={styles.helpLabel}>{item.label}</Text>
                </>
              );

              return isTouchable ? (
                <TouchableOpacity
                  key={index}
                  style={styles.helpItem}
                  onPress={() => navigation.navigate(item.screen!)}
                >
                  {content}
                </TouchableOpacity>
              ) : (
                <View key={index} style={styles.helpItem}>
                  {content}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;



const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GlobalStyles.colors.Light_Grey },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
  },
  logo: { width: 36, height: 36, resizeMode: 'contain', marginRight: 12 },
  welcomeText: { fontSize: 20, fontWeight: '700', marginTop: 20, marginLeft: 20 },
  dateText: { fontSize: 14, color: GlobalStyles.colors.Dark_Grey, marginLeft: 20, marginTop: -40, marginBottom: 30 },
  iconWrap: { flexDirection: 'row', alignItems: 'center' },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingVertical: 16,
    marginBottom: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  item: {
    alignItems: 'center',
    width: 80,
  },
  label: {
    fontSize: 13,
    color: '#000',
    textAlign: 'center',
    marginTop: 6,
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 30,
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    marginBottom:10
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    right:20
  },
  infoSub: {
    fontSize: 14,
    color: '#777',
    marginTop: 4,
    width: width * 0.55,
    right:20
  },
  infoImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  progressGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  progressCard: {
    width: width / 2.2,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  progressTextWrap: {
    position: 'absolute',
    top: 50,
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginTop:35
  },
  progressSubText: {
    fontSize: 10,
    color: '#666',
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom:20
  },
  referralCard: {
    flexDirection: 'row',
    backgroundColor: GlobalStyles.colors.Dark_Blue,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    alignItems: 'center',
  },
  referralText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  referralButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop:15
  },
  referralButtonText: {
    fontSize: 14,
    color: '#19253D',
    fontWeight: '600',
  },
  referralImage: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    marginLeft: 12,
  
  },
  faqCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  faqTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: "#232323",
    left:8,
  
  },
  faqSubtitle: {
    fontSize: 14,
    color: '#585858',
    marginTop: 4,
    width: '60%',
    left:8
  },
  helpCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  helpRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  helpItem: {
    alignItems: 'center',
    width: 60,
  },
  helpLabel: {
    fontSize: 11,
    color: '#333',
    marginTop: 6,
    textAlign: 'center',
  },
  headingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  hiEmoji: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },

  headerWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  textContainer: {
    flexDirection: 'column',
  },
  gifIcon: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  tdsImageContainer: {
    position: 'relative',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: 60,
    height: 60,
  },
  tdsImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  tdsOverlayText: {
    position: 'absolute',
    bottom: 4,
    fontSize: 14,
    fontWeight: 'bold',
    color: GlobalStyles.colors.White,
    paddingHorizontal: 4,
    borderRadius: 4,
    textAlign: 'left',
    marginRight: 20
  },

});
