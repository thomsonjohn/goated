import { Text, View, StyleSheet } from "react-native";
import { APP_NAME } from "@goated/shared";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Hello {APP_NAME}. It&apos;s working!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
