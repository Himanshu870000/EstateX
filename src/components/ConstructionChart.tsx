import React, { useContext } from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import LinearGradient from 'react-native-linear-gradient';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import { RFValue } from 'react-native-responsive-fontsize';
import { ThemeContext } from '../theme/ThemeProvider';

const MAX_BAR_HEIGHT = 140;
const CHART_HEIGHT = 180;
const GRID_LINE_COUNT = 5;

const ConstructionChart = ({construction_status}: any) => {
  const { colors } = useContext(ThemeContext);
    const styles = style(colors);
      if (!construction_status || construction_status.length === 0) {
    return (
      <View style={[styles.card, {bottom: 5}]}>
        <BaseTextBold style={styles.title}>Construction Status</BaseTextBold>
        <BaseText>No data available</BaseText>
      </View>
    );
  }

  // console.log('constructon chart-->', construction_status);

  return (
    <View style={[styles.card, {bottom: 5, marginBottom: 10}]}>
      <BaseTextBold style={styles.title}>Construction Status</BaseTextBold>

      <View style={styles.chartWrapper}>
        {/* Dotted horizontal grid lines */}
        {[...Array(GRID_LINE_COUNT)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.gridLine,
              {
                top: (CHART_HEIGHT / GRID_LINE_COUNT) * i,
              },
            ]}
          />
        ))}

        {/* Bars */}
        <View style={styles.chartContainer}>
          {construction_status?.map((bar, index) => {
            const barHeight = (bar.value / 100) * MAX_BAR_HEIGHT;
            const isFuture = !bar?.isCompleted;
            return (
              <View key={index} style={styles.barItem}>
                {/* Orange indicator for current month */}
                {bar.current && (
                  <View style={styles.dotContainer}>
                    <View style={styles.orangeDot} />
                    <View style={styles.verticalLine} />
                  </View>
                )}

                {/* Bar */}
                <LinearGradient
                  colors={GlobalStyles.colors.GradientColor}
                  start={{x: 0.5, y: 0}}
                  end={{x: 0.5, y: 1}}
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      borderTopLeftRadius: 6,
                      borderTopRightRadius: 6,
                    },
                  ]}
                />
                {bar.flag === true && (
                  <View
                    style={{
                      position: 'absolute',
                      top: -24, // enough room for both dot + line
                      alignItems: 'center',
                    }}>
                    {/* Line */}
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: GlobalStyles.colors.Dark_Orange1,
                        marginTop: -2, // tight join with the line
                      }}
                    />
                    <View
                      style={{
                        width: 1.5,
                        height: 16,
                        backgroundColor: GlobalStyles.colors.Black,
                      }}
                    />

                    {/* Dot */}
                  </View>
                )}

                {/* Label */}
                <BaseText style={styles.barLabel}>{bar.month}</BaseText>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const style = (colors: any) => StyleSheet.create({
  card: {
    backgroundColor: colors.bgcard,
    borderColor:colors.BorderColor,
    borderWidth:1,
    borderRadius: 16,
    padding: 16,
    margin: 16,
    elevation: 4,
    shadowColor: GlobalStyles.colors.Black,
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 6,
  },
  title: {
    fontSize: RFValue(14),
    fontWeight: '600',
    marginBottom: 12,
    color:colors.text1
  },
  chartWrapper: {
    height: CHART_HEIGHT,
    position: 'relative',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: MAX_BAR_HEIGHT + 20,
    paddingHorizontal: 4,
    marginTop: '5%',
  },
  barItem: {
    alignItems: 'center',
    width: 40,
    position: 'relative',
  },
  bar: {
    width: 30,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barLabel: {
    marginTop: 18,
    fontSize: RFValue(9),
    color: colors.text1,
    textAlign: 'center',
    fontWeight: '500',
  },
  dotContainer: {
    alignItems: 'center',
    position: 'absolute',
    top: -24,
  },
  orangeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GlobalStyles.colors.Primary_Orange,
  },
  verticalLine: {
    width: 1,
    height: 20,
    backgroundColor: GlobalStyles.colors.Black,
    marginBottom: 2,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderColor: GlobalStyles.colors.Grey,
    borderStyle: 'dashed',
  },
});

export default ConstructionChart;