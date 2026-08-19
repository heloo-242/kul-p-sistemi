import { StyleSheet, View } from "react-native";

export default function AuthCard({ children, style }) {
  return (
    <View style={[styles.shadow, style]}>
      <View style={styles.card}>
        <View style={styles.highlight} />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: 24, shadowColor: "#000000", shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 14 }, elevation: 12 },
  card: { backgroundColor: "rgba(21, 25, 54, 0.72)", borderColor: "rgba(255,255,255,0.15)", borderRadius: 24, borderWidth: 1, overflow: "hidden", padding: 24 },
  highlight: { backgroundColor: "rgba(255,255,255,0.12)", height: 1, left: 24, position: "absolute", right: 24, top: 0 },
});
