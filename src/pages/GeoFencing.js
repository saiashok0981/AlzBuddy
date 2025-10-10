import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import * as SMS from "expo-sms";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "emergency_contact";

const GeoFencing = () => {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("200");
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setContact(JSON.parse(stored));
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true },
      });
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Notifications are required for alerts.");
      }
    })();
  }, []);

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const toRad = (val) => (val * Math.PI) / 180;
    const φ1 = toRad(lat1), φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);
    const a =
      Math.sin(Δφ / 2) ** 2 +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const sendEmergencySMS = async (message) => {
    if (!contact?.phone) return;
    const isAvailable = await SMS.isAvailableAsync();
    if (isAvailable) await SMS.sendSMSAsync([contact.phone], message);
    else Alert.alert("SMS not available", "This device cannot send SMS");
  };

  const startGeofencing = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
      const currentLat = loc.coords.latitude;
      const currentLon = loc.coords.longitude;

      const safeLat = parseFloat(latitude);
      const safeLon = parseFloat(longitude);
      const safeRadius = parseInt(radius);

      const distance = getDistance(currentLat, currentLon, safeLat, safeLon);

      const msg =
        distance > safeRadius
          ? `⚠️ Alert! Person is OUTSIDE the safe zone. Distance: ${Math.round(distance)}m`
          : "✅ Person is inside the safe zone.";

      await Notifications.scheduleNotificationAsync({
        content: { title: distance > safeRadius ? "⚠️ Alert!" : "✅ Safe", body: msg },
        trigger: { seconds: 1 },
      });

      await sendEmergencySMS(msg);

      Alert.alert(distance > safeRadius ? "⚠️ Alert!" : "✅ Monitoring Started", msg);
    } catch (err) {
      console.error("Geofence error:", err);
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set Safe Zone</Text>
      <TextInput
        style={styles.input}
        placeholder="Latitude"
        value={latitude}
        onChangeText={setLatitude}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Longitude"
        value={longitude}
        onChangeText={setLongitude}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Radius (meters)"
        value={radius}
        onChangeText={setRadius}
        keyboardType="numeric"
      />
      <Button title={loading ? "Processing..." : "Start Geofencing"} onPress={startGeofencing} disabled={loading} />
    </View>
  );
};

export default GeoFencing;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
});
