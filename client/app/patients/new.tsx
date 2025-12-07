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
  ScrollView,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const API_URL = "http://192.168.1.111:4000";

export default function NewPatientScreen() {
  const router = useRouter();

  const [name, setName] = useState<string>("");
  const [age, setAge] = useState<string>("");
  const [room, setRoom] = useState<string>(""); // NEW
  const [presentingIssue, setPresentingIssue] = useState<string>("");
  const [priority, setPriority] = useState<string>("Cat 3");
  const [status, setStatus] = useState<string>("Waiting");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleSave = async () => {
    setError("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!presentingIssue.trim()) {
      setError("Presenting issue is required.");
      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setError("You are not logged in.");
        router.replace("/login" as any);
        return;
      }

      // Build payload
      const payload: any = {
        name: name.trim(),
        presentingIssue: presentingIssue.trim(),
        priority: priority.trim(),
        status: status.trim(),
      };

      if (room.trim()) {
        payload.room = room.trim(); // NEW: send room
      }

      if (age.trim()) {
        const numericAge = Number(age.trim());
        if (!isNaN(numericAge)) {
          payload.age = numericAge;
        }
      }

      const response = await fetch(`${API_URL}/api/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const msg =
          errBody?.error ||
          errBody?.message ||
          `Failed to create patient (HTTP ${response.status})`;
        throw new Error(msg);
      }

      Alert.alert("Patient created", "The patient has been added to the queue.");
      router.replace("/patients" as any);
    } catch (err: any) {
      setError(err.message || "Unable to create patient.");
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>New Patient</Text>
            <Text style={styles.subtitle}>
              Capture key triage details for a new arrival.
            </Text>

            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. John Smith"
              placeholderTextColor="#64748b"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Age</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 42"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
              value={age}
              onChangeText={setAge}
            />

            <Text style={styles.label}>Room / Ward</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ward 3, Room 12"
              placeholderTextColor="#64748b"
              value={room}
              onChangeText={setRoom}
            />

            <Text style={styles.label}>Presenting Issue *</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="e.g. Chest pain, dizziness, shortness of breath…"
              placeholderTextColor="#64748b"
              multiline
              numberOfLines={3}
              value={presentingIssue}
              onChangeText={setPresentingIssue}
            />

            <Text style={styles.label}>Priority (Triage Category)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Cat 2, Cat 3"
              placeholderTextColor="#64748b"
              value={priority}
              onChangeText={setPriority}
            />

            <Text style={styles.label}>Status</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Waiting, In treatment, Observation"
              placeholderTextColor="#64748b"
              value={status}
              onChangeText={setStatus}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0f172a" />
              ) : (
                <Text style={styles.buttonText}>Save Patient</Text>
              )}
            </Pressable>

            <Text style={styles.helper}>
              Fields marked * are required. Triage category, status and room can
              be updated later.
            </Text>
          </View>
        </ScrollView>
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
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "#020617",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "white",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#9ca3af",
    marginBottom: 16,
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
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#e5e7eb",
    fontSize: 14,
    backgroundColor: "#020617",
  },
  multiline: {
    textAlignVertical: "top",
    height: 80,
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
});
