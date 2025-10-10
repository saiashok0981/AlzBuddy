// ===== src/pages/RoleSelection.js =====
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAppContext } from "../context/AppContext";

const RoleSelection = () => {
  const navigation = useNavigation();
  const { setUserRole } = useAppContext();

  const handleRoleSelection = (role) => {
    setUserRole(role);
    if (role === "patient") {
      navigation.navigate("MainMenu");
    } else if (role === "caregiver") {
      navigation.navigate("CareHome");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AlzBuddy</Text>
        <Text style={styles.subtitle}>Choose your role to continue</Text>
      </View>

      <View style={styles.roleButtons}>
        <TouchableOpacity
          style={[styles.roleButton, styles.patient]}
          onPress={() => handleRoleSelection("patient")}
        >
          <Text style={styles.buttonIcon}>👤</Text>
          <Text style={styles.buttonText}>I am a Patient</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleButton, styles.caregiver]}
          onPress={() => handleRoleSelection("caregiver")}
        >
          <Text style={styles.buttonIcon}>👨‍⚕️</Text>
          <Text style={styles.buttonText}>I am a Caregiver</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Supporting cognitive health together</Text>
      </View>
    </View>
  );
};

export default RoleSelection;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  header: {
    marginBottom: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 5,
  },
  roleButtons: {
    width: "100%",
    marginTop: 20,
  },
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    marginVertical: 10,
  },
  patient: {
    backgroundColor: "#cce5ff",
  },
  caregiver: {
    backgroundColor: "#e6ffe6",
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "500",
  },
  footer: {
    marginTop: 40,
  },
  footerText: {
    fontSize: 14,
    color: "#444",
  },
});