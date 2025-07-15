import React, { Component } from 'react';
import {
    ActivityIndicator,
    Image,
    Linking,
    Platform,
    Text,
    View,
    ToastAndroid,
    Alert,
    PermissionsAndroid
} from 'react-native';
import { NativeModules } from 'react-native';
import RNFS from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import RNFetchBlob from 'rn-fetch-blob';



const { LocationModule } = NativeModules;

export function noDataView() {
    return (
        <View style={{ height: '100%', alignSelf: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 20, color: '#777777' }}>No Data</Text>
        </View>
    );
}

export function renderShimmer() {
     <View>
      {[...Array(3)].map((_, i) => (
        <ShimmerPlaceholder
          key={i}
          LinearGradient={LinearGradient}
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            height: 200,
            borderRadius: 8,
            width: '90%',
          }}
          shimmerColors={['#E0E0E0', '#F8F8F8', '#E0E0E0']}
        />
      ))}
    </View>
} ;

export function loaderWithButton(status: boolean) {
    return (
        <ActivityIndicator size="large" animating={status} color={'blue'} />
    );
}


export function isEmailvalidate(email: string) {
    let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (reg.test(email) === false) {
        return false;
    } else {
        return true;
    }
}

export function toast(msg: string) {
    if (Platform.OS == "android") {
        ToastAndroid.show(msg, ToastAndroid.SHORT);
    } else {
        Alert.alert(msg);
    }
}

export function openLocation(lat: string, lng: string): void {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const label = 'Custom Label';
    const url: any = Platform.select({
        ios: `${scheme}${label}@${latLng}`,
        android: `${scheme}${latLng}(${label})`
    });
    console.log(url)
    Linking.openURL(url);
}

const requestStoragePermission = async () => {
    if (Platform.OS === 'android' && Platform.Version < 33) {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
                title: 'Storage Permission Required',
                message: 'App needs access to your storage to download the file',
                buttonNeutral: 'Ask Me Later',
                buttonNegative: 'Cancel',
                buttonPositive: 'OK',
            }
        );
        console.log(granted);

        return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS doesn't need explicit permission
};

export async function downloadFile(fileUrl: string, fileName: string) {
    if(!fileUrl)
    {
        Alert.alert("Invalid url")
        return
    }
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
        Alert.alert('Permission denied', 'Cannot download without permission');
        return;
    }
    const extension = fileName.split('.').pop()?.toLowerCase();
    console.log(RNFS.DownloadDirectoryPath);


    const downloadPath = `${RNFS.DownloadDirectoryPath}/_${fileName}`;

    try {
        const { dirs } = RNFetchBlob.fs;
    const dirToSave =
        Platform.OS === 'ios' ? dirs.DocumentDir : dirs.DownloadDir;
    const configfb = {
        fileCache: true,
        addAndroidDownloads: {
            useDownloadManager: true,
            notification: true,
            mediaScannable: true,
            title: fileName,
            path: downloadPath,
        },
        useDownloadManager: true,
        notification: true,
        mediaScannable: true,
        title: fileName,
        path: `${dirToSave}/Invoice.pdf`,
    };
    const configOptions = Platform.select({
        ios: configfb,
        android: configfb,
    });

    RNFetchBlob.config(configOptions || {})
        .fetch('GET', fileUrl, {})
        .then(res => {

            if (Platform.OS === 'ios') {
                RNFetchBlob.fs.writeFile(configfb.path, res.data, 'base64');
                RNFetchBlob.ios.previewDocument(configfb.path);
            }
            if (Platform.OS === 'android') {
                Alert.alert("File Downloaded Successfully")
            }
        })
        .catch(e => {
            console.log('invoice Download==>', e);
        });
    } catch (error) {
        Alert.alert('Error', error.message);
    }
};

