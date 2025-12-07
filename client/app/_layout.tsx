import React from "react";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#0f172a" },
        headerTintColor: "#e5e7eb",
        headerTitleStyle: { fontWeight: "600" },
      }}
    >
      {/* Landing / Home */}
      <Stack.Screen
        name="index"
        options={{ title: "CareFlow" }}
      />

      {/* Authentication */}
      <Stack.Screen
        name="login"
        options={{ title: "Login" }}
      />

      {/* Patients Module */}
      <Stack.Screen
        name="patients"
        options={{ title: "Triage Queue" }}
      />
      <Stack.Screen
        name="patients/[id]"
        options={{ title: "Patient Detail" }}
      />
      <Stack.Screen
        name="patients/new"
        options={{ title: "New Patient" }}
      />

      {/* Settings */}
      <Stack.Screen
        name="settings"
        options={{ title: "Settings" }}
      />

      {/* About */}
      <Stack.Screen
        name="about"
        options={{ title: "About" }}
      />
    </Stack>
  );
}
