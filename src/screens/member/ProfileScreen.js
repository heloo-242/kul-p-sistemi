import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { Alert, Image, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AuthBackground from "../../components/auth/AuthBackground";
import AuthCard from "../../components/auth/AuthCard";
import AuthInput from "../../components/auth/AuthInput";
import GradientButton from "../../components/auth/GradientButton";
import { colors } from "../../constants/design";
import { apiRequest, getApiBaseUrl } from "../../services/api";
import { logoutUser } from "../../services/authService";
{/*profil bilgileri */}
 const fields = [
  { key: "firstName", label: "Ad" },
  { key: "lastName", label: "Soyad" },
  { key: "email", label: "E-posta", keyboardType: "email-address" },
  { key: "phone", label: "Telefon", keyboardType: "phone-pad" },
  { key: "school", label: "Okul / Öğrenci Bilgisi" },
  { key: "department", label: "Bölüm" },
];

function avatarSource(value) {
  if (!value) return null;
  return { uri: value.startsWith("http") ? value : `${getApiBaseUrl().replace(/\/api$/, "")}${value}` };
}

function confirmAction(title, message, confirmLabel, onConfirm) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: "Vazgeç", style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm },
  ]);
}

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [me, membershipData] = await Promise.all([apiRequest("/auth/me"), apiRequest("/auth/me/memberships")]);
      const current = me.access?.profile || me.profile || me.user;
      setProfile(current ? { ...current, avatarUrl: current.avatarUrl || current.avatar_url } : null);
      setMemberships(membershipData.memberships || []);
      setError("");
    } catch (cause) { setError(cause.message || "Profil bilgileri yüklenemedi."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) load(); });
    return () => { active = false; };
  }, [load]);

  const startEdit = (field) => {
    setEditing(field.key);
    setDraft(profile?.[field.key] || "");
    setError("");
  };

  const saveField = async () => {
    if (!draft.trim()) return setError("Bu alan boş bırakılamaz.");
    try {
      setSaving(true);
      const data = await apiRequest("/auth/me", { method: "PATCH", body: JSON.stringify({ [editing]: draft.trim() }) });
      const next = data.profile;
     setProfile((current) => ({
  ...current,
  firstName: next.first_name,
  lastName: next.last_name,
  school: next.school,
  department: next.department,
  email: next.email,
  phone: next.phone,
  avatarUrl: next.avatar_url,
}));
      setEditing(null);
      setError("");
    } catch (cause) { setError(cause.message || "Bilgi güncellenemedi."); }
    finally { setSaving(false); }
  };

  const pickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], base64: true, quality: 0.55 });
      if (result.canceled || !result.assets?.[0]?.base64) return;
      setSaving(true);
      const asset = result.assets[0];
      const data = await apiRequest("/auth/me/avatar", { method: "POST", body: JSON.stringify({ dataUrl: `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}` }) });
      setProfile((current) => ({ ...current, avatarUrl: data.avatarUrl }));
    } catch (cause) { setError(cause.message || "Profil fotoğrafı yüklenemedi."); }
    finally { setSaving(false); }
  };

  const leaveClub = (membership) => confirmAction("Kulüpten ayrıl", `${membership.name} kulübünden ayrılmak istediğinize emin misiniz?`, "Kulüpten Ayrıl", async () => {
      try { await apiRequest(`/auth/me/memberships/${membership.id}`, { method: "DELETE" }); setMemberships((current) => current.filter((item) => item.id !== membership.id)); }
      catch (cause) { setError(cause.message || "Kulüpten ayrılamadınız."); }
    });

  const logout = async () => { await logoutUser(); navigation.reset({ index: 0, routes: [{ name: "Login" }] }); };
  const closeAccount = () => {
  confirmAction(
    "Hesabı Kapat",
    "Bu işlem geri alınamaz. Hesabınızı kalıcı olarak kapatmak istiyor musunuz?",
    "Devam Et",
    () => {
      confirmAction(
        "Son Onay",
        "Hesabınızı kalıcı olarak kapatmak istediğinize gerçekten emin misiniz?",
        "Hesabımı Kalıcı Olarak Kapat",
        async () => {
          try {
            setSaving(true);
            setError("");

            await apiRequest("/auth/me", {
              method: "DELETE",
            });

            await logoutUser();

            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          } catch (cause) {
            setError(
              cause?.message ||
                "Hesap kapatılamadı."
            );
          } finally {
            setSaving(false);
          }
        }
      );
    }
  );
};
 

  const active = memberships.filter((item) => item.status === "approved");
  const pending = memberships.filter((item) => item.status === "pending");
  return <AuthBackground><StatusBar style="light" /><SafeAreaView style={styles.safeArea}><ScrollView contentContainerStyle={styles.scroll}><View style={styles.content}>
    <Pressable onPress={() => navigation.goBack()}><Text style={styles.back}>← Ana Sayfa</Text></Pressable>
    <Text style={styles.title}>Profilim</Text><Text style={styles.subtitle}>Bilgilerin ve kulüp üyeliklerin.</Text>
    {error ? <Text style={styles.error}>{error}</Text> : null}
    {loading ? <Text style={styles.subtitle}>Yükleniyor…</Text> : null}
    {profile ? <><View style={styles.avatarSection}><Pressable accessibilityLabel="Profil fotoğrafını ekle veya güncelle" disabled={saving} onPress={pickAvatar} style={styles.avatar}><>{avatarSource(profile.avatarUrl) ? <Image source={avatarSource(profile.avatarUrl)} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{`${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "C"}</Text>}<View style={styles.avatarOverlay}><Text style={styles.avatarOverlayText}>{saving ? "Yükleniyor…" : profile.avatarUrl ? "Fotoğrafı Güncelle" : "Fotoğraf Ekle"}</Text></View></></Pressable></View>
      <Text style={styles.heading}>GENEL BİLGİLER</Text><View style={styles.list}>{fields.map((field) => <AuthCard key={field.key} style={styles.infoCard}>{editing === field.key ? <><AuthInput keyboardType={field.keyboardType} label={`Yeni ${field.label}`} onChangeText={setDraft} value={draft} /><View style={styles.editActions}><Pressable onPress={() => setEditing(null)} style={styles.cancel}><Text style={styles.cancelText}>İptal</Text></Pressable><GradientButton disabled={saving} onPress={saveField} style={styles.save} title={saving ? "Kaydediliyor…" : "Kaydet"} /></View></> : <><Text style={styles.label}>{field.label}</Text><Text style={styles.value}>{profile[field.key] || "—"}</Text><Pressable onPress={() => startEdit(field)}><Text style={styles.update}>Güncelle</Text></Pressable></>}</AuthCard>)}</View>
      <Text style={styles.heading}>KULÜPLERİM</Text>{active.length === 0 ? <AuthCard><Text style={styles.empty}>Aktif kulüp üyeliğiniz bulunmuyor.</Text></AuthCard> : active.map((membership) => <AuthCard key={membership.id} style={styles.clubCard}><Text style={styles.clubName}>{membership.name}</Text><Text style={styles.status}>Üyelik Durumu: Aktif Üye</Text><Pressable onPress={() => leaveClub(membership)}><Text style={styles.leave}>Kulüpten Ayrıl</Text></Pressable></AuthCard>)}
      {pending.length ? <><Text style={styles.pendingHeading}>BEKLEYEN İSTEKLER</Text>{pending.map((membership) => <AuthCard key={membership.id} style={styles.clubCard}><Text style={styles.clubName}>{membership.name}</Text><Text style={styles.status}>Üyelik isteği bekliyor</Text></AuthCard>)}</> : null}
      <Text style={styles.heading}>HESAP İŞLEMLERİ</Text><GradientButton title="Sistemden Çıkış Yap" onPress={logout} /><Pressable
  onPress={closeAccount}
  disabled={saving}
  style={[
    styles.deleteButton,
    saving && { opacity: 0.5 },
  ]}
>
  <Text style={styles.deleteText}>
    {saving
      ? "Hesap Kapatılıyor..."
      : "Hesabımı Tamamen Kapat"}
  </Text>
</Pressable>
    </> : null}
  </View></ScrollView></SafeAreaView></AuthBackground>;
}

const styles = StyleSheet.create({ safeArea: { flex: 1 }, scroll: { paddingBottom: 42 }, content: { alignSelf: "center", maxWidth: 620, padding: 20, width: "100%" }, back: { color: "#C4B5FD", fontSize: 13, fontWeight: "800" }, title: { color: colors.text, fontSize: 31, fontWeight: "800", marginTop: 18 }, subtitle: { color: colors.muted, fontSize: 14, marginTop: 6 }, error: { color: colors.danger, fontSize: 13, fontWeight: "700", marginTop: 16 }, avatarSection: { alignItems: "center", marginTop: 24 }, avatar: { alignItems: "center", backgroundColor: "rgba(79,70,229,0.5)", borderColor: "rgba(196,181,253,0.55)", borderRadius: 56, borderWidth: 1, height: 112, justifyContent: "center", overflow: "hidden", width: 112 }, avatarImage: { height: "100%", width: "100%" }, avatarText: { color: colors.white, fontSize: 35, fontWeight: "800" }, avatarOverlay: { alignItems: "center", backgroundColor: "rgba(9,11,26,0.7)", bottom: 0, left: 0, paddingVertical: 8, position: "absolute", right: 0 }, avatarOverlayText: { color: colors.white, fontSize: 10, fontWeight: "800" }, heading: { color: "#C4B5FD", fontSize: 11, fontWeight: "800", letterSpacing: 1.1, marginBottom: 10, marginTop: 28 }, list: { gap: 10 }, infoCard: { padding: 16 }, label: { color: colors.muted, fontSize: 12 }, value: { color: colors.text, fontSize: 16, fontWeight: "800", marginTop: 5 }, update: { color: "#B9A9FF", fontSize: 12, fontWeight: "800", marginTop: 13 }, editActions: { flexDirection: "row", gap: 10, marginTop: 12 }, cancel: { alignItems: "center", borderColor: "rgba(255,255,255,0.25)", borderRadius: 12, borderWidth: 1, justifyContent: "center", paddingHorizontal: 16 }, cancelText: { color: colors.text, fontWeight: "700" }, save: { flex: 1, transform: [{ scale: 0.92 }] }, clubCard: { marginBottom: 10, padding: 16 }, clubName: { color: colors.text, fontSize: 16, fontWeight: "800" }, status: { color: colors.muted, fontSize: 12, marginTop: 6 }, leave: { color: "#FDA4AF", fontSize: 12, fontWeight: "800", marginTop: 14 }, empty: { color: colors.muted, fontSize: 13, textAlign: "center" }, pendingHeading: { color: "#C4B5FD", fontSize: 11, fontWeight: "800", letterSpacing: 1.1, marginBottom: 10, marginTop: 20 }, deleteButton: { alignItems: "center", borderColor: "rgba(251,113,133,0.6)", borderRadius: 14, borderWidth: 1, marginTop: 14, padding: 15 }, deleteText: { color: "#FDA4AF", fontSize: 13, fontWeight: "800" } });
