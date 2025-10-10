// ===== src/pages/caregiver/CareHome.js =====
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const CareHome = () => {
  const navigation = useNavigation();

  const caregiverFeatures = [
    {
      id: "location",
      title: "Live Location",
      icon: "📍",
      description: "View patient location on map",
      path: "LiveLocation",
    },
    {
      id: "tasks",
      title: "Unfinished Tasks",
      icon: "📋",
      description: "Tasks not completed by patient",
      path: "UnfinishedTasks",
    },
    {
      id: "games",
      title: "Game Scores",
      icon: "🎮",
      description: "View patient's game performance",
      path: "GameScores",
    },
  ];

  const goHome = () => {
    navigation.navigate("RoleSelection");
  };

  const handleFeaturePress = (feature) => {
    if (feature.path === "UnfinishedTasks") {
      navigation.navigate("UnfinishedTasks");
    } else if (feature.path === "LiveLocation") {
      navigation.navigate("LiveLocation");
    } else if (feature.path === "GameScores") {
      navigation.navigate("GameScores");
    } else {
      Alert.alert(
        "Coming Soon",
        `${feature.title} feature is under development.`
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goHome}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Caregiver Portal</Text>
      </View>

      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome, Caregiver!</Text>
        <Text style={styles.welcomeSubtext}>
          Monitor and support your patient's daily activities
        </Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.instruction}>
          Select an option to monitor patient activity
        </Text>

        <View style={styles.featureGrid}>
          {caregiverFeatures.map((feature) => (
            <TouchableOpacity
              key={feature.id}
              style={styles.featureCard}
              onPress={() => handleFeaturePress(feature)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <Text style={styles.featureTitle}>{feature.title}</Text>
              </View>
              <Text style={styles.featureDescription}>
                {feature.description}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={styles.arrowIcon}>→</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Available Features:</Text>
          <Text style={styles.infoBullet}>
            • 📍 <Text style={styles.bold}>Live Location</Text> - Real-time GPS
            tracking on interactive map
          </Text>
          <Text style={styles.infoBullet}>
            • 📋 <Text style={styles.bold}>Unfinished Tasks</Text> - Access
            tasks patient didn't complete after 3 reminders
          </Text>
          <Text style={styles.infoBullet}>
            • 🎮 <Text style={styles.bold}>Game Scores</Text> - Monitor
            cognitive game performance
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default CareHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    fontSize: 24,
    marginRight: 15,
    fontWeight: "bold",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  welcomeSection: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#c8e6c9",
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2e7d32",
  },
  welcomeSubtext: {
    fontSize: 14,
    color: "#558b2f",
    marginTop: 5,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  instruction: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
    textAlign: "center",
  },
  featureGrid: {
    marginBottom: 30,
  },
  featureCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginVertical: 10,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#4f46e5",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  featureIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  featureDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  cardFooter: {
    alignItems: "flex-end",
  },
  arrowIcon: {
    fontSize: 18,
    color: "#4f46e5",
    fontWeight: "bold",
  },
  infoSection: {
    backgroundColor: "#f0f4ff",
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#4f46e5",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  infoBullet: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
    lineHeight: 20,
  },
  bold: {
    fontWeight: "bold",
    color: "#2e3e50",
  },
});