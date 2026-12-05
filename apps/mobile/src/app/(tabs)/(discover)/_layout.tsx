import { Stack } from "expo-router";

export default function DiscoverLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Discover",
          headerShown: process.env.EXPO_OS !== "web",
          headerTransparent: false,
        }}
      />
    </Stack>
  );
}
