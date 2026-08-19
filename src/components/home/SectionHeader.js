import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/design";

export default function SectionHeader({ title, action, onActionPress }) {
  return <View style={styles.row}><Text style={styles.title}>{title}</Text>{action ? <Pressable accessibilityRole="button" onPress={onActionPress}><Text style={styles.action}>{action}</Text></Pressable> : null}</View>;
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 14 },
  title: { color: colors.text, fontSize: 20, fontWeight: "800", letterSpacing: -0.35 },
  action: { color: "#B9A9FF", fontSize: 13, fontWeight: "800" },
});
