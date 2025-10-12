/* eslint-disable react-native/no-inline-styles */
import React, {useContext} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Platform,
  TouchableOpacity,
} from 'react-native';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';
import LinearGradient from 'react-native-linear-gradient';
import GlobalStyles from '../assets/GlobalStyles/ColorCode';
import {RFValue} from 'react-native-responsive-fontsize';
import {ThemeContext} from '../theme/ThemeProvider';
import {useNavigation} from '@react-navigation/native';
import {navigate} from '../navigation/RootNavigation';

const MAX_BAR_HEIGHT = 140;
const CHART_HEIGHT = 180;
const GRID_LINE_COUNT = 5;

const ConstructionChart = ({construction_status}: any) => {
  const {colors} = useContext(ThemeContext);
  const styles = style(colors);
  const Navigation = useNavigation();

  const handleBarPress = () => {
    Navigation.navigate('Projects');
  };
  const formatMonthLabel = (month: string) => {
    if (!month) return '';

    if (month.length === 5 && !isNaN(Number(month.slice(-2)))) {
      const shortMonth = month.substring(0, 3);
      const shortYear = month.substring(3, 5);
      return `${shortMonth}'${shortYear}`; // Returns "Jul'25"
    }

    try {
      const date = new Date(month);
      if (!isNaN(date.getTime())) {
        const shortMonth = date.toLocaleString('en-US', {month: 'short'});
        const shortYear = date.getFullYear().toString().slice(-2);
        return `${shortMonth}'${shortYear}`;
      }

      return month;
    } catch {
      return month;
    }
  };

  return (
    <View style={[styles.card, {bottom: 5}]}>
      <BaseTextBold style={styles.title}>Construction Status</BaseTextBold>

      <View style={styles.chartWrapper}>
        {/* Custom dotted grid lines */}
        {[...Array(GRID_LINE_COUNT)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.dottedLineRow,
              {
                top: (CHART_HEIGHT / GRID_LINE_COUNT) * i,
              },
            ]}>
            {[...Array(40)].map((_, dotIndex) => (
              <View key={dotIndex} style={styles.dot} />
            ))}
          </View>
        ))}

        {/* Bars */}
        <TouchableOpacity
          onPress={handleBarPress}
          style={styles.chartContainer}>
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
                  colors={['#0978ba', '#549ed5']}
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
                      top: -24,
                      alignItems: 'center',
                    }}>
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: GlobalStyles.colors.Primary_Orange,
                      }}
                    />
                    <View
                      style={{
                        width: 2,
                        height: 13,
                        backgroundColor:
                          colors?.currentTheme === 'dark'
                            ? GlobalStyles.colors.White
                            : GlobalStyles.colors.Black,
                        marginBottom: 4,
                      }}
                    />
                  </View>
                )}
                <BaseTextBold style={styles.barLabel}>
                  {formatMonthLabel(bar.month)}
                </BaseTextBold>
              </View>
            );
          })}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const style = (colors: any) =>
  StyleSheet.create({
    card: {
      backgroundColor:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.BlackBg
          : GlobalStyles.colors.White,
      borderRadius: 16,
      padding: 16,
      margin: 16,
      elevation: 4,
      shadowColor: GlobalStyles.colors.Black3,
      shadowOpacity: 0.1,
      shadowOffset: {width: 0, height: 2},
      shadowRadius: 6,
    },
    title: {
      fontSize: RFValue(16),
      fontWeight: '600',
      color:
        colors?.currentTheme === 'dark'
          ? GlobalStyles.colors.White
          : GlobalStyles.colors.Black,
      marginBottom: Platform.OS === 'ios' ? 35 : 12,
      textAlign: 'center',
    },
    chartWrapper: {
      height: CHART_HEIGHT,
      position: 'relative',
    },
    chartContainer: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-around',
      height: MAX_BAR_HEIGHT + 20,
      paddingHorizontal: 8,
      marginTop: '7%',
    },
    barItem: {
      alignItems: 'center',
      width: 45,
      position: 'relative',
      flex: 1,
    },
    bar: {
      width: 28,
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
      marginBottom: Platform.OS === 'ios' ? 7 : -3,
      alignSelf: 'center',
    },
    barLabel: {
      marginTop: 18,
      fontSize: RFValue(10),
      color: colors.text2,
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

    dottedLineRow: {
      position: 'absolute',
      left: 8,
      right: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    dot: {
      width: 6,
      height: 1,
      backgroundColor: '#B0B0B0',
      borderRadius: 0,
    },
  });

export default ConstructionChart;
