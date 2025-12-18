import React, { useCallback, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import {
  useLocalSearchParams,
  useFocusEffect,
  useRouter,
} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Open CMD and Run 'ipconfig' and use your IPv4 Address
const API_URL = "http://192.168.1.109:4000";

type Patient = {
  id?: number;
  name: string;
  room?: string;
  status?: string;
  priority?: string;
  created_at?: string;
  age?: number;
  presentingIssue?: string;
};

type Note = {
  id?: number;
  patient_id?: number;
  content: string;
  created_at?: string;
  author?: string;
};

const STATUS_OPTIONS = ["Waiting", "Observation", "Stable", "Urgent"];
const TRIAGE_OPTIONS = ["Cat 1", "Cat 2", "Cat 3", "Cat 4", "Cat 5"];

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [patient, setPatient] = useState<Patient | null>(null);

  // Editable fields
  const [editableName, setEditableName] = useState<string>("");
  const [editableRoom, setEditableRoom] = useState<string>("");
  const [editableStatus, setEditableStatus] = useState<string>("");
  const [editablePriority, setEditablePriority] = useState<string>("");

  const [updateLoading, setUpdateLoading] = useState<boolean>(false);
  const [updateError, setUpdateError] = useState<string>("");
  const [updateMessage, setUpdateMessage] = useState<string>("");

  // Notes state
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notesLoading, setNotesLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [noteError, setNoteError] = useState<string>("");
  const [newNote, setNewNote] = useState<string>("");
  const [savingNote, setSavingNote] = useState<boolean>(false);

  const loadPatient = useCallback(async () => {
    if (!id) {
      setError("No patient ID provided.");
      setLoading(false);
      return;
    }

    try {
      setError("");
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setError("Not authenticated.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/api/patients/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const msg =
          body?.error ||
          body?.message ||
          `Failed to load patient (HTTP ${response.status})`;
        throw new Error(msg);
      }

      const data: Patient = await response.json();
      setPatient(data);

      // Initialise editable fields from fetched data
      setEditableName(data.name || "");
      setEditableRoom(data.room || "");
      setEditableStatus(data.status || "Waiting");
      setEditablePriority(data.priority || "Cat 3");
    } catch (err: any) {
      setError(err.message || "Unable to load patient.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadNotes = useCallback(async () => {
    if (!id) return;
    try {
      setNoteError("");
      setNotesLoading(true);

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setNoteError("Not authenticated.");
        return;
      }

      const response = await fetch(`${API_URL}/api/patients/${id}/notes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const msg =
          body?.error ||
          body?.message ||
          `Unable to load notes (HTTP ${response.status})`;
        throw new Error(msg);
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setNotes(data);
      } else {
        setNotes([]);
      }
    } catch (err: any) {
      setNoteError(err.message || "Notes could not be loaded.");
    } finally {
      setNotesLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadPatient();
      loadNotes();
    }, [loadPatient, loadNotes])
  );

  const handleSavePatient = async () => {
    if (!id) return;

    setUpdateError("");
    setUpdateMessage("");

    if (!editableName.trim()) {
      setUpdateError("Name cannot be empty.");
      return;
    }

    try {
      setUpdateLoading(true);

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setUpdateError("Not authenticated.");
        return;
      }

      const payload: any = {
        name: editableName.trim(),
        room: editableRoom.trim() || null,
        status: editableStatus.trim() || null,
        priority: editablePriority.trim() || null,
      };

      const response = await fetch(`${API_URL}/api/patients/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const msg =
          body?.error ||
          body?.message ||
          `Failed to update patient (HTTP ${response.status})`;
        throw new Error(msg);
      }

      setUpdateMessage("Patient details updated.");
      // Refresh patient data
      loadPatient();
    } catch (err: any) {
      setUpdateError(err.message || "Unable to update patient.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!id) return;
    if (!newNote.trim()) {
      setNoteError("Note content cannot be empty.");
      return;
    }

    try {
      setSavingNote(true);
      setNoteError("");

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        setNoteError("Not authenticated.");
        return;
      }

      const response = await fetch(`${API_URL}/api/patients/${id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newNote.trim() }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const msg =
          body?.error ||
          body?.message ||
          `Failed to save note (HTTP ${response.status})`;
        throw new Error(msg);
      }

      setNewNote("");
      loadNotes();
    } catch (err: any) {
      setNoteError(err.message || "Unable to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  const doDeletePatient = async () => {
  if (!id) return;

  const token = await AsyncStorage.getItem("authToken");
  if (!token) {
    Alert.alert("Not authenticated", "Please log in again.");
    return;
  }

  const response = await fetch(`${API_URL}/api/patients/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const msg =
      body?.error ||
      body?.message ||
      `Failed to delete patient (HTTP ${response.status})`;
    throw new Error(msg);
  }

  Alert.alert(
    "Patient deleted",
    "The patient was removed from the queue."
  );
  router.replace("/patients" as any);
};

const handleDeletePatient = () => {
  console.log("DELETE BUTTON PRESSED");
  if (!id) return;

  // ✅ Web: Alert.alert callbacks are unreliable
  if (Platform.OS === "web") {
    const confirmed = window.confirm(
      "Are you sure you want to remove this patient from the triage queue?"
    );
    if (!confirmed) return;

    doDeletePatient().catch((err: any) => {
      Alert.alert(
        "Error",
        err?.message || "Unable to delete patient."
      );
    });
    return;
  }

  // ✅ Native: Alert.alert works correctly
  Alert.alert(
    "Delete patient",
    "Are you sure you want to remove this patient from the triage queue?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          doDeletePatient().catch((err: any) => {
            Alert.alert(
              "Error",
              err?.message || "Unable to delete patient."
            );
          });
        },
      },
    ]
  );
};

  if (loading) {
    return (
      <SafeAreaView style={styles.centerOuter}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading patient...</Text>
      </SafeAreaView>
    );
  }

  if (error || !patient) {
    return (
      <SafeAreaView style={styles.centerOuter}>
        <Text style={styles.error}>{error || "Patient not found."}</Text>
      </SafeAreaView>
    );
  }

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
          {/* Editable Details Card */}
          <View style={styles.card}>
            <Text style={styles.name}>Patient Details</Text>

            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={editableName}
              onChangeText={setEditableName}
              placeholder="Patient name"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Status</Text>
            <Text style={styles.helperText}>
              Set the current clinical status of the patient.
            </Text>
            <View style={styles.chipRow}>
              {STATUS_OPTIONS.map((option) => {
                const isActive =
                  editableStatus.toLowerCase() === option.toLowerCase();
                return (
                  <Pressable
                    key={option}
                    style={[
                      styles.chip,
                      isActive && styles.chipActive,
                    ]}
                    onPress={() => setEditableStatus(option)}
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
              value={editableRoom}
              onChangeText={setEditableRoom}
              placeholder="e.g. Ward 3, Room 12"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Triage category</Text>
            <Text style={styles.helperText}>
              Cat 1 = immediate / life-threatening, Cat 5 = least urgent.
            </Text>
            <View style={styles.chipRow}>
              {TRIAGE_OPTIONS.map((option) => {
                const isActive =
                  editablePriority.toLowerCase() === option.toLowerCase();
                return (
                  <Pressable
                    key={option}
                    style={[
                      styles.chip,
                      isActive && styles.chipActive,
                    ]}
                    onPress={() => setEditablePriority(option)}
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

            {/* Read-only info */}
            {patient.presentingIssue ? (
              <>
                <Text style={styles.label}>Presenting issue</Text>
                <Text style={styles.value}>{patient.presentingIssue}</Text>
              </>
            ) : null}

            {patient.age !== undefined ? (
              <>
                <Text style={styles.label}>Age</Text>
                <Text style={styles.value}>{patient.age}</Text>
              </>
            ) : null}

            {patient.created_at ? (
              <>
                <Text style={styles.label}>Arrived</Text>
                <Text style={styles.value}>
                  {new Date(patient.created_at).toLocaleString()}
                </Text>
              </>
            ) : null}

            {updateError ? (
              <Text style={styles.error}>{updateError}</Text>
            ) : null}
            {updateMessage ? (
              <Text style={styles.success}>{updateMessage}</Text>
            ) : null}

            <Pressable
              style={[
                styles.button,
                updateLoading && styles.buttonDisabled,
              ]}
              onPress={handleSavePatient}
              disabled={updateLoading}
            >
              {updateLoading ? (
                <ActivityIndicator color="#0f172a" />
              ) : (
                <Text style={styles.buttonText}>Save Details</Text>
              )}
            </Pressable>
          </View>

          {/* Notes Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Clinical Notes</Text>

            {notesLoading ? (
              <View style={styles.notesLoadingRow}>
                <ActivityIndicator size="small" />
                <Text style={styles.notesLoadingText}>
                  Loading notes…
                </Text>
              </View>
            ) : null}

            {noteError ? (
              <Text style={styles.error}>{noteError}</Text>
            ) : null}

            {notes.length === 0 && !notesLoading && !noteError ? (
              <Text style={styles.emptyNotes}>
                No notes recorded for this patient yet.
              </Text>
            ) : null}

            {notes.map((note) => (
              <View
                key={note.id ?? Math.random()}
                style={styles.noteCard}
              >
                <Text style={styles.noteContent}>{note.content}</Text>
                <Text style={styles.noteMeta}>
                  {note.created_at
                    ? new Date(note.created_at).toLocaleString()
                    : ""}
                  {note.author ? ` • ${note.author}` : ""}
                </Text>
              </View>
            ))}

            <Text style={[styles.label, { marginTop: 12 }]}>
              Add new note
            </Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              multiline
              placeholder="e.g. Patient reports increasing pain, ECG ordered…"
              placeholderTextColor="#64748b"
              value={newNote}
              onChangeText={setNewNote}
            />

            <Pressable
              style={[
                styles.button,
                savingNote && styles.buttonDisabled,
              ]}
              onPress={handleAddNote}
              disabled={savingNote}
            >
              {savingNote ? (
                <ActivityIndicator color="#0f172a" />
              ) : (
                <Text style={styles.buttonText}>Save Note</Text>
              )}
            </Pressable>
          </View>

          {/* Danger zone */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Danger zone</Text>
            <Text style={styles.helperText}>
              Deleting a patient will remove them from the triage queue. This action cannot be undone.
            </Text>

            <Pressable
              style={styles.deleteButton}
              onPress={handleDeletePatient}
            >
              <Text style={styles.deleteButtonText}>Delete Patient</Text>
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
  centerOuter: {
    flex: 1,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    color: "#e5e7eb",
    fontSize: 14,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "white",
    marginBottom: 8,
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
  value: {
    fontSize: 14,
    color: "#e5e7eb",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
    marginBottom: 8,
  },
  notesLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  notesLoadingText: {
    marginLeft: 8,
    color: "#e5e7eb",
    fontSize: 13,
  },
  emptyNotes: {
    fontSize: 13,
    color: "#9ca3af",
    marginBottom: 8,
  },
  noteCard: {
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  noteContent: {
    fontSize: 14,
    color: "#e5e7eb",
  },
  noteMeta: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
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
    marginTop: 16,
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
    marginTop: 8,
    color: "#f97316",
    fontSize: 13,
    textAlign: "center",
  },
  success: {
    marginTop: 8,
    color: "#4ade80",
    fontSize: 13,
    textAlign: "center",
  },
  deleteButton: {
    marginTop: 16,
    backgroundColor: "#b91c1c",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#7f1d1d",
  },
  deleteButtonText: {
    color: "#f9fafb",
    fontWeight: "700",
    fontSize: 15,
  },
});

