
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Alert, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../constants/Config';
import BookingModal from '../../components/BookingModal';
import { getMapHtml } from '../../components/MapTemplate';

export default function ExploreScreen() {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [loading, setLoading] = useState(true);
    const [locationLoading, setLocationLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedZone, setSelectedZone] = useState<any>(null);
    const { token } = useAuth();
    const webViewRef = useRef<WebView>(null);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission to access location was denied');
                setLoading(false);
                return;
            }

            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc);
        })();
    }, []);

    const [lastFetchedLocation, setLastFetchedLocation] = useState<{ lat: number, lng: number } | null>(null);
    const fetchTimerRef = useRef<any>(null);

    const fetchParking = async (lat: number, lng: number, skipCheck = false) => {
        if (!token) return;

        // Prevent fetching if moved less than 100 meters (approx)
        if (!skipCheck && lastFetchedLocation) {
            const distance = Math.sqrt(
                Math.pow(lat - lastFetchedLocation.lat, 2) +
                Math.pow(lng - lastFetchedLocation.lng, 2)
            );
            // Rough check for ~100m at average latitude (0.001 degrees)
            if (distance < 0.001) return;
        }

        if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);

        const executeFetch = async () => {
            try {
                setLoading(true);
                console.log(`[Explore] Fetching parking for ${lat}, ${lng}`);
                const response = await axios.get(`${API_URL}/osm/parking`, {
                    params: { lat, lng },
                    headers: { Authorization: `Bearer ${token}` }
                });

                setLastFetchedLocation({ lat, lng });

                if (webViewRef.current) {
                    webViewRef.current.postMessage(JSON.stringify({
                        type: 'UPDATE_PARKING',
                        payload: response.data
                    }));
                }
            } catch (error: any) {
                console.error("Error fetching parking:", error);
            } finally {
                setLoading(false);
                setLocationLoading(false);
            }
        };

        if (skipCheck) {
            // Immediate fetch for manual triggers
            await executeFetch();
        } else {
            // Debounced fetch for map movement
            fetchTimerRef.current = setTimeout(executeFetch, 800);
        }
    };

    const handleMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'MARKER_CLICK') {
                setSelectedZone(data.payload);
                setModalVisible(true);
            } else if (data.type === 'REGION_CHANGE') {
                const { lat, lng } = data.payload;
                fetchParking(lat, lng);
            }
        } catch (error) {
            console.error("Error parsing message from WebView:", error);
        }
    };

    if (!location) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#4f46e5" />
                <Text style={{ marginTop: 10, color: '#64748b' }}>Finding your location...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <WebView
                ref={webViewRef}
                originWhitelist={['*']}
                source={{ html: getMapHtml(location.coords.latitude, location.coords.longitude) }}
                style={styles.map}
                onMessage={handleMessage}
                onLoadEnd={() => {
                    if (location) {
                        fetchParking(location.coords.latitude, location.coords.longitude, true);
                    }
                }}
            />

            {loading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="small" color="#4f46e5" />
                    <Text style={styles.loadingText}>Fetching nearby spots...</Text>
                </View>
            )}

            <BookingModal
                visible={modalVisible}
                zone={selectedZone}
                onClose={() => setModalVisible(false)}
            />

            {/* My Location Button */}
            <TouchableOpacity
                className="absolute bottom-6 right-6 bg-blue-600 p-3 rounded-full shadow-lg elevation-5"
                disabled={locationLoading}
                onPress={async () => {
                    try {
                        setLocationLoading(true);
                        const { status } = await Location.requestForegroundPermissionsAsync();
                        if (status !== 'granted') {
                            Alert.alert('Permission denied', 'Allow location access to find parking near you.');
                            setLocationLoading(false);
                            return;
                        }
                        const loc = await Location.getCurrentPositionAsync({});
                        setLocation(loc);

                        // Update map center
                        if (webViewRef.current) {
                            webViewRef.current.postMessage(JSON.stringify({
                                type: 'UPDATE_CENTER',
                                payload: { lat: loc.coords.latitude, lng: loc.coords.longitude }
                            }));
                        }

                        await fetchParking(loc.coords.latitude, loc.coords.longitude, true);
                    } catch (error: any) {
                        console.error("Location error:", error);
                        Alert.alert('Error', 'Failed to get your location. Please try again.');
                        setLocationLoading(false);
                    }
                }}
            >
                {locationLoading ? (
                    <ActivityIndicator size="small" color="white" />
                ) : (
                    <Text className="text-white font-bold px-2">📍 My Location</Text>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 60,
        alignSelf: 'center',
        backgroundColor: 'white',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        gap: 8,
    },
    loadingText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#4f46e5',
    },
    debugButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: 'blue',
        padding: 10,
        borderRadius: 8,
        elevation: 5,
    },
    debugText: {
        color: 'white',
        fontWeight: 'bold',
    }
});
