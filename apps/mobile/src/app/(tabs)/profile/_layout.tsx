import { Stack } from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Profile",
          headerShown: process.env.EXPO_OS !== "web",
        }}
      />
    </Stack>
  );
}
