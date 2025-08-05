// import React, { useState } from 'react';
// import { View, Button, Alert, PermissionsAndroid, Platform, Image } from 'react-native';
// import RNFS from 'react-native-fs';
// // import FileViewer from 'react-native-file-viewer';

// const requestStoragePermission = async () => {
//     if (Platform.OS === 'android' && Platform.Version < 33) {
//         const granted = await PermissionsAndroid.request(
//             PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//             {
//                 title: 'Storage Permission Required',
//                 message: 'App needs access to your storage to download the file',
//                 buttonNeutral: 'Ask Me Later',
//                 buttonNegative: 'Cancel',
//                 buttonPositive: 'OK',
//             }
//         );
//         console.log(granted);

//         return granted === PermissionsAndroid.RESULTS.GRANTED;
//     }
//     return true; // iOS doesn't need explicit permission
// };




// export default FileDownloader;
