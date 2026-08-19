import { Pressable, StyleSheet } from "react-native";

export default function PressableCard({ children, onPress, style }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}>{children}</Pressable>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 20 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.975 }] },
});
