import React from 'react';
import { View, StyleSheet } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'react-native-linear-gradient';
import { ThemeContext } from '../../theme/ThemeProvider';
import GlobalStyles from '../../assets/GlobalStyles/ColorCode';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

interface UnitDetailShimmerProps {
  colors: any;
}

const UnitDetailShimmer: React.FC<UnitDetailShimmerProps> = ({ colors }) => {
  const shimmerColors = colors.currentTheme === 'dark' 
    ? ['#2a2a2a', '#3a3a3a', '#2a2a2a']
    : ['#f0f0f0', '#e0e0e0', '#f0f0f0'];

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.headerSection}>
        <ShimmerPlaceholder
          style={styles.titleShimmer}
          shimmerColors={shimmerColors}
        />
        <ShimmerPlaceholder
          style={styles.subtitleShimmer}
          shimmerColors={shimmerColors}
        />
      </View>

      {/* Info Cards Section */}
      <View style={styles.cardRow}>
        <View style={[styles.infoCard, { backgroundColor: colors.bgcard }]}>
          <View style={styles.cardHeader}>
            <ShimmerPlaceholder
              style={styles.iconShimmer}
              shimmerColors={shimmerColors}
            />
            <ShimmerPlaceholder
              style={styles.cardTitleShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
          <ShimmerPlaceholder
            style={styles.cardContentShimmer}
            shimmerColors={shimmerColors}
          />
          <ShimmerPlaceholder
            style={styles.cardContentShimmer2}
            shimmerColors={shimmerColors}
          />
        </View>
      </View>

      <View style={styles.cardRow}>
        <View style={[styles.infoCard, { backgroundColor: colors.bgcard }]}>
          <View style={styles.cardHeader}>
            <ShimmerPlaceholder
              style={styles.iconShimmer}
              shimmerColors={shimmerColors}
            />
            <ShimmerPlaceholder
              style={styles.cardTitleShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
          <ShimmerPlaceholder
            style={styles.cardContentShimmer}
            shimmerColors={shimmerColors}
          />
        </View>
        <View style={[styles.infoCard, { backgroundColor: colors.bgcard }]}>
          <View style={styles.cardHeader}>
            <ShimmerPlaceholder
              style={styles.iconShimmer}
              shimmerColors={shimmerColors}
            />
            <ShimmerPlaceholder
              style={styles.cardTitleShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
          <ShimmerPlaceholder
            style={styles.cardContentShimmer}
            shimmerColors={shimmerColors}
          />
        </View>
      </View>

      {/* Accordion Sections */}
      {[1, 2, 3].map((index) => (
        <View key={index} style={[styles.accordion, { backgroundColor: colors.bgcard }]}>
          <View style={styles.accordionHeader}>
            <ShimmerPlaceholder
              style={styles.accordionTitleShimmer}
              shimmerColors={shimmerColors}
            />
            <ShimmerPlaceholder
              style={styles.arrowShimmer}
              shimmerColors={shimmerColors}
            />
          </View>
          <View style={styles.accordionContent}>
            {[1, 2, 3, 4, 5].map((itemIndex) => (
              <View key={itemIndex} style={styles.detailRow}>
                <ShimmerPlaceholder
                  style={styles.labelShimmer}
                  shimmerColors={shimmerColors}
                />
                <ShimmerPlaceholder
                  style={styles.valueShimmer}
                  shimmerColors={shimmerColors}
                />
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  headerSection: {
    marginTop: '12%',
    marginBottom: 20,
  },
  titleShimmer: {
    width: '70%',
    height: RFValue(16),
    borderRadius: 8,
    marginBottom: 10,
  },
  subtitleShimmer: {
    width: '50%',
    height: RFValue(12),
    borderRadius: 6,
  },
  cardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    minWidth: '45%',
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  iconShimmer: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  cardTitleShimmer: {
    width: '60%',
    height: RFValue(12),
    borderRadius: 6,
  },
  cardContentShimmer: {
    width: '100%',
    height: RFValue(11),
    borderRadius: 5,
    marginBottom: 4,
  },
  cardContentShimmer2: {
    width: '80%',
    height: RFValue(11),
    borderRadius: 5,
  },
  accordion: {
    borderWidth: 1,
    borderRadius: 14,
    marginVertical: 6,
    padding: 10,
    elevation: 1,
    marginBottom: 30,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  accordionTitleShimmer: {
    width: '60%',
    height: RFValue(13),
    borderRadius: 6,
  },
  arrowShimmer: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  accordionContent: {
    marginTop: 10,
    paddingLeft: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  labelShimmer: {
    width: '45%',
    height: RFValue(12),
    borderRadius: 6,
  },
  valueShimmer: {
    width: '35%',
    height: RFValue(12),
    borderRadius: 6,
  },
});

export default UnitDetailShimmer;
