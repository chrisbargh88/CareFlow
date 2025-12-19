import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  Image,
} from "react-native";
import { Link, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Open CMD and Run 'ipconfig' and use your IPv4 Address
const API_URL = "http://192.168.1.111:4000";

export default function Index() {
  const [status, setStatus] = useState<string>("Checking API...");
  const [error, setError] = useState<string>("");

  const router = useRouter();

  // Logout handler
  const handleLogout = async () => {
    await AsyncStorage.removeItem("authToken");
    router.replace("/login");
  };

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
      } catch (err: any) {
        setStatus("API unreachable");
        setError(err.message || "Unknown error");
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

        {status === "Checking API..." && <ActivityIndicator size="large" />}

        {error ? <Text style={styles.error}>Error: {error}</Text> : null}

        {/* Navigation buttons */}
        <View style={styles.buttonRow}>
          <Link href="/login" asChild>
            <Pressable style={styles.buttonPrimary}>
              <Text style={styles.buttonText}>Login</Text>
            </Pressable>
          </Link>

          <Link href={"/patients" as any} asChild>
            <Pressable style={styles.buttonSecondary}>
              <Text style={styles.buttonText}>Triage Queue</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.buttonRow}>
          <Link href="/settings" asChild>
            <Pressable style={styles.buttonGhost}>
              <Text style={styles.buttonTextSmall}>Settings</Text>
            </Pressable>
          </Link>

          <Link href="/about" asChild>
            <Pressable style={styles.buttonGhost}>
              <Text style={styles.buttonTextSmall}>About</Text>
            </Pressable>
          </Link>
        </View>

        {/* Logout button */}
        <View style={styles.buttonRow}>
          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Log out</Text>
          </Pressable>
        </View>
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
    position: "relative",
  },
  // Logo styles
  logoTopRight: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  logoSmall: {
    width: 40,
    height: 40,
    opacity: 0.9,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 16,
    marginTop: 4,
  },
  logoImage: {
    width: 200,
    height: 200,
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
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  buttonPrimary: {
    flex: 1,
    backgroundColor: "#22c55e",
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    alignItems: "center",
  },
  buttonSecondary: {
    flex: 1,
    backgroundColor: "#3b82f6",
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: "center",
  },
  buttonGhost: {
    flex: 1,
    borderColor: "#64748b",
    borderWidth: 1,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
  },
  logoutButton: {
    flex: 1,
    backgroundColor: "#d67979ff",
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#7f1d1d",
  },
  logoutButtonText: {
    color: "#f9fafb",
    fontWeight: "700",
    fontSize: 15,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
  buttonTextSmall: {
    color: "#e5e7eb",
    fontWeight: "500",
    fontSize: 13,
  },
});
