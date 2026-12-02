import { coverUrl } from "@goated/shared";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  imageId: string | null;
  width: number;
};

export function GameCover({ imageId, width }: Props) {
  if (!imageId) {
    return (
      <View style={[styles.cover, styles.placeholder, { width }]}>
        <Text style={styles.placeholderText}>No cover</Text>
      </View>
    );
  }

  return (
    <Image
      source={coverUrl(imageId)}
      style={[styles.cover, { width }]}
      contentFit="cover"
      transition={150}
    />
  );
}

const styles = StyleSheet.create({
  cover: { aspectRatio: 3 / 4, borderRadius: 6, backgroundColor: "#e5e5e5" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  placeholderText: { fontSize: 10, color: "#737373", textAlign: "center" },
});
