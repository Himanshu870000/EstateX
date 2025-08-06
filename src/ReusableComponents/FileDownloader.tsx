import React, { useState } from 'react';
import { View, Button, Alert, PermissionsAndroid, Platform, Image } from 'react-native';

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

const FileDownloader = (onPressDownload: any) => {
    const [img, setimg] = useState("")

    const downloadFile = async (fileUrl: string, fileName: string) => {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
            Alert.alert('Permission denied', 'Cannot download without permission');
            return;
        }

        try {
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
            
            console.log('Download successful:', fileName);
            setimg(blobUrl);

            // For now, we'll just show a success message
            // In a real implementation, you might want to save to device storage
            Alert.alert('Download Successful', `${fileName} has been processed.`);
            
            // Clean up the blob URL after a delay
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 5000);
            
        } catch (error) {
            console.error('Download error:', error);
            Alert.alert('Error', 'Failed to download file');
        }
    };

    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-');
    return (
        <View style={{ padding: 20 }}>
            <Button
                title="Download PDF"
                onPress={() => onPressDownload()}
            />
            <View style={{ marginVertical: 10 }} />
            <Button
                title="Download Image"
                onPress={() =>{
                    // downloadFile('https://reactnative.dev/img/tiny_logo.png', `image-${timestamp}.jpg`)
                }
                }
            />
        </View>
    );
};

export default FileDownloader;
