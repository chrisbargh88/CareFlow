import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

// Open CMD and Run 'ipconfig' and use your IPv4 Address
const API_URL = "http://192.168.1.111:4000";

const STATUS_OPTIONS = ["Waiting", "Observation", "Stable", "Urgent"];
const TRIAGE_OPTIONS = ["Cat 1", "Cat 2", "Cat 3", "Cat 4", "Cat 5"];

export default function NewPatientScreen() {
  const router = useRouter();

  const [name, setName] = useState<string>("");
  const [room, setRoom] = useState<string>("");
  const [status, setStatus] = useState<string>("Waiting");
  const [priority, setPriority] = useState<string>("Cat 3");
  const [initialNote, setInitialNote] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleCreate = async () => {
    setError("");

    if (!name.trim()) {
      setError("Patient name is required.");
      return;
    }

    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setError("Not authenticated. Please log in again.");
        return;
      }

      const payload = {
        name: name.trim(),
        room: room.trim() || null,
        status: status.trim() || "Waiting",
        priority: priority.trim() || "Cat 3",
      };

      const response = await fetch(`${API_URL}/api/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const body = await response.json().catch(() => null as any);

      if (!response.ok) {
        const msg =
          body?.error ||
          body?.message ||
          `Failed to create patient (HTTP ${response.status})`;
        throw new Error(msg);
      }

      // ✅ FIXED — now correctly reads patientId from server
      const createdPatientId: number | undefined =
        body?.patientId ??
        body?.id ??
        body?.patient?.id ??
        body?.data?.id;

      // If there's an initial triage note and we got a valid ID, post the note
      if (initialNote.trim() && createdPatientId) {
        const noteResponse = await fetch(
          `${API_URL}/api/patients/${createdPatientId}/notes`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ content: initialNote.trim() }),
          }
        );

        if (!noteResponse.ok) {
          const noteBody = await noteResponse.json().catch(() => ({}));
          const noteMsg =
            noteBody?.error ||
            noteBody?.message ||
            `Patient created, but failed to save initial note (HTTP ${noteResponse.status})`;

          console.warn(noteMsg);
        }
      }

      Alert.alert(
        "Patient created",
        "The patient was added to the triage queue.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/patients" as any),
          },
        ]
      );
    } catch (err: any) {
      setError(err.message || "Unable to create patient.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.outer}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <View style={styles.card}>
            <Text style={styles.title}>New Patient</Text>
            <Text style={styles.subtitle}>
              Register a new patient into the triage queue.
            </Text>

            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. John Smith"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Status</Text>
            <Text style={styles.helperText}>
              Set the patient&apos;s initial clinical status.
            </Text>
            <View style={styles.chipRow}>
              {STATUS_OPTIONS.map((option) => {
                const isActive = status.toLowerCase() === option.toLowerCase();
                return (
                  <Pressable
                    key={option}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setStatus(option)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isActive && styles.chipTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Room / Ward</Text>
            <TextInput
              style={styles.input}
              value={room}
              onChangeText={setRoom}
              placeholder="e.g. Ward 3, Room 12"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Triage category</Text>
            <Text style={styles.helperText}>
              Cat 1 = immediate / life-threatening, Cat 5 = least urgent.
            </Text>
            <View style={styles.chipRow}>
              {TRIAGE_OPTIONS.map((option) => {
                const isActive = priority.toLowerCase() === option.toLowerCase();
                return (
                  <Pressable
                    key={option}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setPriority(option)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isActive && styles.chipTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Initial clinical note (optional)</Text>
            <Text style={styles.helperText}>
              This note will be saved against the new patient record.
            </Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              value={initialNote}
              onChangeText={setInitialNote}
              placeholder="Initial triage notes, observations, or symptoms..."
              placeholderTextColor="#64748b"
              multiline
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleCreate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0f172a" />
              ) : (
                <Text style={styles.buttonText}>Create Patient</Text>
              )}
            </Pressable>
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
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  title: {
    fontSize: 20,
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
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 10,
  },
  helperText: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 2,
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
    marginTop: 4,
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    marginRight: 8,
    marginTop: 6,
    backgroundColor: "#020617",
  },
  chipActive: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  chipText: {
    fontSize: 12,
    color: "#e5e7eb",
  },
  chipTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },
  button: {
    marginTop: 20,
    backgroundColor: "#22c55e",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 15,
  },
  error: {
    marginTop: 10,
    color: "#f97316",
    fontSize: 13,
    textAlign: "center",
  },
});
