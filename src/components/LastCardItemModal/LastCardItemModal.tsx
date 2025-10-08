import {StyleSheet, TouchableOpacity, View} from 'react-native';
import React from 'react';
import ReactNativeModal from 'react-native-modal';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {RFValue} from 'react-native-responsive-fontsize';
import BaseTextBold from '../Common/BaseTextBold';
import BaseText from '../Common/BaseText';

const LastCardItemModal = ({
  onPressYes,
  isCart,
  isLogout,
  onPressNo,
  productName,
  image,
  title,
  subTitle,
  isCountine,
  continueBtnTxt,
  leftBtnTitle,
  rightBtnTitle,
  titleTxtStyle = {},
  subTitleTxtStyle = {},
  ...rest
}) => {
  return (
    <ReactNativeModal style={styles.container} avoidKeyboard {...rest}>
      <View style={styles.contentContainer}>
        {/* {!!image ? image : isLogout ? <LogoutImg /> : <EmptyCart />} */}
        <BaseTextBold style={[styles.titleTxt, titleTxtStyle]}>
          {!!title
            ? title
            : isCart
            ? null
            : isLogout
            ? null
            : null}
        </BaseTextBold>
        <BaseText style={[styles.subTitle, subTitleTxtStyle]}>
          {!!subTitle
            ? subTitle
            : isCart
            ? `${productName}`
            : isLogout
            ? null
            : null}
        </BaseText>
        {isCountine ? (
          <View style={{marginTop: hp(4)}}>
            <TouchableOpacity
              style={[styles.btnContainer, {width: wp(90)}]}
              onPress={() => rest?.onBackdropPress()}
            >
              <BaseTextBold style={styles.primaryBtnTxt}>
                {continueBtnTxt ?? ''}
              </BaseTextBold>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.rowContainer, styles.primaryBtnContainer]}>
            <TouchableOpacity
              style={[styles.btnContainer, {borderRightWidth: 1}]}
              onPress={() => {
                isCart ? onPressNo() : rest?.onBackdropPress();
              }}
            >
              <BaseTextBold style={styles.primaryBtnTxt}>
                {!!leftBtnTitle
                  ? leftBtnTitle
                  : isCart
                  ? null
                  : isLogout
                  ? null
                  : null}
              </BaseTextBold>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnContainer} onPress={onPressYes}>
              <BaseTextBold style={styles.primaryBtnTxt}>
                {!!rightBtnTitle
                  ? rightBtnTitle
                  : isCart
                  ? null
                  : isLogout
                  ? null
                  : null}
              </BaseTextBold>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ReactNativeModal>
  );
};

export default LastCardItemModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contentContainer: {
    borderRadius: hp(2),
    backgroundColor: '#fff',
    paddingTop: hp(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTxt: {
    fontSize: RFValue(14),
    color: '#000',
    marginTop: hp(3),
  },
  subTitle: {
    marginTop: hp(1),
    color: '#f2f2f2',
    fontSize: RFValue(12),
    width: '70%',
    textAlign: 'center',
  },
  primaryBtnContainer: {
    justifyContent: 'space-around',
    marginTop: hp(4),
  },
  btnContainer: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: hp(1.5),
    borderTopWidth: 1,
    borderColor: '#fff',
  },
  primaryBtnTxt: {
    color: 'green',
    fontSize: RFValue(12),
  },
});
