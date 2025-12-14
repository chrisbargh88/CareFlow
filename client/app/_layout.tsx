import React from "react";
import { Stack } from "expo-router";
import { Image, View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: "#0f172a",
        },
        headerTintColor: "#e5e7eb",
        headerTitleStyle: {
          fontWeight: "600",
        },
        headerTitleAlign: "center",
        headerBackTitleVisible: false,
        headerLeft: (props) =>
          navigation.canGoBack() ? (
            <TouchableOpacity
              onPress={navigation.goBack}
              style={{ paddingHorizontal: 12, paddingVertical: 4 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name="chevron-back"
                size={24}
                color={props.tintColor ?? "#e5e7eb"}
              />
            </TouchableOpacity>
          ) : null,
      })}
    >
      {/* Home screen with custom logo header */}
      <Stack.Screen
        name="index"
        options={{
          title: "",
          headerTitle: () => (
            <View style={{ paddingTop: 6 }}>
              <Image
                source={require("../assets/logo/careflow.png")}
                style={{
                  width: 160,
                  height: 160,
                  resizeMode: "contain",
                }}
              />
            </View>
          ),
        }}
      />

      {/* Other screens */}
      <Stack.Screen name="login" options={{ title: "Login" }} />
      <Stack.Screen name="patients/index" options={{ title: "Triage Queue" }} />
      <Stack.Screen name="patients/[id]" options={{ title: "Patient Detail" }} />
      <Stack.Screen name="patients/new" options={{ title: "New Patient" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="about" options={{ title: "About" }} />
    </Stack>
  );
}

