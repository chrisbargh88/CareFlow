import React, { useCallback, useState, useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Pressable,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";

// Open CMD and Run 'ipconfig' and use your IPv4 Address
const API_URL = "http://192.168.1.109:4000";

type Patient = {
  id?: number;
  patient_id?: number;
  name: string;
  age?: number;
  presentingIssue?: string;
  priority?: string;
  status?: string;
  room?: string;
  created_at?: string;
};

// Map status text to style
function getStatusStyle(status?: string) {
  if (!status) return styles.statusDefault;

  const s = status.toLowerCase();

  if (s === "urgent") return styles.statusUrgent;
  if (s === "observation") return styles.statusObservation;
  if (s === "stable") return styles.statusStable;
  if (s === "waiting") return styles.statusWaiting;

  return styles.statusDefault;
}

// Map triage priority (Cat 1–5) to style
function getPriorityStyle(priority?: string) {
  if (!priority) return styles.priorityDefault;

  const p = priority.toLowerCase();

  if (p.startsWith("cat 1")) return styles.priorityCat1;
  if (p.startsWith("cat 2")) return styles.priorityCat2;
  if (p.startsWith("cat 3")) return styles.priorityCat3;
  if (p.startsWith("cat 4")) return styles.priorityCat4;
  if (p.startsWith("cat 5")) return styles.priorityCat5;

  return styles.priorityDefault;
}

// Priority ranking for sorting (lower = more urgent)
function getPriorityRank(priority?: string): number {
  if (!priority) return 99;
  const p = priority.toLowerCase();
  if (p.startsWith("cat 1")) return 1;
  if (p.startsWith("cat 2")) return 2;
  if (p.startsWith("cat 3")) return 3;
  if (p.startsWith("cat 4")) return 4;
  if (p.startsWith("cat 5")) return 5;
  return 99;
}

// Status ranking for sorting (lower = more urgent)
function getStatusRank(status?: string): number {
  if (!status) return 99;
  const s = status.toLowerCase();
  if (s === "urgent") return 1;
  if (s === "observation") return 2;
  if (s === "waiting") return 3;
  if (s === "stable") return 4;
  return 99;
}

type SortMode = "arrival" | "priority" | "status";

export default function PatientsScreen() {
  const router = useRouter();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Default sort: triage (priority)
  const [sortMode, setSortMode] = useState<SortMode>("priority");

  const loadPatients = useCallback(async () => {
    try {
      setError("");

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        router.replace("/login" as any);
        return;
      }

      const response = await fetch(`${API_URL}/api/patients`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const msg =
          errBody?.error ||
          errBody?.message ||
          `Failed to load patients (HTTP ${response.status})`;
        throw new Error(msg);
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        setPatients(data);
      } else {
        setPatients([]);
        setError("Unexpected response format from server.");
      }
    } catch (err: any) {
      setError(err.message || "Unable to load triage queue.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadPatients();
    }, [loadPatients])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPatients();
  }, [loadPatients]);

  // Apply sorting
  const sortedPatients = useMemo(() => {
    const copy = [...patients];

    if (sortMode === "arrival") {
      // Most recent first
      copy.sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    } else if (sortMode === "priority") {
      // Lowest Cat number first (Cat 1..5). If equal, fall back to arrival.
      copy.sort((a, b) => {
        const pa = getPriorityRank(a.priority);
        const pb = getPriorityRank(b.priority);
        if (pa !== pb) return pa - pb;

        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    } else if (sortMode === "status") {
      // Urgent → Observation → Waiting → Stable; tie-breaker arrival
      copy.sort((a, b) => {
        const sa = getStatusRank(a.status);
        const sb = getStatusRank(b.status);
        if (sa !== sb) return sa - sb;

        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    }

    return copy;
  }, [patients, sortMode]);

  const renderItem = ({ item }: { item: Patient }) => {
    const id = item.patient_id ?? item.id;

    return (
      <Pressable
        disabled={!id}
        onPress={() => id && router.push(`/patients/${id}` as any)}
      >
        <View style={styles.card}>
          {/* Header row: name + triage priority badge */}
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nameText}>{item.name}</Text>
              {item.room ? (
                <Text style={styles.roomText}>Room: {item.room}</Text>
              ) : null}
            </View>

            {item.priority ? (
              <View
                style={[
                  styles.priorityBadge,
                  getPriorityStyle(item.priority),
                ]}
              >
                <Text style={styles.priorityBadgeText}>
                  {item.priority}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Presenting issue */}
          {item.presentingIssue ? (
            <Text style={styles.issueText}>{item.presentingIssue}</Text>
          ) : null}

          {/* Status + age row */}
          <View style={styles.metaRow}>
            {item.status ? (
              <View
                style={[
                  styles.statusBadge,
                  getStatusStyle(item.status),
                ]}
              >
                <Text style={styles.statusBadgeText}>
                  {item.status.charAt(0).toUpperCase() +
                    item.status.slice(1)}
                </Text>
              </View>
            ) : (
              <View style={styles.statusBadgePlaceholder} />
            )}

            {item.age !== undefined ? (
              <Text style={styles.metaText}>Age: {item.age}</Text>
            ) : null}
          </View>

          {/* Arrival time */}
          {item.created_at ? (
            <Text style={styles.timestamp}>
              Arrived: {new Date(item.created_at).toLocaleString()}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Triage Queue</Text>
          <Text style={styles.subtitle}>
            Patients currently waiting or in treatment.
          </Text>
        </View>

        <Pressable
          style={styles.newButton}
          onPress={() => router.push("/patients/new" as any)}
        >
          <Text style={styles.newButtonText}>+ New</Text>
        </Pressable>
      </View>

      {/* Sort controls */}
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort by:</Text>

        <Pressable
          style={[
            styles.sortChip,
            sortMode === "arrival" && styles.sortChipActive,
          ]}
          onPress={() => setSortMode("arrival")}
        >
          <Text
            style={[
              styles.sortChipText,
              sortMode === "arrival" && styles.sortChipTextActive,
            ]}
          >
            Arrival
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.sortChip,
            sortMode === "priority" && styles.sortChipActive,
          ]}
          onPress={() => setSortMode("priority")}
        >
          <Text
            style={[
              styles.sortChipText,
              sortMode === "priority" && styles.sortChipTextActive,
            ]}
          >
            Triage
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.sortChip,
            sortMode === "status" && styles.sortChipActive,
          ]}
          onPress={() => setSortMode("status")}
        >
          <Text
            style={[
              styles.sortChipText,
              sortMode === "status" && styles.sortChipTextActive,
            ]}
          >
            Status
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading patients...</Text>
        </View>
      ) : (
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {sortedPatients.length === 0 && !error ? (
            <Text style={styles.emptyText}>
              No patients in the queue yet.
            </Text>
          ) : (
            <FlatList
              data={sortedPatients}
              keyExtractor={(item, index) =>
                String(item.patient_id ?? item.id ?? index)
              }
              renderItem={renderItem}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "white",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#9ca3af",
    marginBottom: 4,
  },
  newButton: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  newButtonText: {
    color: "#0f172a",
    fontWeight: "700",
    fontSize: 13,
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  sortLabel: {
    color: "#9ca3af",
    fontSize: 12,
    marginRight: 8,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    marginRight: 6,
    marginTop: 4,
    backgroundColor: "#020617",
  },
  sortChipActive: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  sortChipText: {
    fontSize: 12,
    color: "#e5e7eb",
  },
  sortChipTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },
  center: {
    marginTop: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#e5e7eb",
    fontSize: 14,
  },
  error: {
    marginTop: 8,
    color: "#f97316",
    fontSize: 13,
  },
  emptyText: {
    marginTop: 16,
    color: "#9ca3af",
    fontSize: 14,
  },
  listContent: {
    paddingVertical: 8,
  },
  card: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  nameText: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
  },
  roomText: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 2,
  },
  // Priority badge (triage category)
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#334155",
  },
  priorityBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#f9fafb",
    textTransform: "uppercase",
  },
  priorityDefault: {
    backgroundColor: "#4b5563",
  },
  priorityCat1: {
    backgroundColor: "#b91c1c", // red
  },
  priorityCat2: {
    backgroundColor: "#c2410c", // deep orange
  },
  priorityCat3: {
    backgroundColor: "#d97706", // amber
  },
  priorityCat4: {
    backgroundColor: "#16a34a", // green
  },
  priorityCat5: {
    backgroundColor: "#0284c7", // blue
  },
  issueText: {
    fontSize: 14,
    color: "#e5e7eb",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaText: {
    fontSize: 12,
    color: "#9ca3af",
  },
  // Status badge (current clinical status)
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#4b5563",
    alignSelf: "flex-start",
  },
  statusBadgePlaceholder: {
    width: 80,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#f9fafb",
    textTransform: "capitalize",
  },
  statusDefault: {
    backgroundColor: "#4b5563",
  },
  statusUrgent: {
    backgroundColor: "#b91c1c",
  },
  statusObservation: {
    backgroundColor: "#d97706",
  },
  statusStable: {
    backgroundColor: "#16a34a",
  },
  statusWaiting: {
    backgroundColor: "#1d4ed8",
  },
  timestamp: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 6,
  },
});

