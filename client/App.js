import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, ActivityIndicator, StyleSheet } from "react-native";

// Your PC's LAN IP so the phone/emulator can reach the API
const API_URL = "http://192.168.1.111:4000";

export default function App() {
  const [status, setStatus] = useState("Checking API...");
  const [error, setError] = useState("");

  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await fetch(`${API_URL}/api/health`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        setStatus(`API OK: ${data.message}`);
        setError("");
      } catch (err) {
        setStatus("API unreachable");
        setError(err.message);
      }
    };

    checkAPI();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>CareFlow</Text>
        <Text style={styles.subtitle}>Mobile Triage System</Text>

        <Text style={styles.label}>Backend Status:</Text>
        <Text style={styles.status}>{status}</Text>

        {status === "Checking API..." && (
          <ActivityIndicator size="large" color="#4ade80" />
        )}

        {error ? <Text style={styles.error}>Error: {error}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: "#1e293b",
    padding: 24,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "white",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: "#cbd5e1",
  },
  status: {
    fontSize: 16,
    color: "#4ade80",
    marginTop: 4,
    marginBottom: 16,
  },
  error: {
    fontSize: 14,
    color: "#f87171",
    marginTop: 8,
  },
});
