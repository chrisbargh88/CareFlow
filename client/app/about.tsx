import React from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Linking,
} from "react-native";

// 👉 Update this if testing on a physical device
// Example: http://192.168.0.25:4000/api-docs
const SWAGGER_URL = "http://localhost:4000/api-docs";

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.outer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* App Overview */}
        <View style={styles.card}>
          <Text style={styles.title}>CareFlow</Text>
          <Text style={styles.subtitle}>Mobile Triage Management System</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        {/* Developer Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Developer</Text>
          <Text style={styles.bodyText}>Chris Bargh</Text>
          <Text style={styles.bodyText}>Student ID: n12380172</Text>
          <Text style={styles.bodyText}>
            QUT – IFQ666 Web & Mobile App Development
          </Text>
        </View>

        {/* Purpose */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Purpose</Text>
          <Text style={styles.bodyText}>
            CareFlow is a lightweight triage workflow tool allowing clinical
            staff to register new patients, assign room or ward details, update
            patient status, enter clinical notes, and manage the active triage
            queue from a mobile device.
          </Text>
        </View>

        {/* Technologies */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Technologies Used</Text>
          <Text style={styles.listItem}>• React Native (Expo)</Text>
          <Text style={styles.listItem}>• Expo Router</Text>
          <Text style={styles.listItem}>• Node.js + Express REST API</Text>
          <Text style={styles.listItem}>• MySQL (Relational Database)</Text>
          <Text style={styles.listItem}>
            • JSON Web Tokens (JWT) authentication
          </Text>
          <Text style={styles.listItem}>• AsyncStorage persistence</Text>
          <Text style={styles.listItem}>• Swagger (OpenAPI) documentation</Text>
        </View>

        {/* API Endpoints */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>API Endpoints</Text>
          <Text style={styles.listItem}>GET /api/health</Text>
          <Text style={styles.listItem}>POST /api/auth/login</Text>
          <Text style={styles.listItem}>GET /api/patients</Text>
          <Text style={styles.listItem}>POST /api/patients</Text>
          <Text style={styles.listItem}>GET /api/patients/:id</Text>
          <Text style={styles.listItem}>PUT /api/patients/:id</Text>
          <Text style={styles.listItem}>DELETE /api/patients/:id</Text>
          <Text style={styles.listItem}>GET /api/patients/:id/notes</Text>
          <Text style={styles.listItem}>POST /api/patients/:id/notes</Text>
        </View>

        {/* Swagger Documentation */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>API Documentation</Text>
          <Text style={styles.bodyText}>
            The CareFlow backend API is fully documented using Swagger (OpenAPI),
            providing an interactive interface for exploring and testing all
            available endpoints.
          </Text>
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(SWAGGER_URL)}
          >
            Open Swagger UI
          </Text>
        </View>

        {/* Source Code */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Source Code</Text>
          <Text
            style={styles.link}
            onPress={() =>
              Linking.openURL("https://github.com/chrisbargh88/CareFlow")
            }
          >
            GitHub Repository
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#020617",
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "white",
  },
  subtitle: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 4,
  },
  version: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
    marginBottom: 6,
  },
  bodyText: {
    fontSize: 14,
    color: "#e5e7eb",
    marginBottom: 6,
  },
  listItem: {
    fontSize: 14,
    color: "#e5e7eb",
    marginBottom: 2,
  },
  link: {
    fontSize: 14,
    color: "#22c55e",
    fontWeight: "600",
    marginTop: 6,
  },
});
