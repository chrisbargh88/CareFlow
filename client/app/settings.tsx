import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type TextSizeOption = "small" | "medium" | "large";

const TEXT_SIZE_KEY = "careflow:textSizePreference";

export default function SettingsScreen() {
  const [textSize, setTextSize] = useState<TextSizeOption>("medium");
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const loadPreference = async () => {
      try {
        const stored = await AsyncStorage.getItem(TEXT_SIZE_KEY);
        if (stored === "small" || stored === "medium" || stored === "large") {
          setTextSize(stored);
        } else {
          setTextSize("medium");
        }
      } catch (err) {
        console.warn("Error loading text size preference", err);
      } finally {
        setLoading(false);
      }
    };

    loadPreference();
  }, []);

  const handleChangeSize = async (option: TextSizeOption) => {
    setMessage("");
    setTextSize(option);
    setSaving(true);

    try {
      await AsyncStorage.setItem(TEXT_SIZE_KEY, option);
      setMessage("Preference saved.");
    } catch (err) {
      console.warn("Error saving text size preference", err);
      setMessage("Unable to save preference.");
    } finally {
      setSaving(false);
    }
  };

  const getPreviewFontSize = () => {
    switch (textSize) {
      case "small":
        return 13;
      case "large":
        return 18;
      case "medium":
      default:
        return 15;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerOuter}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading settings…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.outer}>
      <View style={styles.container}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          Adjust CareFlow preferences. These are stored locally on your device.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Text size</Text>
          <Text style={styles.sectionDescription}>
            Choose how large text should appear in the app.
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              style={[
                styles.optionButton,
                textSize === "small" && styles.optionButtonActive,
              ]}
              onPress={() => handleChangeSize("small")}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  textSize === "small" && styles.optionButtonTextActive,
                ]}
              >
                Small
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.optionButton,
                textSize === "medium" && styles.optionButtonActive,
              ]}
              onPress={() => handleChangeSize("medium")}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  textSize === "medium" && styles.optionButtonTextActive,
                ]}
              >
                Default
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.optionButton,
                textSize === "large" && styles.optionButtonActive,
              ]}
              onPress={() => handleChangeSize("large")}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  textSize === "large" && styles.optionButtonTextActive,
                ]}
              >
                Large
              </Text>
            </Pressable>
          </View>

          {saving && (
            <Text style={styles.savingText}>Saving preference…</Text>
          )}
          {message ? <Text style={styles.messageText}>{message}</Text> : null}

          <View className="previewBox" style={styles.previewBox}>
            <Text style={styles.previewLabel}>Preview</Text>
            <Text
              style={[
                styles.previewText,
                { fontSize: getPreviewFontSize() },
              ]}
            >
              This is how CareFlow text will look with your current setting.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: "#0f172a",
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
  card: {
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: "#9ca3af",
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  optionButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#334155",
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginRight: 8,
    alignItems: "center",
  },
  optionButtonActive: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  optionButtonText: {
    color: "#e5e7eb",
    fontSize: 13,
    fontWeight: "500",
  },
  optionButtonTextActive: {
    color: "#0f172a",
    fontWeight: "700",
  },
  savingText: {
    fontSize: 12,
    color: "#e5e7eb",
    marginBottom: 4,
  },
  messageText: {
    fontSize: 12,
    color: "#4ade80",
    marginBottom: 8,
  },
  previewBox: {
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#1e293b",
    padding: 12,
    backgroundColor: "#020617",
  },
  previewLabel: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 4,
  },
  previewText: {
    color: "#e5e7eb",
  },
});
