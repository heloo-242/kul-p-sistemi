import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/design";

export default function ClubifyLogo({ compact = false }) {
  const size = compact ? 52 : 74;
  return (
    <View style={[styles.wrapper, compact && styles.compactWrapper]}>
      <View style={[styles.glow, { width: size + 26, height: size + 26, borderRadius: (size + 26) / 2 }]} />
      <View style={[styles.mark, { width: size, height: size, borderRadius: size * 0.31 }]}> 
        <View style={[styles.innerMark, { borderRadius: size * 0.22 }]}> 
          <Text style={[styles.letter, { fontSize: size * 0.5 }]}>C</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center" },
  compactWrapper: { alignSelf: "center" },
  glow: { backgroundColor: "rgba(109, 40, 217, 0.34)", position: "absolute", shadowColor: colors.violet, shadowOpacity: 0.8, shadowRadius: 24 },
  mark: { alignItems: "center", backgroundColor: colors.blue, elevation: 8, justifyContent: "center", shadowColor: colors.purple, shadowOpacity: 0.75, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  innerMark: { alignItems: "center", backgroundColor: "rgba(9,11,26,0.22)", borderColor: "rgba(255,255,255,0.32)", borderWidth: 1, height: "72%", justifyContent: "center", width: "72%" },
  letter: { color: colors.white, fontWeight: "800", letterSpacing: -2, marginLeft: -2 },
  wordmark: { color: colors.white, fontSize: 28, fontWeight: "800", letterSpacing: -1.1, marginTop: 18 },
});
