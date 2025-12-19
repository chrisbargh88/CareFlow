import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, ActivityIndicator, StyleSheet } from "react-native";

// Your PC's LAN IP so the phone/emulator can reach the API
// IMPORTANT: do NOT include /api here. We append /api/health below.
const API_URL = "http://192.168.1.111:4000";

export default function App() {
  const [status, setStatus] = useState("Checking API...");
  const [error, setError] = useState("");
  const [debug, setDebug] = useState("");

  useEffect(() => {
    let cancelled = false;

    const checkAPI = async () => {
      const url = `${API_URL}/api/health`;
      console.log("[CareFlow] Checking backend:", url);
      if (!cancelled) setDebug(`GET ${url}`);

      try {
        const response = await fetch(url);

        // If not ok, try to read response body for better diagnostics
        if (!response.ok) {
          let body = "";
          try {
            body = await response.text();
          } catch (_) {}

          throw new Error(
            `HTTP ${response.status} ${response.statusText || ""}${body ? ` — ${body}` : ""}`
          );
        }

        const data = await response.json();

        if (!cancelled) {
          setStatus(`API OK: ${data.message || "Healthy"}`);
          setError("");
        }
      } catch (err) {
        const msg = err?.message ?? String(err);

        if (!cancelled) {
          setStatus("API unreachable");
          setError(msg);
        }

        console.log("[CareFlow] Backend check failed:", msg);
      }
    };

    checkAPI();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>CareFlow</Text>
        <Text style={styles.subtitle}>Mobile Triage System</Text>

        <Text style={styles.label}>Backend Status:</Text>
        <Text style={styles.status}>{status}</Text>

        {status === "Checking API..." && <ActivityIndicator size="large" color="#4ade80" />}

        {debug ? <Text style={styles.debug}>{debug}</Text> : null}
        {error ? <Text style={styles.error}>Error: {error}</Text> : null}

        <Text style={styles.hint}>
          Tip: If you see HTTP 404, the app is reaching the server but the route is wrong (often
          because API_URL includes “/api” somewhere else).
        </Text>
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
  debug: {
    fontSize: 12,
    color: "#93c5fd",
    marginTop: 8,
  },
  error: {
    fontSize: 14,
    color: "#f87171",
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 14,
    lineHeight: 16,
  },
});
