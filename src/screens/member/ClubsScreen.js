import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import AuthBackground from "../../components/auth/AuthBackground";
import AuthCard from "../../components/auth/AuthCard";
import GradientButton from "../../components/auth/GradientButton";
import { colors } from "../../constants/design";
import { apiRequest } from "../../services/api";

function membershipLabel(status, isLoading) {
  if (isLoading) return "Gönderiliyor...";
  if (status === "pending") return "İstek Beklemede";
  if (status === "approved") return "Üyesisin";
  return "Kulübe Katıl";
}

export default function ClubsScreen({ navigation }) {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestingClubId, setRequestingClubId] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/clubs")
      .then((data) => { if (active) setClubs(data.clubs || []); })
      .catch((cause) => { if (active) setError(cause.message || "Kulüpler yüklenemedi."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const requestMembership = async (clubId) => {
    setRequestingClubId(clubId);
    setError("");
    try {
      const data = await apiRequest(`/clubs/${clubId}/membership-requests`, { method: "POST" });
      setClubs((current) => current.map((club) => club.id === clubId ? { ...club, membership_status: data.membership.status } : club));
    } catch (cause) {
      setError(cause.message || "Üyelik isteği gönderilemedi.");
    } finally {
      setRequestingClubId(null);
    }
  };

  return <AuthBackground><StatusBar style="light" /><SafeAreaView style={styles.safeArea}><ScrollView contentContainerStyle={styles.scroll}><View style={styles.content}><Pressable onPress={() => navigation.goBack()}><Text style={styles.back}>← Ana Sayfa</Text></Pressable><Text style={styles.title}>Tüm Kulüpler</Text><Text style={styles.subtitle}>Kulüpleri keşfet ve üyelik isteği gönder.</Text>{loading ? <View style={styles.loader}><ActivityIndicator color={colors.violet} /></View> : null}{error ? <Text style={styles.error}>{error}</Text> : null}<View style={styles.list}>{clubs.map((club) => { const disabled = ["pending", "approved"].includes(club.membership_status) || requestingClubId === club.id; return <AuthCard key={club.id} style={styles.card}><View style={styles.cardHeader}>{club.logo_url ? <Image source={{ uri: club.logo_url }} style={styles.logo} /> : <View style={styles.logoFallback}><Text style={styles.logoText}>⌘</Text></View>}<View style={styles.cardCopy}><Text style={styles.clubName}>{club.name}</Text><Text style={styles.meta}>{club.member_count || 0} üye {club.president_name ? `• Başkan: ${club.president_name}` : ""}</Text></View></View><Text numberOfLines={3} style={styles.description}>{club.description || "Bu kulüp için henüz açıklama eklenmedi."}</Text><View style={styles.actions}><Pressable onPress={() => navigation.navigate("ClubDetails", { clubId: club.id })} style={styles.aboutButton}><Text style={styles.aboutText}>Kulüp Hakkında</Text></Pressable><GradientButton disabled={disabled} onPress={() => requestMembership(club.id)} style={styles.joinButton} title={membershipLabel(club.membership_status, requestingClubId === club.id)} /></View></AuthCard>; })}</View></View></ScrollView></SafeAreaView></AuthBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, scroll: { flexGrow: 1, paddingBottom: 32 }, content: { alignSelf: "center", maxWidth: 620, paddingHorizontal: 20, paddingTop: 22, width: "100%" }, back: { color: "#C4B5FD", fontSize: 13, fontWeight: "800" }, title: { color: colors.text, fontSize: 30, fontWeight: "800", marginTop: 18 }, subtitle: { color: colors.muted, fontSize: 14, marginTop: 6 }, loader: { marginTop: 32 }, error: { color: colors.danger, fontSize: 13, marginTop: 18 }, list: { gap: 14, marginTop: 24 }, card: { padding: 16 }, cardHeader: { alignItems: "center", flexDirection: "row" }, logo: { borderRadius: 14, height: 56, width: 56 }, logoFallback: { alignItems: "center", backgroundColor: "rgba(79,70,229,0.55)", borderRadius: 14, height: 56, justifyContent: "center", width: 56 }, logoText: { color: colors.white, fontSize: 25, fontWeight: "800" }, cardCopy: { flex: 1, marginLeft: 12 }, clubName: { color: colors.text, fontSize: 17, fontWeight: "800" }, meta: { color: colors.muted, fontSize: 11, marginTop: 5 }, description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 14 }, actions: { alignItems: "center", flexDirection: "row", gap: 10, marginTop: 16 }, aboutButton: { borderColor: "rgba(196,181,253,0.65)", borderRadius: 13, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 12 }, aboutText: { color: "#C4B5FD", fontSize: 12, fontWeight: "800" }, joinButton: { flex: 1, transform: [{ scale: 0.86 }] },
});
