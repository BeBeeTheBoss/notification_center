import { Stack } from "expo-router";
import { AuthProvider } from "../lib/authContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="signin" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: true, headerBackTitle: "Home",title: "Settings" }} />
      </Stack>
    </AuthProvider>
  );
}
