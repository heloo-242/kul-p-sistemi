import { Pressable, StyleSheet, Text } from "react-native";

export default function SecondaryButton({ title, onPress, icon }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}><Text style={styles.icon}>{icon}</Text><Text style={styles.text}>{title}</Text></Pressable>;
}

const styles = StyleSheet.create({
  button: { alignItems: "center", borderColor: "rgba(196,181,253,0.45)", borderRadius: 16, borderWidth: 1, flexDirection: "row", height: 54, justifyContent: "center" },
  pressed: { backgroundColor: "rgba(124,58,237,0.13)", transform: [{ scale: 0.98 }] },
  icon: { fontSize: 17, marginRight: 9 }, text: { color: "#D8D1FF", fontSize: 14, fontWeight: "800" },
});
