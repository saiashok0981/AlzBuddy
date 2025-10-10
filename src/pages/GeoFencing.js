// ===== Enhanced GeoFencing.js =====
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  Platform,
  Switch,
} from "react-native";
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import * as SMS from "expo-sms";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Slider from "@react-native-community/slider";

const SAFE_ZONE_KEY = "safe_zone_settings";
const MONITORING_KEY = "monitoring_status";
const ALERT_SENT_KEY = "alert_sent_status";
const EMERGENCY_CONTACT_KEY = "emergency_contact";

export default function GeoFencing({ navigation }) {
  // Safe zone settings
  const [safeZone, setSafeZone] = useState(null);
  const [radius, setRadius] = useState(200);
  const [isSetupMode, setIsSetupMode] = useState(true);

  // Location tracking
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isInSafeZone, setIsInSafeZone] = useState(true);
  const [distance, setDistance] = useState(0);

  // Contact info
  const [emergencyContact, setEmergencyContact] = useState(null);

  // Refs
  const mapRef = useRef(null);
  const locationSubscription = useRef(null);
  const alertSent = useRef(false);

  // Load saved data on mount
  useEffect(() => {
    loadSavedData();
    requestPermissions();
  }, []);

  // Start/stop monitoring when toggle changes
  useEffect(() => {
    if (isMonitoring && safeZone) {
      startMonitoring();
    } else {
      stopMonitoring();
    }

    return () => stopMonitoring();
  }, [isMonitoring]);

  const loadSavedData = async () => {
    try {
      const savedZone = await AsyncStorage.getItem(SAFE_ZONE_KEY);
      const savedMonitoring = await AsyncStorage.getItem(MONITORING_KEY);
      const savedContact = await AsyncStorage.getItem(EMERGENCY_CONTACT_KEY);

      if (savedZone) {
        const zone = JSON.parse(savedZone);
        setSafeZone(zone);
        setRadius(zone.radius);
        setIsSetupMode(false);
      }

      if (savedMonitoring) {
        setIsMonitoring(JSON.parse(savedMonitoring));
      }

      if (savedContact) {
        setEmergencyContact(JSON.parse(savedContact));
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const requestPermissions = async () => {
    // Location permission
    const { status: locationStatus } =
      await Location.requestForegroundPermissionsAsync();
    if (locationStatus !== "granted") {
      Alert.alert(
        "Permission Required",
        "Location permission is required for geofencing."
      );
    }

    // Notification permission
    const { status: notifStatus } =
      await Notifications.requestPermissionsAsync();
    if (notifStatus !== "granted") {
      Alert.alert(
        "Permission Required",
        "Notification permission is required for alerts."
      );
    }

    // Get initial location
    getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setCurrentLocation(newLocation);

      // If no safe zone set, use current location as default
      if (!safeZone) {
        setSafeZone({
          latitude: newLocation.latitude,
          longitude: newLocation.longitude,
          radius: radius,
        });
      }
    } catch (error) {
      console.error("Error getting location:", error);
    }
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth radius in meters
    const toRad = (val) => (val * Math.PI) / 180;
    const φ1 = toRad(lat1);
    const φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);
    const a =
      Math.sin(Δφ / 2) ** 2 +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const checkSafeZone = (location) => {
    if (!safeZone) return;

    const dist = getDistance(
      location.latitude,
      location.longitude,
      safeZone.latitude,
      safeZone.longitude
    );

    setDistance(Math.round(dist));
    const inZone = dist <= safeZone.radius;
    setIsInSafeZone(inZone);

    // Send alert if outside safe zone and alert not already sent
    if (!inZone && !alertSent.current) {
      sendAlert(dist);
      alertSent.current = true;
    }

    // Reset alert flag when back inside
    if (inZone && alertSent.current) {
      alertSent.current = false;
      sendReturnNotification();
    }
  };

  const sendAlert = async (distance) => {
    const message = `⚠️ ALERT! Patient has left the safe zone!\n\nDistance from safe zone: ${Math.round(
      distance
    )} meters\n\nLocation: ${currentLocation.latitude.toFixed(
      6
    )}, ${currentLocation.longitude.toFixed(6)}`;

    // Send notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "⚠️ Safe Zone Alert!",
        body: `Patient is ${Math.round(distance)}m away from safe zone`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: { seconds: 1 },
    });

    // Send SMS if contact exists
    if (emergencyContact?.phone) {
      try {
        const isAvailable = await SMS.isAvailableAsync();
        if (isAvailable) {
          await SMS.sendSMSAsync([emergencyContact.phone], message);
        }
      } catch (error) {
        console.error("Error sending SMS:", error);
      }
    }
  };

  const sendReturnNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "✅ Back in Safe Zone",
        body: "Patient has returned to the safe zone",
        sound: true,
      },
      trigger: { seconds: 1 },
    });
  };

  const startMonitoring = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location access is required");
        setIsMonitoring(false);
        return;
      }

      // Watch position with high accuracy
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // Check every 10 seconds
          distanceInterval: 10, // Or when moved 10 meters
        },
        (location) => {
          const newLocation = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          setCurrentLocation(newLocation);
          checkSafeZone(newLocation);
        }
      );

      await AsyncStorage.setItem(MONITORING_KEY, JSON.stringify(true));
    } catch (error) {
      console.error("Error starting monitoring:", error);
      Alert.alert("Error", "Failed to start monitoring");
      setIsMonitoring(false);
    }
  };

  const stopMonitoring = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    AsyncStorage.setItem(MONITORING_KEY, JSON.stringify(false));
  };

  const handleMapPress = (e) => {
    if (isSetupMode) {
      setSafeZone({
        latitude: e.nativeEvent.coordinate.latitude,
        longitude: e.nativeEvent.coordinate.longitude,
        radius: radius,
      });
    }
  };

  const handleMarkerDrag = (e) => {
    if (isSetupMode) {
      setSafeZone({
        latitude: e.nativeEvent.coordinate.latitude,
        longitude: e.nativeEvent.coordinate.longitude,
        radius: radius,
      });
    }
  };

  const saveSafeZone = async () => {
    if (!safeZone) {
      Alert.alert("Error", "Please set a safe zone location first");
      return;
    }

    try {
      const zoneToSave = { ...safeZone, radius: radius };
      await AsyncStorage.setItem(SAFE_ZONE_KEY, JSON.stringify(zoneToSave));
      setSafeZone(zoneToSave);
      setIsSetupMode(false);
      Alert.alert(
        "Safe Zone Saved!",
        "You can now start monitoring. Toggle the monitoring switch to begin."
      );
    } catch (error) {
      console.error("Error saving safe zone:", error);
      Alert.alert("Error", "Failed to save safe zone");
    }
  };

  const resetSafeZone = () => {
    Alert.alert(
      "Reset Safe Zone",
      "Are you sure you want to reset the safe zone?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem(SAFE_ZONE_KEY);
            setSafeZone(null);
            setIsSetupMode(true);
            setIsMonitoring(false);
            alertSent.current = false;
          },
        },
      ]
    );
  };

  const recenterMap = () => {
    if (mapRef.current && safeZone) {
      mapRef.current.animateToRegion(
        {
          ...safeZone,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    }
  };

  if (!currentLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Geofencing</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        provider={PROVIDER_GOOGLE}
        onPress={handleMapPress}
      >
        {/* Safe Zone Circle */}
        {safeZone && (
          <>
            <Circle
              center={{
                latitude: safeZone.latitude,
                longitude: safeZone.longitude,
              }}
              radius={radius}
              fillColor="rgba(34, 197, 94, 0.2)"
              strokeColor="rgba(34, 197, 94, 0.8)"
              strokeWidth={2}
            />

            {/* Safe Zone Center Marker */}
            <Marker
              coordinate={{
                latitude: safeZone.latitude,
                longitude: safeZone.longitude,
              }}
              draggable={isSetupMode}
              onDragEnd={handleMarkerDrag}
              title="Safe Zone Center"
              pinColor="#22c55e"
            />
          </>
        )}

        {/* Current Location Marker */}
        {currentLocation && !isSetupMode && (
          <Marker
            coordinate={currentLocation}
            title="Current Location"
            pinColor={isInSafeZone ? "#3b82f6" : "#ef4444"}
          >
            <View
              style={[
                styles.locationMarker,
                { backgroundColor: isInSafeZone ? "#3b82f6" : "#ef4444" },
              ]}
            >
              <View style={styles.locationDot} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Control Panel */}
      <ScrollView style={styles.controlPanel}>
        {/* Status Card */}
        {!isSetupMode && (
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusTitle}>Status</Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: isInSafeZone ? "#dcfce7" : "#fee2e2",
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isInSafeZone ? "#22c55e" : "#ef4444",
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: isInSafeZone ? "#16a34a" : "#dc2626" },
                  ]}
                >
                  {isInSafeZone ? "Inside Safe Zone" : "Outside Safe Zone"}
                </Text>
              </View>
            </View>

            {isMonitoring && (
              <View style={styles.distanceInfo}>
                <Text style={styles.distanceLabel}>Distance from center:</Text>
                <Text style={styles.distanceValue}>{distance}m</Text>
              </View>
            )}
          </View>
        )}

        {/* Setup Card */}
        {isSetupMode ? (
          <View style={styles.setupCard}>
            <Text style={styles.cardTitle}>🎯 Set Safe Zone</Text>
            <Text style={styles.instruction}>
              Tap on the map or drag the green marker to set the safe zone
              center
            </Text>

            <View style={styles.radiusControl}>
              <Text style={styles.radiusLabel}>Safe Zone Radius</Text>
              <View style={styles.radiusDisplay}>
                <Text style={styles.radiusValue}>{radius}m</Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={50}
                maximumValue={1000}
                step={50}
                value={radius}
                onValueChange={setRadius}
                minimumTrackTintColor="#22c55e"
                maximumTrackTintColor="#d1d5db"
                thumbTintColor="#22c55e"
              />
              <View style={styles.radiusRange}>
                <Text style={styles.rangeText}>50m</Text>
                <Text style={styles.rangeText}>1000m</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.useCurrentBtn}
              onPress={getCurrentLocation}
            >
              <Text style={styles.useCurrentText}>
                📍 Use Current Location
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={saveSafeZone}>
              <Text style={styles.saveBtnText}>Save Safe Zone</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.monitoringCard}>
            <View style={styles.monitoringHeader}>
              <Text style={styles.cardTitle}>🛡️ Monitoring</Text>
              <Switch
                value={isMonitoring}
                onValueChange={setIsMonitoring}
                trackColor={{ false: "#d1d5db", true: "#86efac" }}
                thumbColor={isMonitoring ? "#22c55e" : "#f3f4f6"}
              />
            </View>

            <Text style={styles.monitoringInfo}>
              {isMonitoring
                ? "✅ Actively monitoring location. You'll receive alerts if the patient leaves the safe zone."
                : "⏸️ Monitoring paused. Toggle to start."}
            </Text>

            <View style={styles.zoneInfo}>
              <Text style={styles.zoneInfoLabel}>Safe Zone Radius:</Text>
              <Text style={styles.zoneInfoValue}>{radius}m</Text>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.recenterBtn}
                onPress={recenterMap}
              >
                <Text style={styles.recenterText}>📍 Recenter Map</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resetBtn}
                onPress={resetSafeZone}
              >
                <Text style={styles.resetText}>🔄 Reset Zone</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ How it works</Text>
          <Text style={styles.infoText}>
            • Set a safe zone by placing the marker and adjusting the radius
            {"\n"}• Toggle monitoring to start tracking
            {"\n"}• Automatic SMS alerts when patient leaves the zone
            {"\n"}• Notifications when they return to safety
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    ...Platform.select({
      ios: { paddingTop: 50 },
      android: { paddingTop: 12 },
    }),
  },
  backBtn: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: "#2563eb",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  placeholder: {
    width: 60,
  },
  map: {
    height: "45%",
  },
  locationMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  controlPanel: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  statusCard: {
    backgroundColor: "#fff",
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  distanceInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  distanceLabel: {
    fontSize: 14,
    color: "#6b7280",
  },
  distanceValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2563eb",
  },
  setupCard: {
    backgroundColor: "#fff",
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 8,
  },
  instruction: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 16,
    lineHeight: 20,
  },
  radiusControl: {
    marginBottom: 16,
  },
  radiusLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  radiusDisplay: {
    alignSelf: "center",
    backgroundColor: "#f0fdf4",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  radiusValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#22c55e",
  },
  slider: {
    width: "100%",
    height: 40,
  },
  radiusRange: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  rangeText: {
    fontSize: 12,
    color: "#9ca3af",
  },
  useCurrentBtn: {
    backgroundColor: "#eff6ff",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#3b82f6",
  },
  useCurrentText: {
    color: "#2563eb",
    fontSize: 14,
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#22c55e",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  monitoringCard: {
    backgroundColor: "#fff",
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  monitoringHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  monitoringInfo: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 16,
    lineHeight: 20,
  },
  zoneInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  zoneInfoLabel: {
    fontSize: 14,
    color: "#6b7280",
  },
  zoneInfoValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#22c55e",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  recenterBtn: {
    flex: 1,
    backgroundColor: "#eff6ff",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3b82f6",
  },
  recenterText: {
    color: "#2563eb",
    fontSize: 14,
    fontWeight: "600",
  },
  resetBtn: {
    flex: 1,
    backgroundColor: "#fef2f2",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  resetText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "600",
  },
  infoCard: {
    backgroundColor: "#fef3c7",
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#92400e",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#78350f",
    lineHeight: 20,
  },
});