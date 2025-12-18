import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

// Open CMD and Run 'ipconfig' and use your IPv4 Address
const API_URL = "http://192.168.1.109:4000";

export default function LoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState<string>("nurse1");
  const [password, setPassword] = useState<string>("Password123");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const msg =
          errBody?.error ||
          errBody?.message ||
          `Login failed (HTTP ${response.status})`;
        throw new Error(msg);
      }

      const data = await response.json();

      if (!data.token) {
        throw new Error("No token returned from server.");
      }

      // Store token for later use (e.g. in patients screen)
      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("authUser", username);

      // Navigate to triage queue
      router.replace("/patients" as any);
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.outer}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Staff Login</Text>
          <Text style={styles.subtitle}>
            Enter your credentials to access CareFlow.
          </Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. nurse1"
            placeholderTextColor="#64748b"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#64748b"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0f172a" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </Pressable>

          <Text style={styles.helper}>
            Demo user: <Text style={styles.code}>nurse1 / Password123</Text>
          </Text>
          <Text style={styles.helperSmall}>
            API: {API_URL.replace("http://", "")}/api/auth/login
          </Text>
        </View>
      </KeyboardAvoidingView>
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
    padding: 24,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#020617",
    padding: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "white",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    color: "#e5e7eb",
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#e5e7eb",
    fontSize: 14,
    backgroundColor: "#020617",
  },
  button: {
    marginTop: 24,
    backgroundColor: "#22c55e",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 16,
  },
  error: {
    marginTop: 12,
    color: "#f97316",
    fontSize: 13,
  },
  helper: {
    marginTop: 16,
    fontSize: 12,
    color: "#9ca3af",
  },
  helperSmall: {
    marginTop: 4,
    fontSize: 11,
    color: "#64748b",
  },
  code: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    color: "#e5e7eb",
  },
});
