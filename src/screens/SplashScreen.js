import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import AuthBackground from "../components/auth/AuthBackground";
import ClubifyLogo from "../components/auth/ClubifyLogo";
import { colors } from "../constants/design";
import { fetchCurrentUser } from "../services/authService";
import { getAuthToken } from "../services/tokenStore";

export default function SplashScreen({ navigation }) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: 1400, useNativeDriver: true });

    const restoreSession = async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          animation.start(({ finished }) => finished && navigation.replace("Login"));
          return;
        }

        const data = await fetchCurrentUser();
        const access = data?.access || data;
        if (access?.role === "club_president") {
          navigation.replace("PresidentDashboard", { access });
        } else if (access?.role === "admin") {
          navigation.replace("AdminDashboard", { access });
        } else {
          navigation.replace("Home");
        }
      } catch {
        animation.start(({ finished }) => finished && navigation.replace("Login"));
      }
    };

    restoreSession();
    return () => animation.stop();
  }, [navigation, progress]);

  const scale = progress.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.82, 1.06, 1] });
  const opacity = progress.interpolate({ inputRange: [0, 0.2, 0.82, 1], outputRange: [0, 1, 1, 0] });
  return (
    <AuthBackground>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Animated.View style={{ opacity, transform: [{ scale }] }}>
          <ClubifyLogo />
          <Text style={styles.tagline}>KULÜBÜNÜN YENİ NESİL EVİ</Text>
        </Animated.View>
      </View>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center", flex: 1, justifyContent: "center" },
  tagline: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 2.1, marginTop: 18, textAlign: "center" },
});
