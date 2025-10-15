import React from 'react';
import { View, StyleSheet } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'react-native-linear-gradient';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

interface InvoiceDetailsShimmerProps {
  colors: any;
}

const InvoiceDetailsShimmer: React.FC<InvoiceDetailsShimmerProps> = ({ colors }) => {
  const shimmerColors = colors.currentTheme === 'dark' 
    ? ['#2a2a2a', '#3a3a3a', '#2a2a2a']
    : ['#f0f0f0', '#e0e0e0', '#f0f0f0'];

  return (
    <View style={styles.container}>
      {/* Project Name & Booking ID */}
      <View style={styles.headerSection}>
        <ShimmerPlaceholder
          style={styles.projectNameShimmer}
          shimmerColors={shimmerColors}
        />
        <ShimmerPlaceholder
          style={styles.bookingIdShimmer}
          shimmerColors={shimmerColors}
        />
      </View>

      {/* Filter Dropdown */}
      <ShimmerPlaceholder
        style={styles.dropdownShimmer}
        shimmerColors={shimmerColors}
      />

      {/* Status Tags Row */}
      <View style={styles.statusRow}>
        {[1, 2, 3].map((index) => (
          <ShimmerPlaceholder
            key={index}
            style={styles.statusTagShimmer}
            shimmerColors={shimmerColors}
          />
        ))}
      </View>

      {/* Coming Soon Banner */}
      <ShimmerPlaceholder
        style={styles.bannerShimmer}
        shimmerColors={shimmerColors}
      />

      {/* Invoice Cards */}
      {[1, 2, 3].map((index) => (
        <View key={index} style={[styles.invoiceCard, { backgroundColor: colors.bgcard, borderColor: colors.BorderColor }]}>
          {/* Card Title */}
          <ShimmerPlaceholder
            style={styles.cardTitleShimmer}
            shimmerColors={shimmerColors}
          />
          
          {/* Card Subtitle */}
          <ShimmerPlaceholder
            style={styles.cardSubtitleShimmer}
            shimmerColors={shimmerColors}
          />

          {/* Card Details (8 lines) */}
          {[1, 2, 3, 4, 5, 6, 7, 8].map((lineIndex) => (
            <ShimmerPlaceholder
              key={lineIndex}
              style={styles.cardLineShimmer}
              shimmerColors={shimmerColors}
            />
          ))}

          {/* Status Tags */}
          <View style={styles.cardTagsRow}>
            <ShimmerPlaceholder
              style={styles.cardTagShimmer}
              shimmerColors={shimmerColors}
            />
          </View>

          {/* Action Icons */}
          <View style={styles.actionRow}>
            <ShimmerPlaceholder
              style={styles.actionIconShimmer}
              shimmerColors={shimmerColors}
            />
            <ShimmerPlaceholder
              style={styles.actionIconShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerSection: {
    marginTop: '15%',
    marginBottom: 20,
  },
  projectNameShimmer: {
    width: '70%',
    height: RFValue(16),
    borderRadius: 8,
    marginBottom: 8,
  },
  bookingIdShimmer: {
    width: '50%',
    height: RFValue(14),
    borderRadius: 6,
    marginBottom: 20,
  },
  dropdownShimmer: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    paddingHorizontal: 4,
    gap: 8,
  },
  statusTagShimmer: {
    flex: 1,
    height: 44,
    borderRadius: 90,
  },
  bannerShimmer: {
    width: '100%',
    height: 28,
    borderRadius: 6,
    marginTop: 12,
    marginBottom: 20,
  },
  invoiceCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    elevation: 2,
    shadowColor: GlobalStyles.colors.ShadowColor,
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTitleShimmer: {
    width: '80%',
    height: RFValue(14),
    borderRadius: 6,
    marginBottom: 12,
  },
  cardSubtitleShimmer: {
    width: '60%',
    height: RFValue(11),
    borderRadius: 6,
    marginBottom: 12,
  },
  cardLineShimmer: {
    width: '90%',
    height: RFValue(12),
    borderRadius: 6,
    marginBottom: 6,
  },
  cardTagsRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  cardTagShimmer: {
    width: 80,
    height: 28,
    borderRadius: 20,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  actionIconShimmer: {
    width: 40,
    height: 40,
    borderRadius: 25,
  },
});

export default InvoiceDetailsShimmer;




