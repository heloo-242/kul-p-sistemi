import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../constants/design";

export default function AuthInput({ label, secure, value, onChangeText, error, ...props }) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.focused, error && styles.errorField]}>
        <TextInput
          {...props}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={colors.inputPlaceholder}
          style={styles.input}
        />
        {secure && (
          <Pressable accessibilityLabel={visible ? "Şifreyi gizle" : "Şifreyi göster"} hitSlop={10} onPress={() => setVisible((current) => !current)} style={styles.visibilityButton}>
            <Text style={styles.visibilityText}>{visible ? "Gizle" : "Göster"}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { color: "#E6EAF5", fontSize: 13, fontWeight: "700", letterSpacing: 0.1 },
  field: { alignItems: "center", backgroundColor: "rgba(255,255,255,0.98)", borderColor: "rgba(255,255,255,0.35)", borderRadius: 16, borderWidth: 1.5, flexDirection: "row", minHeight: 56, shadowColor: "#000000", shadowOpacity: 0.16, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  focused: { borderColor: colors.violet, shadowColor: colors.violet, shadowOpacity: 0.32, shadowRadius: 12 },
  errorField: { borderColor: "#FB7185" },
  input: { color: colors.inputText, flex: 1, fontSize: 15, minHeight: 54, paddingHorizontal: 16 },
  visibilityButton: { paddingHorizontal: 16, paddingVertical: 12 },
  visibilityText: { color: colors.indigo, fontSize: 13, fontWeight: "800" },
});
