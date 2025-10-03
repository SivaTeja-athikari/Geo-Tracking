import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ImageBackground,
    TouchableOpacity,
    Platform,
    StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';

interface LocationType {
    latitude: number;
    longitude: number;
    timestamp: string;
}

export default function DataScreen() {
    const [locations, setLocations] = useState<LocationType[]>([]);

    useEffect(() => {
        loadLocations();
        const intervalId = setInterval(loadLocations, 31000);
        return () => clearInterval(intervalId);
    }, []);

    const loadLocations = async () => {
        try {
            const data = await AsyncStorage.getItem('locationData');
            if (data) {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    setLocations(parsed);
                } else {
                    setLocations([]);
                }
            } else {
                setLocations([]);
            }
        } catch (error) {
            console.error('Failed to load locations', error);
            setLocations([]);
        }
    };

    const exportToFile = async () => {
        try {
            const data = await AsyncStorage.getItem('locationData');
            if (data) {
                const path = `${RNFS.DownloadDirectoryPath}/GeoTrackerLogs.json`;
                await RNFS.writeFile(path, data, 'utf8');
                Toast.show({
                    type: 'success',
                    text1: 'Logs Exported',
                    text2: `Saved to: ${path}`,
                });
            }
        } catch (err) {
            console.error('Export failed:', err);
            Toast.show({
                type: 'error',
                text1: 'Export Failed',
                text2: 'Unable to save logs to file.',
            });
        }
    };

    const renderItem = ({ item, index }: { item: LocationType; index: number }) => (
        <View style={styles.card}>
            <Text style={styles.index}>#{index + 1}</Text>
            <Text style={{ color: '#000' }}>Latitude: {item.latitude}</Text>
            <Text style={{ color: '#000' }}>Longitude: {item.longitude}</Text>
            <Text style={{ color: '#000' }}>
                <Icon name="clock-outline" size={14} color="#6B7280" />{' '}
                {new Date(item.timestamp).toLocaleString()}
            </Text>
        </View>
    );

    return (
        <ImageBackground
            source={require('../assets/bg.jpg')}
            style={styles.backgroundImage}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <Text style={styles.header}>Saved Location Logs</Text>
                {locations.length === 0 ? (
                    <Text style={{ marginTop: 20, color: '#000' }}>
                        No location data found.
                    </Text>
                ) : (
                    <FlatList
                        showsVerticalScrollIndicator={false}
                        data={locations}
                        keyExtractor={(_, index) => index.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        style={{ flex: 1 }}
                    />
                )}
                {locations.length > 0 && (
                    <TouchableOpacity style={styles.exportBtn} onPress={exportToFile}>
                        <Text style={styles.exportText}>⬇️ Export Logs to JSON</Text>
                    </TouchableOpacity>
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
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    header: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#000',
    },
    card: {
        backgroundColor: '#ffffffcc',
        padding: 16,
        borderRadius: 12,
        marginBottom: 14,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
    },
    index: {
        fontWeight: 'bold',
        marginBottom: 6,
        color: '#000',
    },
    exportBtn: {
        backgroundColor: '#3B82F6',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
    },
    exportText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
});
``