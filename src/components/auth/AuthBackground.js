import { StyleSheet, View } from "react-native";
import { colors } from "../../constants/design";

export default function AuthBackground({ children }) {
  return (
    <View style={styles.container}>
      <View pointerEvents="none" style={[styles.backdrop, StyleSheet.absoluteFill]} />
      <View pointerEvents="none" style={[styles.orb, styles.topOrb]} />
      <View pointerEvents="none" style={[styles.orb, styles.bottomOrb]} />
      <View pointerEvents="none" style={[styles.orb, styles.sideOrb]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, overflow: "hidden" },
  backdrop: { backgroundColor: "#11143A" },
  orb: { position: "absolute", transform: [{ rotate: "-20deg" }] },
  topOrb: { backgroundColor: "rgba(37,99,235,0.18)", borderRadius: 180, height: 360, right: -150, top: -145, width: 360 },
  bottomOrb: { backgroundColor: "rgba(124,58,237,0.18)", borderRadius: 200, bottom: -170, height: 400, left: -190, width: 400 },
  sideOrb: { backgroundColor: "rgba(79,70,229,0.11)", borderRadius: 110, height: 220, right: -140, top: "46%", width: 220 },
});
