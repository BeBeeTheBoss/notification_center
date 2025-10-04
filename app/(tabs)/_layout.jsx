import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          headerShown: false,
          title: "Notifications",
          tabBarIcon: ({ color, size, focused }) => {
            return focused ? (
              <Ionicons name="notifications-sharp" size={size} color={color} />
            ) : (
              <Ionicons name="notifications-outline" size={size} color={color} />
            )
          }
        }} 
      />
      <Tabs.Screen name="profile"
        options={{
          headerShown: false,
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => {
            return focused ? (
              <FontAwesome name="user" size={size} color={color} />
            ) : (
              <FontAwesome name="user-o" size={size} color={color} />
            )
          }
        }} />
    </Tabs>
  );
}
