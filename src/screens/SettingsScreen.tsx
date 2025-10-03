import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Switch,
    StyleSheet,
    PermissionsAndroid,
    Alert,
    Platform,
    TouchableOpacity,
    ImageBackground,
    StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { check, PERMISSIONS, RESULTS, openSettings } from 'react-native-permissions';

export default function SettingsScreen() {
    const [autoStart, setAutoStart] = useState(false);
    const [highAccuracy, setHighAccuracy] = useState(true);
    const [interval, setInterval] = useState('5');
    const [foregroundLocationStatus, setForegroundLocationStatus] = useState('Checking...');
    const [backgroundLocationStatus, setBackgroundLocationStatus] = useState('Checking...');

    useEffect(() => {
        loadSettings();
        checkLocationPermission();
    }, []);

    useEffect(() => {
        saveSettings();
    }, [autoStart, highAccuracy, interval]);

    const loadSettings = async () => {
        try {
            const auto = await AsyncStorage.getItem('autoStart');
            const accuracy = await AsyncStorage.getItem('highAccuracy');
            const intervalVal = await AsyncStorage.getItem('updateInterval');

            if (auto !== null) setAutoStart(JSON.parse(auto));
            if (accuracy !== null) setHighAccuracy(JSON.parse(accuracy));
            if (intervalVal !== null) setInterval(intervalVal);
        } catch (e) {
            console.error("Failed to load settings:", e);
        }
    };

    const saveSettings = async () => {
        try {
            await AsyncStorage.setItem('autoStart', JSON.stringify(autoStart));
            await AsyncStorage.setItem('highAccuracy', JSON.stringify(highAccuracy));
            await AsyncStorage.setItem('updateInterval', interval);
        } catch (e) {
            console.error("Failed to save settings:", e);
        }
    };

    const checkLocationPermission = async () => {
        const foregroundPerm = Platform.OS === 'android'
            ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
            : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

        try {
            const foregroundResult = await check(foregroundPerm);
            let fgStatusText = 'Not Granted';
            if (foregroundResult === RESULTS.GRANTED) {
                fgStatusText = 'Granted';
            }
            setForegroundLocationStatus(fgStatusText);
        } catch (e) {
            console.error("Error checking foreground location permission:", e);
            setForegroundLocationStatus('Error');
        }

        const backgroundPerm = Platform.OS === 'android'
            ? PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION
            : PERMISSIONS.IOS.LOCATION_ALWAYS;

        try {
            const backgroundResult = await check(backgroundPerm);
            let bgStatusText = 'Not Granted';
            if (backgroundResult === RESULTS.GRANTED) {
                bgStatusText = 'Granted';
            }
            setBackgroundLocationStatus(bgStatusText);
        } catch (e) {
            console.error("Error checking background location permission:", e);
            setBackgroundLocationStatus('Error');
        }
    };

    const requestBackgroundPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
                    {
                        title: 'Background Location Access',
                        message: 'This app requires background location access to track even when the app is not open. Please select "Allow all the time" or "Allow in the background" in the next prompt.',
                        buttonPositive: 'OK',
                        buttonNegative: 'Cancel',
                    }
                );
                checkLocationPermission();
                Alert.alert('Permission Result', `Background location access: ${result}`);
            } catch (err) {
                console.warn(err);
                Alert.alert('Permission Error', 'Failed to request background location access.');
            }
        } else {
            Alert.alert(
                'Enable Background Location',
                'Please go to app settings and set Location Access to "Always" for background tracking.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => openSettings().catch(() => console.warn('Failed to open settings')) },
                ]
            );
        }
    };

    return (

        <ImageBackground
            source={require('../assets/bg.jpg')}
            style={styles.backgroundImage}
            resizeMode="cover"
        >
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>📍 Location Status</Text>

                    <View style={styles.rowBetween}>
                        <Text style={styles.settingLabel}>Location Access</Text>
                        <Text style={[styles.badge, foregroundLocationStatus === 'Granted' ? styles.granted : styles.denied]}>
                            {foregroundLocationStatus}
                        </Text>
                    </View>

                    <View style={styles.rowBetween}>
                        <Text style={styles.settingLabel}>Background Location</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text
                                style={[
                                    styles.badge,
                                    backgroundLocationStatus === 'Granted' ? styles.granted : styles.denied,
                                ]}
                            >
                                {backgroundLocationStatus}
                            </Text>
                            {backgroundLocationStatus !== 'Granted' && (
                                <TouchableOpacity onPress={requestBackgroundPermission}>
                                    <Icon name="reload" size={20} color="#3B82F6" />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>


                    {backgroundLocationStatus !== 'Granted' && (
                        <TouchableOpacity style={styles.button} onPress={requestBackgroundPermission}>
                            <Text style={styles.buttonText}>🔓 Request Background Location</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        paddingLeft: 20,
        paddingRight: 20,
    },
    header: {
        fontSize: 32,
        fontWeight: '900',
        color: '#1F2937',
        marginBottom: 36,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 24,
        borderRadius: 14,
        marginBottom: 28,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#374151',
        marginBottom: 20,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E7EB',
        paddingBottom: 12,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingVertical: 4,
    },
    settingLabel: {
        fontSize: 16,
        color: '#4B5563',
    },
    badge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        fontSize: 14,
        fontWeight: '700',
        color: '#fff',
        minWidth: 90,
        textAlign: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
    granted: { backgroundColor: '#10B981' },
    denied: { backgroundColor: '#EF4444' },
    button: {
        backgroundColor: '#3B82F6',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 12,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 6,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 17,
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20,
        paddingVertical: 8,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
        marginTop: 16,
    },
    label: {
        flex: 1,
        fontSize: 16,
        color: '#4B5563',
        marginLeft: 4,
    },
    pickerWrapper: {
        backgroundColor: '#F3F4F6',
        borderRadius: 10,
        marginBottom: 20,
        marginTop: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
        height: 55,
        justifyContent: 'center',
    },
    picker: {
        height: 55,
        width: '100%',
        color: '#374151',
    },
    pickerItem: {
        fontSize: 16,
        color: '#374151',
    }
});
