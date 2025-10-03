import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    PermissionsAndroid,
    Platform,
    StyleSheet,
    ImageBackground,
    StatusBar,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';

interface LocationType {
    latitude: number;
    longitude: number;
    timestamp: string;
}

export function DashboardScreen() {
    const [tracking, setTracking] = useState<boolean>(false);
    const [lastLocation, setLastLocation] = useState<LocationType | null>(null);
    const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        const restoreTrackingState = async () => {
            try {
                const isTracking = await AsyncStorage.getItem('isTracking');
                if (isTracking === 'true') {
                    requestPermissionAndStartTracking(true);
                }
            } catch (e) {
                console.error('Failed to restore tracking state:', e);
            }
        };

        restoreTrackingState();

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    const requestPermissionAndStartTracking = async (silent = false) => {
        try {
            let granted = true;

            if (Platform.OS === 'android') {
                const fineLocationGranted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'App needs location access to track your position.',
                        buttonPositive: 'OK',
                    }
                );

                if (fineLocationGranted !== PermissionsAndroid.RESULTS.GRANTED) {
                    granted = false;
                }
            }

            if (!granted) {
                setPermissionDenied(true);
                if (!silent) {
                    Toast.show({
                        type: 'error',
                        text1: 'Location Permission Denied',
                        text2: 'Cannot start tracking without location access.',
                    });
                }
                return;
            }

            setPermissionDenied(false);
            setTracking(true);
            await AsyncStorage.setItem('isTracking', 'true');
            fetchAndSaveLocation();
            intervalRef.current = Number(setInterval(fetchAndSaveLocation, 300000));

            if (!silent) {
                Toast.show({
                    type: 'success',
                    text1: 'Tracking Started',
                    text2: 'Your location will be saved every 5 minutes.',
                });
            }
        } catch (err) {
            console.error('Permission error:', err);
            Toast.show({
                type: 'error',
                text1: 'Permission Error',
                text2: 'Something went wrong during permission request.',
            });
        }
    };

    const fetchAndSaveLocation = () => {
        Geolocation.getCurrentPosition(
            position => {
                const newLocation: LocationType = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    timestamp: new Date().toISOString(),
                };
                handleSaveLocation(newLocation);
            },
            error => {
                console.log('Location error:', error);
                Toast.show({
                    type: 'error',
                    text1: 'Location Error',
                    text2: error.message,
                });
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 10000,
                forceRequestLocation: true,
                showLocationDialog: true,
            }
        );
    };

    const handleSaveLocation = async (newLocation: LocationType) => {
        try {
            const existingData = await AsyncStorage.getItem('locationData');
            const locationArray = existingData ? JSON.parse(existingData) : [];
            locationArray.push(newLocation);
            await AsyncStorage.setItem('locationData', JSON.stringify(locationArray));
            setLastLocation(newLocation);
        } catch (e) {
            console.error('Failed to save location:', e);
            Toast.show({
                type: 'error',
                text1: 'Storage Error',
                text2: 'Failed to save location to storage.',
            });
        }
    };

    const stopTracking = async () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setTracking(false);
        await AsyncStorage.setItem('isTracking', 'false');
        Toast.show({
            type: 'success',
            text1: 'Tracking stopped',
            text2: 'Location tracking has been stopped.',
        });
    };

    return (
        <ImageBackground
            source={require('../assets/bg.jpg')}
            style={styles.backgroundImage}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <Text style={styles.header}>Location Tracker</Text>
                <Text style={styles.status}>
                    <Text style={{ color: tracking ? '#22C55E' : '#EF4444' }}>● </Text>
                    {tracking ? 'Tracking every 5 mins' : 'Not tracking'}
                </Text>

                {permissionDenied && (
                    <View style={styles.banner}>
                        <Text style={styles.bannerText}>
                            Location permission denied. Please enable it in settings or retry below.
                        </Text>
                        <TouchableOpacity style={styles.retryBtn} onPress={() => requestPermissionAndStartTracking(false)}>
                            <Text style={styles.retryBtnText}>Retry Permission</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.trackBtn, { backgroundColor: tracking ? '#6B7280' : '#3B82F6' }]}
                    onPress={() => {
                        if (tracking) {
                            stopTracking();
                        } else {
                            requestPermissionAndStartTracking(false);
                        }
                    }}
                >
                    <Text style={styles.trackBtnText}>
                        {tracking ? 'Stop Tracking' : 'Start Location Tracking'}
                    </Text>
                </TouchableOpacity>

                {lastLocation && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Current Location</Text>
                        <Text style={{ flexDirection: 'row', alignItems: 'center', color:"#000" }}>
                            <Icon name="map-marker-check" size={16} color={tracking ? '#22C55E' : '#EF4444'} />{' '}
                            {tracking ? 'Tracking Active' : 'Not Tracking'}
                        </Text>
                        <Text style={{color: '#000'}}>Latitude: {lastLocation.latitude}</Text>
                        <Text style={{color: '#000'}}>Longitude: {lastLocation.longitude}</Text>
                        <Text style={{color: '#000'}}>
                            <Icon name="clock-outline" size={14} color="#6B7280" /> Last Updated:{' '}
                            {new Date(lastLocation.timestamp).toLocaleTimeString()}
                        </Text>
                    </View>
                )}
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    backgroundImage: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    overlay: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        paddingLeft: 20,
        paddingRight: 20
    },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 12,color: '#000' },
    status: { marginBottom: 20, color:"#000" },
    banner: {
        backgroundColor: '#FECACA',
        padding: 12,
        borderRadius: 8,
        marginBottom: 20,
        borderLeftWidth: 5,
        borderLeftColor: '#DC2626',
    },
    bannerText: {
        color: '#B91C1C',
        fontWeight: '500',
    },
    retryBtn: {
        marginTop: 10,
        backgroundColor: '#DC2626',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    retryBtnText: {
        color: '#fff',
        fontWeight: '600',
    },
    trackBtn: {
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 30,
    },
    trackBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    card: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardTitle: {
        fontWeight: 'bold',
        marginBottom: 6,
        fontSize: 16,
        color: '#000'
    },
});
