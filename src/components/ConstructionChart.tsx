import React from 'react';
import {View,StyleSheet, Dimensions} from 'react-native';
import BaseText from './Common/BaseText';
import BaseTextBold from './Common/BaseTextBold';

const barData = [
  {month: 'Nov’25', value: 40, completed: true},
  {month: 'Dec’25', value: 50, completed: true},
  {month: 'Jan’25', value: 70, completed: true},
  {month: 'Feb’25', value: 90, completed: true, current: true},
  {month: 'Mar’25', value: 90, completed: false},
  {month: 'Apr’25', value: 100, completed: false},
];

const MAX_BAR_HEIGHT = 140;
const CHART_HEIGHT = 180;
const GRID_LINE_COUNT = 5;

const ConstructionChart = ({construction_status}: any) => {
  console.log(construction_status);

  return (
    <View style={[styles.card,{bottom:5}]}>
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
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isFuture ? '#ccc' : '#1a73e8',
                    },
                  ]}
                />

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

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    margin: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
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
    marginTop: 20,
  },
  barItem: {
    alignItems: 'center',
    width: 40,
    position: 'relative',
  },
  bar: {
    width: 25,
    borderRadius: 6,
  },
  barLabel: {
    marginTop: 18,
    fontSize: 11,
    color: '#232323',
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
    backgroundColor: 'orange',
  },
  verticalLine: {
    width: 1,
    height: 20,
    backgroundColor: 'black',
    marginBottom: 2,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dotted',
  },
});

export default ConstructionChart;
