// ===== src/pages/EmergencyContact.js =====
import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Linking } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "emergency_contact";

const EmergencyContact = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    loadContact();
  }, []);

  const loadContact = async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      const { name, phone } = JSON.parse(stored);
      setName(name);
      setPhone(phone);
    }
  };

  const saveContact = async () => {
    if (name.trim() === "" || phone.trim() === "") return;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ name, phone }));
    alert("Emergency contact saved!");
  };

  const callContact = () => {
    if (phone.trim() === "") return;
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency Contact</Text>

      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <TouchableOpacity style={styles.saveButton} onPress={saveContact}>
        <Text style={styles.buttonText}>Save Contact</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.callButton} onPress={callContact}>
        <Text style={styles.buttonText}>📞 Call {name || "Contact"}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default EmergencyContact;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
  },
  saveButton: {
    backgroundColor: "#4f46e5",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  callButton: {
    backgroundColor: "#e11d48",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});
