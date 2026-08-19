import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AuthBackground from "../../components/auth/AuthBackground";
import AuthCard from "../../components/auth/AuthCard";
import GradientButton from "../../components/auth/GradientButton";
import { colors } from "../../constants/design";
import { apiRequest } from "../../services/api";
{/*kulübe istek gönderme ve aktif
  üyelik bölümlerinin bulunduğu bölüm */}
function membershipLabel(status) {
  if (status === "pending") return "İstek Beklemede";
  if (status === "approved") return "Üyesisin";
  return "Kulübe Katıl";
}
{/* kulüpler bölümü genel yönetim bölümü*/}
export default function ClubDetailsScreen({ navigation, route }) {
  const clubId = route.params?.clubId;
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/clubs/${clubId}`)
      .then((data) => { if (active) setClub(data.club); })
      .catch((cause) => { if (active) setError(cause.message || "Kulüp bilgileri yüklenemedi."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [clubId]);

  const requestMembership = async () => {
    if (!club) return;
    setRequesting(true);
    setError("");
    try {
      const data = await apiRequest(`/clubs/${club.id}/membership-requests`, { method: "POST" });
      setClub((current) => ({ ...current, membership_status: data.membership.status }));
    } catch (cause) {
      setError(cause.message || "Üyelik isteği gönderilemedi.");
    } finally {
      setRequesting(false);
    }
  };
{/* kulüpler bölümünün genel bölümüdür*/}
  const disabled = requesting || ["pending", "approved"].includes(club?.membership_status);
  return <AuthBackground><StatusBar style="light" /><SafeAreaView style={styles.safeArea}><ScrollView contentContainerStyle={styles.scroll}><View style={styles.content}><Pressable onPress={() => navigation.goBack()}><Text style={styles.back}>← Kulüpler</Text></Pressable>{loading ? <View style={styles.loader}><ActivityIndicator color={colors.violet} /></View> : null}{error ? <Text style={styles.error}>{error}</Text> : null}{club ? <AuthCard style={styles.card}>{club.cover_url || club.logo_url ? <Image source={{ uri: club.cover_url || club.logo_url }} style={styles.cover} /> : <View style={styles.coverFallback}><Text style={styles.coverMark}>⌘</Text></View>}<Text style={styles.title}>{club.name}</Text><Text style={styles.meta}>{club.member_count || 0} onaylı üye {club.president_name ? `• Başkan: ${club.president_name}` : ""}</Text><Text style={styles.sectionTitle}>Kulüp Hakkında</Text><Text style={styles.description}>{club.description || "Bu kulüp için henüz detaylı açıklama eklenmedi."}</Text>{club.meeting_schedule ? <><Text style={styles.sectionTitle}>Faaliyet ve Buluşmalar</Text><Text style={styles.description}>{club.meeting_schedule}</Text></> : null}{club.location ? <Text style={styles.location}>📍 {club.location}</Text> : null}<GradientButton disabled={disabled} onPress={requestMembership} style={styles.joinButton} title={requesting ? "Gönderiliyor..." : membershipLabel(club.membership_status)} /></AuthCard> : null}</View></ScrollView></SafeAreaView></AuthBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, scroll: { flexGrow: 1, paddingBottom: 32 }, content: { alignSelf: "center", maxWidth: 560, paddingHorizontal: 20, paddingTop: 22, width: "100%" }, back: { color: "#C4B5FD", fontSize: 13, fontWeight: "800" }, loader: { marginTop: 32 }, error: { color: colors.danger, fontSize: 13, marginTop: 18 }, card: { marginTop: 20, overflow: "hidden", padding: 18 }, cover: { borderRadius: 16, height: 180, width: "100%" }, coverFallback: { alignItems: "center", backgroundColor: "rgba(79,70,229,0.65)", borderRadius: 16, height: 180, justifyContent: "center" }, coverMark: { color: colors.white, fontSize: 64, fontWeight: "800" }, title: { color: colors.text, fontSize: 28, fontWeight: "800", marginTop: 20 }, meta: { color: "#C4B5FD", fontSize: 12, fontWeight: "700", marginTop: 7 }, sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800", marginTop: 22 }, description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 }, location: { color: colors.muted, fontSize: 13, marginTop: 16 }, joinButton: { marginTop: 28 },
});
