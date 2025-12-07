import React from "react";
import { Stack } from "expo-router";
import { Image, View } from "react-native";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#0f172a",
        },
        headerTintColor: "#e5e7eb",
        headerTitleStyle: {
          fontWeight: "600",
        },
        headerTitleAlign: "center",
      }}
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
                  width: 160,   // Increase width
                  height: 160,   // Increase height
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
