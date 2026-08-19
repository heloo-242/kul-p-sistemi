import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/design";

export default function GradientButton({ title, onPress, style, disabled = false }) {
  return (
    <View style={[styles.glow, style]}>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.pressable, disabled && styles.disabled, pressed && styles.pressed]}>
        <View style={styles.button}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.arrow}>→</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { borderRadius: 17, shadowColor: "#6D28D9", shadowOpacity: 0.62, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  pressable: { borderRadius: 17 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.975 }] },
  disabled: { opacity: 0.65 },
  button: { alignItems: "center", backgroundColor: colors.blue, borderRadius: 17, flexDirection: "row", height: 58, justifyContent: "center" },
  title: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  arrow: { color: "#FFFFFF", fontSize: 21, fontWeight: "500", marginLeft: 10, marginTop: -2 },
});
