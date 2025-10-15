import React from 'react';
import { View, StyleSheet } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'react-native-linear-gradient';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';
import { wp } from '../../Utils/Responsive';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

interface BookingDetailsShimmerProps {
  colors: any;
}

const BookingDetailsShimmer: React.FC<BookingDetailsShimmerProps> = ({ colors }) => {
  const shimmerColors = colors.currentTheme === 'dark' 
    ? ['#2a2a2a', '#3a3a3a', '#2a2a2a']
    : ['#f0f0f0', '#e0e0e0', '#f0f0f0'];

  return (
    <View style={styles.container}>
      {/* Project Title & Booking ID */}
      <View style={styles.headerSection}>
        <ShimmerPlaceholder
          style={styles.titleShimmer}
          shimmerColors={shimmerColors}
        />
        <ShimmerPlaceholder
          style={styles.bookingIdShimmer}
          shimmerColors={shimmerColors}
        />
      </View>

      {/* Project Image */}
      <ShimmerPlaceholder
        style={styles.projectImageShimmer}
        shimmerColors={shimmerColors}
      />

      {/* Applicant Cards */}
      {[1, 2].map((index) => (
        <View key={index} style={[styles.applicantCard, { backgroundColor: colors.bgcard, borderColor: colors.BorderColor }]}>
          <View style={styles.applicantCardContent}>
            <View>
              <ShimmerPlaceholder
                style={styles.applicantLabelShimmer}
                shimmerColors={shimmerColors}
              />
              <ShimmerPlaceholder
                style={styles.applicantNameShimmer}
                shimmerColors={shimmerColors}
              />
              <ShimmerPlaceholder
                style={styles.viewDetailsShimmer}
                shimmerColors={shimmerColors}
              />
            </View>
            <ShimmerPlaceholder
              style={styles.applicantIconShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
        </View>
      ))}

      {/* Info Card with Tabs */}
      <View style={[styles.infoCard, { backgroundColor: colors.bgcard, borderColor: colors.BorderColor }]}>
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {[1, 2, 3].map((index) => (
            <ShimmerPlaceholder
              key={index}
              style={styles.tabShimmer}
              shimmerColors={shimmerColors}
            />
          ))}
        </View>

        {/* Details Container */}
        <View style={styles.detailsContainer}>
          {/* Detail Rows */}
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <View key={index} style={styles.detailRow}>
              <View style={styles.detailColumn}>
                <ShimmerPlaceholder
                  style={styles.detailLabelShimmer}
                  shimmerColors={shimmerColors}
                />
                <ShimmerPlaceholder
                  style={styles.detailValueShimmer}
                  shimmerColors={shimmerColors}
                />
              </View>
              <View style={styles.detailColumn}>
                <ShimmerPlaceholder
                  style={styles.detailLabelShimmer}
                  shimmerColors={shimmerColors}
                />
                <ShimmerPlaceholder
                  style={styles.detailValueShimmer}
                  shimmerColors={shimmerColors}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 100,
  },
  headerSection: {
    marginTop: wp('2'),
    marginBottom: 20,
  },
  titleShimmer: {
    width: '70%',
    height: RFValue(16),
    borderRadius: 8,
    marginBottom: 8,
  },
  bookingIdShimmer: {
    width: '50%',
    height: RFValue(12),
    borderRadius: 6,
    marginBottom: 20,
  },
  projectImageShimmer: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 16,
  },
  applicantCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: GlobalStyles.colors.ShadowColor,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  applicantCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  applicantLabelShimmer: {
    width: 100,
    height: RFValue(12),
    borderRadius: 6,
    marginBottom: 8,
  },
  applicantNameShimmer: {
    width: 150,
    height: RFValue(12),
    borderRadius: 6,
    marginBottom: 8,
  },
  viewDetailsShimmer: {
    width: 80,
    height: RFValue(9),
    borderRadius: 6,
  },
  applicantIconShimmer: {
    width: 60,
    height: 80,
    borderRadius: 12,
  },
  infoCard: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: GlobalStyles.colors.ShadowColor,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginTop: wp('2'),
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginBottom: 16,
    gap: 8,
  },
  tabShimmer: {
    flex: 1,
    height: 40,
    borderRadius: 8,
  },
  detailsContainer: {
    padding: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  detailColumn: {
    flex: 1,
  },
  detailLabelShimmer: {
    width: '80%',
    height: RFValue(12),
    borderRadius: 6,
    marginBottom: 4,
  },
  detailValueShimmer: {
    width: '60%',
    height: RFValue(12),
    borderRadius: 6,
  },
});

export default BookingDetailsShimmer;




