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

export function noDataView() {
    return (
        <View style={{ height: '100%', alignSelf: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 20, color: '#777777' }}>No Data</Text>
        </View>
    );
}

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

export function openLocation(lat: string, lng: string,title:string): void {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const label = title;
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

<<<<<<< HEAD
export const downloadFile = async (fileUrl: string, fileName: string) => {
    try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
            Alert.alert('Permission denied', 'Cannot download without permission');
            return;
        }

        // Use fetch to download the file
        const response = await fetch(fileUrl);
        
        if (!response.ok) {
            Alert.alert('Download failed', `Status code: ${response.status}`);
            return;
        }

        // Convert to blob
        const blob = await response.blob();
        
        // Create a temporary URL for the blob
        const blobUrl = URL.createObjectURL(blob);
        
        // For now, we'll just show a success message
        // In a real implementation, you might want to save to device storage
        Alert.alert('Download Successful', `${fileName} has been processed.`);
        
        // Clean up the blob URL
        URL.revokeObjectURL(blobUrl);
        
    } catch (error) {
        console.error('Download error:', error);
        Alert.alert('Error', 'Failed to download file');
    }
};
=======


>>>>>>> origin/darkmode_changes
