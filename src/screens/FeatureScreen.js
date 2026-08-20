import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AuthBackground from "../components/auth/AuthBackground";
import AuthCard from "../components/auth/AuthCard";
import GradientButton from "../components/auth/GradientButton";
import { colors } from "../constants/design";
import { apiRequest } from "../services/api";

import {
  useFocusEffect,
} from "@react-navigation/native";
export default function FeatureScreen({ navigation, route }) {
  const { title, icon, description } = route?.params || {};
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const screenKey = route?.name || "Home";

  const loadData = useCallback(
  async (isActive = () => true) => {
    try {
      setLoading(true);
      setError("");

      if (screenKey === "Clubs") {
        const data =
          await apiRequest("/clubs");

        if (isActive()) {
          setContent(
            data.clubs || []
          );
        }
      }

      else if (
        screenKey === "Announcements"
      ) {
        const data =
          await apiRequest(
            "/clubs/announcements/active"
          );

        if (isActive()) {
          setContent(
            data.announcements || []
          );
        }
      }

      else if (
        screenKey === "Events"
      ) {
        const data =
          await apiRequest(
            "/clubs/upcoming"
          );

        if (isActive()) {
          setContent(
            data.events || []
          );
        }
      }

      else if (
        screenKey === "Profile"
      ) {
        const data =
          await apiRequest(
            "/auth/me"
          );

        if (isActive()) {
          setContent(
            [
              data.access?.profile ||
                data.user,
            ].filter(Boolean)
          );
        }
      }
    }

    catch (cause) {
      if (isActive()) {
        setError(
          cause.message ||
            "Veriler yüklenemedi."
        );
      }
    }

    finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  },
  [screenKey]
);

useFocusEffect(
  useCallback(() => {
    let active = true;

    loadData(
      () => active
    );

    return () => {
      active = false;
    };
  }, [loadData])
);
{/*etkinlikler bölümü*/}
  return (
    <AuthBackground>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <Text style={styles.icon}>{icon || "✦"}</Text>

            <AuthCard>
              <Text style={styles.title}>{title || "Clubify"}</Text>
              <Text style={styles.text}>{description || "Bu alan yakında içeriklerle doldurulacaktır."}</Text>

              {loading ? (
                <View style={styles.loader}>
                  <ActivityIndicator color={colors.violet} />
                  <Text style={styles.loaderText}>Yükleniyor…</Text>
                </View>
              ) : null}

              {error ? <Text style={styles.error}>{error}</Text> : null}

              {!loading && !error && content.length > 0 ? (
                <View style={styles.list}>
                  {content.map((item, index) => (
                    <View key={item.id || `${screenKey}-${index}`} style={styles.item}>
                      <Text style={styles.itemTitle}>
                        {item.name || item.title || `${item.first_name || ""} ${item.last_name || ""}`.trim() || "İçerik"}
                      </Text>
                      {item.description ? <Text style={styles.itemSubtitle}>{item.description}</Text> : null}
                      {item.club_name ? <Text style={styles.itemSubtitle}>{item.club_name}</Text> : null}
                      {item.starts_at ? <Text style={styles.itemSubtitle}>{new Date(item.starts_at).toLocaleString("tr-TR")}</Text> : null}
                      {item.body ? <Text style={styles.itemSubtitle}>{item.body}</Text> : null}
                      {item.school ? <Text style={styles.itemSubtitle}>{item.school}</Text> : null}
                    </View>
                  ))}
                </View>
              ) : null}

              {!loading && !error && content.length === 0 ? (
                <Text style={styles.empty}>Henüz içerik bulunmuyor.</Text>
              ) : null}

              <GradientButton title="Ana Sayfaya Dön" onPress={() => navigation.navigate("Home")} style={styles.button} />
            </AuthCard>
          </View>
        </ScrollView>
      </SafeAreaView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { flexGrow: 1 },
  content: { alignSelf: "center", flex: 1, justifyContent: "center", maxWidth: 480, paddingHorizontal: 20, paddingVertical: 24, width: "100%" },
  icon: { fontSize: 55, marginBottom: 20, textAlign: "center" },
  title: { color: colors.text, fontSize: 28, fontWeight: "800" },
  text: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 10 },
  button: { marginTop: 28 },
  loader: { alignItems: "center", marginTop: 16 },
  loaderText: { color: colors.muted, marginTop: 8 },
  error: { color: colors.danger, fontSize: 13, fontWeight: "600", marginTop: 12 },
  empty: { color: colors.muted, fontSize: 13, marginTop: 16 },
  list: { gap: 10, marginTop: 16 },
  item: { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)", borderRadius: 14, borderWidth: 1, padding: 12 },
  itemTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  itemSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
});
