import React, { useState } from 'react';
import { View, Button, Alert, PermissionsAndroid, Platform, Image } from 'react-native';
import RNFS from 'react-native-fs';
// import FileViewer from 'react-native-file-viewer';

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

        console.log(RNFS.ExternalDirectoryPath, fileName);

        const extension = fileName.split('.').pop()?.toLowerCase();
        console.log(RNFS.DownloadDirectoryPath);


        const downloadPath = `${RNFS.DownloadDirectoryPath}/_${fileName}`;

        //   const downloadPath =
        //       Platform.OS === 'android'
        //       ? `${RNFS.DownloadDirectoryPath}/${fileName}`
        //       : `${RNFS.DocumentDirectoryPath}/${fileName}`;

        try {
            const result = await RNFS.downloadFile({
                fromUrl: fileUrl,
                toFile: downloadPath,
            }).promise;
            console.log(result, downloadPath);
            setimg(downloadPath)

            if (result.statusCode === 200) {
                Alert.alert('Download Successful', `${fileName} has been saved.`);
                if (extension === 'pdf' || extension === 'jpg' || extension === 'png') {
                    // FileViewer.open(downloadPath); // Optional viewer

                }
            } else {
                Alert.alert('Download failed', `Status code: ${result.statusCode}`);
            }
        } catch (error) {
            Alert.alert('Error', error.message);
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
