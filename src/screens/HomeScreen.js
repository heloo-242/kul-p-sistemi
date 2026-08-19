import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Animated, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AuthBackground from "../components/auth/AuthBackground";
import AuthCard from "../components/auth/AuthCard";
import ClubifyLogo from "../components/auth/ClubifyLogo";
import GradientButton from "../components/auth/GradientButton";
import PressableCard from "../components/home/PressableCard";
import SectionHeader from "../components/home/SectionHeader";
import { colors } from "../constants/design";
import { quickActions } from "../constants/homeData";
import { fetchActiveAnnouncements } from "../services/announcementService";
import { apiRequest } from "../services/api";
import { fetchUpcomingEvents, requestEventAttendance } from "../services/eventService";
import { fetchHomeStats } from "../services/statsService";
{/* alt navigation bölümü*/} 
const featureParams = {
  Clubs: { title: "kulüp", icon: "👥", description: "Kulüp keşfi, üyelik ve yönetim araçları bu alanda yer alacak." },
  Events: { title: "Etkinlikler", icon: "📅", description: "Tüm etkinliklerini tek takvimde görüntüleyip katılımını yönetebileceksin." },
  Announcements: { title: "Duyurular", icon: "🔔", description: "Kulüplerinden gelen güncel duyurular burada seni bekliyor." },
  Profile: { title: "Profilim", icon: "👤", description: "Hesap bilgilerini ve kulüp tercihlerini buradan yönetebileceksin." },
};
{/*navigation ana sayfa bölümü */}
const navItems = [{ label: "Ana Sayfa", icon: "⌂", route: "Home" }, ...quickActions.map(({ title, icon, route }) => ({ label: title, icon, route }))];

export default function HomeScreen({ navigation }) {
  const [entry] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  const [clubs, setClubs] = useState([]);
  const [clubError, setClubError] = useState("");
  const [requestingClubId, setRequestingClubId] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [events, setEvents] = useState([]);
  const [eventsError, setEventsError] = useState("");
  const [requestingEventId, setRequestingEventId] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsError, setAnnouncementsError] = useState("");
  useEffect(() => {
    Animated.timing(entry, { toValue: 1, duration: 650, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1800, useNativeDriver: true })]));
    loop.start();
    const loadClubs = async () => {
      try {
        setClubError("");
        const data = await apiRequest("/clubs");
        setClubs(data.clubs || []);
      } catch (cause) {
        setClubError(cause.message || "Kulüpler yüklenemedi.");
      }
    }; 
    {/*istatistik bölümü */}
    loadClubs();
    return () => loop.stop();
  }, [entry, pulse]);
  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const currentStats = await fetchHomeStats();
        if (active) { setStats(currentStats); setStatsError(""); }
      } catch (cause) {
        if (active) setStatsError(cause.message || "İstatistikler yüklenemedi.");
      }
    };
    loadStats();
    const refresh = setInterval(loadStats, 30000);
    return () => { active = false; clearInterval(refresh); };
  }, []);
  useEffect(() => {
    let active = true;
    {/*duyurular bölümü */}
    const loadAnnouncements = async () => {
      try {
        const data = await fetchActiveAnnouncements();
        if (active) { setAnnouncements(data.announcements || []); setAnnouncementsError(""); }
      } catch (cause) { if (active) setAnnouncementsError(cause.message || "Duyurular yüklenemedi."); }
    };
    loadAnnouncements();
    const refresh = setInterval(loadAnnouncements, 30000);
    return () => { active = false; clearInterval(refresh); };
  }, []);
  {/*etkinlikler bölümü */}
  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      try {
        const data = await fetchUpcomingEvents();
        if (active) { setEvents(data.events || []); setEventsError(""); }
      } catch (cause) {
        if (active) setEventsError(cause.message || "Etkinlikler yüklenemedi.");
      }
    };
    loadEvents();
    const refresh = setInterval(loadEvents, 30000);
    return () => { active = false; clearInterval(refresh); };
  }, []);
  const logoScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.055] });
  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  const navigate = (route) => route === "Home" ? navigation.navigate("Home") : navigation.navigate(route, featureParams[route]);

  const requestMembership = async (clubId) => {
    setRequestingClubId(clubId);
    setClubError("");
    try {
      const data = await apiRequest(`/clubs/${clubId}/membership-requests`, { method: "POST" });
      setClubs((current) => current.map((club) => club.id === clubId ? { ...club, membership_status: data.membership.status } : club));
    } catch (cause) {
      setClubError(cause.message || "Üyelik isteği gönderilemedi.");
    } finally {
      setRequestingClubId(null);
    }
  };
{/*üyelik istek yönetimi */}
  const membershipButtonTitle = (status, isLoading) => {
    if (isLoading) return "Gönderiliyor...";
    if (status === "pending") return "İstek Beklemede";
    if (status === "approved") return "Üyesisin";
    return "Kulübe Katıl";
  };{/* topan üye kulüp yaklaşan etkinlik ve aktif duyuru bölümü*/}
  const statCards = stats ? [
    { label: "Toplam Kulüp", value: stats.club_count, icon: "✦" },
    { label: "Toplam Üye", value: stats.member_count, icon: "◉" },
    { label: "Yaklaşan Etkinlik", value: stats.upcoming_event_count, icon: "◷" },
    { label: "Aktif Duyuru", value: stats.active_announcement_count, icon: "✉" },
  ] : null;
  const requestAttendance = async (event) => {
    setRequestingEventId(event.id);
    setEventsError("");
    try {
      const data = await requestEventAttendance(event.club_id, event.id);
      setEvents((current) => current.map((item) => item.id === event.id ? { ...item, attendance_status: data.attendance.status } : item));
    } catch (cause) { setEventsError(cause.message || "Katılım isteği gönderilemedi."); } finally { setRequestingEventId(null); }
  };
  const eventButtonTitle = (status, loading) => loading ? "Gönderiliyor..." : status === "pending" ? "Başvuru Bekliyor" : status === "approved" ? "Katılım Onaylandı" : status === "rejected" ? "Başvuru Reddedildi" : "Katıl";
  const eventDate = (value) => new Date(value);

  return <AuthBackground><StatusBar style="light" /><SafeAreaView style={styles.safeArea}><Animated.View style={[styles.flex, { opacity: entry, transform: [{ translateY }] }]}><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><Animated.View style={{ transform: [{ scale: logoScale }] }}><ClubifyLogo /></Animated.View><Text style={styles.heroTitle}>Clubify</Text><Text style={styles.heroText}>Kulüplerinizi tek bir platformdan yönetin.</Text></View>
    <View style={styles.content}>
      <SectionHeader action="Tümünü Gör" onActionPress={() => navigation.navigate("Clubs")} title="Kulüpler" />
      {clubError ? <Text style={styles.clubError}>{clubError}</Text> : null}
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>{clubs.map((club) => { const disabled = ["pending", "approved"].includes(club.membership_status) || requestingClubId === club.id; return <PressableCard key={club.id} style={styles.clubCard} onPress={() => navigation.navigate("ClubDetails", { clubId: club.id })}>
          <LinearGradient colors={[colors.blue, colors.violet]} style={styles.clubMark}>
            <Text style={styles.clubMarkText}>⌘</Text>
            </LinearGradient><Text numberOfLines={1} style={styles.clubName}>{club.name}</Text>
            <Text numberOfLines={2} style={styles.clubMembers}>{club.description || "Kulüp topluluğu"}</Text>
            <TouchableOpacity disabled={disabled} onPress={() => requestMembership(club.id)} style={[styles.membershipButton, disabled && styles.membershipButtonDisabled]}>
              <Text style={styles.membershipButtonText}>{membershipButtonTitle(club.membership_status, requestingClubId === club.id)}</Text>
              </TouchableOpacity></PressableCard>; })}</ScrollView>
      
      <AuthCard style={styles.aboutCard}><View style={styles.aboutIcon}><Text style={styles.aboutIconText}>✦</Text></View><View style={styles.aboutContent}><Text style={styles.aboutTitle}>Hakkımızda</Text><Text style={styles.aboutText}>Clubify; </Text></View></AuthCard>
        {/*kullanıcı sayılarının gözüktüğü kod bloğu*/}
      {statsError ? <Text style={styles.clubError}>{statsError}</Text> : null}
      <View style={styles.statsGrid}>{(statCards || [{ label: "İstatistikler yükleniyor", value: "…", icon: "◌" }]).map((stat) => <AuthCard key={stat.label} style={styles.statCard}><Text style={styles.statIcon}>{stat.icon}</Text><Text style={styles.statValue}>{stat.value}</Text><Text style={styles.statLabel}>{stat.label}</Text></AuthCard>)}</View>
     {/*takvim ve etkinli bölümü */}
      <SectionHeader action="Takvimi aç" onActionPress={() => navigation.navigate("Events", featureParams.Events)} title="Yaklaşan Etkinlikler" />
      {eventsError ? <Text style={styles.clubError}>{eventsError}</Text> : null}
      <View style={styles.list}>{events.map((event) => { const date = eventDate(event.starts_at); const loading = requestingEventId === event.id; const disabled = loading || ["pending", "approved", "rejected"].includes(event.attendance_status); return <AuthCard key={event.id} style={styles.eventCard}><View style={styles.dateBox}><Text style={styles.dateDay}>{date.getDate()}</Text><Text style={styles.dateMonth}>{date.toLocaleDateString("tr-TR", { month: "short" }).toUpperCase()}</Text></View><View style={styles.eventContent}><Text numberOfLines={1} style={styles.eventTitle}>{event.title}</Text><Text style={styles.eventClub}>{event.club_name}</Text><Text style={styles.eventMeta}>{date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}  •  {event.location || "Konum belirtilmedi"}</Text></View><GradientButton disabled={disabled} title={eventButtonTitle(event.attendance_status, loading)} onPress={() => requestAttendance(event)} style={styles.joinButton} /></AuthCard>; })}</View>
      {/*son duyurular*/}
      <SectionHeader action="Tümünü gör" onActionPress={() => navigation.navigate("Announcements", featureParams.Announcements)} title="Son Duyurular" />
      {announcementsError ? <Text style={styles.clubError}>{announcementsError}</Text> : null}
      <View style={styles.list}>{announcements.map((item) => <PressableCard key={item.id} onPress={() => navigate("Announcements")}><AuthCard style={styles.announcementCard}><View style={styles.announcementHeader}><Text style={styles.announcementClub}>{item.club_name}</Text><Text style={styles.announcementDate}>{new Date(item.published_at).toLocaleDateString("tr-TR")}</Text></View><Text style={styles.announcementTitle}>{item.title}</Text><Text numberOfLines={2} style={styles.announcementText}>{item.body}</Text></AuthCard></PressableCard>)}</View>
    </View>
    {/*navbar*/}
  </ScrollView><View style={styles.bottomNav}>{navItems.map((item) => { const active = item.route === "Home"; return <PressableCard key={item.route} onPress={() => navigate(item.route)} style={styles.navItem}>{active ? <LinearGradient colors={[colors.blue, colors.violet]} style={styles.navActive}><Text style={styles.navActiveIcon}>{item.icon}</Text></LinearGradient> : <Text style={styles.navIcon}>{item.icon}</Text>}<Text numberOfLines={1} style={[styles.navLabel, active && styles.navActiveLabel]}>{item.label}</Text></PressableCard>; })}</View></Animated.View></SafeAreaView></AuthBackground>;
}
{/*css */}
const styles = StyleSheet.create({
  flex: { flex: 1 }, safeArea: { flex: 1 }, scroll: { paddingBottom: 104 }, hero: { alignItems: "center", paddingBottom: 32, paddingTop: 25 }, heroTitle: { color: colors.text, fontSize: 33, fontWeight: "800", letterSpacing: -1.1, marginTop: 17 }, heroText: { color: colors.muted, fontSize: 15, marginTop: 7, textAlign: "center" }, content: { alignSelf: "center", maxWidth: 680, paddingHorizontal: 20, width: "100%" }, actionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 20 }, actionCard: { flexBasis: "47%", flexGrow: 1, minWidth: 145, shadowColor: colors.violet, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }, actionGradient: { borderColor: "rgba(255,255,255,0.12)", borderRadius: 20, borderWidth: 1, minHeight: 128, padding: 15 }, actionIcon: { fontSize: 26, marginBottom: 17 }, actionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" }, actionSubtitle: { color: "#B1B8CB", fontSize: 11, marginTop: 4 }, actionArrow: { color: "rgba(255,255,255,0.72)", fontSize: 24, position: "absolute", right: 14, top: 15 }, aboutCard: { flexDirection: "row", marginBottom: 20, padding: 20 }, aboutIcon: { alignItems: "center", backgroundColor: "rgba(109,40,217,0.24)", borderRadius: 18, height: 52, justifyContent: "center", marginRight: 14, width: 52 }, aboutIconText: { color: "#C4B5FD", fontSize: 24 }, aboutContent: { flex: 1 }, aboutTitle: { color: colors.text, fontSize: 18, fontWeight: "800" }, aboutText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 }, statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 30 }, statCard: { flexBasis: "47%", flexGrow: 1, padding: 16 }, statIcon: { color: "#B9A9FF", fontSize: 20 }, statValue: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 12 }, statLabel: { color: colors.muted, fontSize: 11, marginTop: 3 }, horizontalList: { gap: 13, paddingBottom: 30 }, clubCard: { backgroundColor: "rgba(24,28,59,0.82)", borderColor: "rgba(255,255,255,0.14)", borderRadius: 20, borderWidth: 1, padding: 14, width: 160 }, clubMark: { alignItems: "center", borderRadius: 14, height: 58, justifyContent: "center", width: 58 }, clubMarkText: { color: colors.white, fontSize: 27, fontWeight: "800" }, clubName: { color: colors.text, fontSize: 14, fontWeight: "800", marginTop: 14 }, clubMembers: { color: colors.muted, fontSize: 11, marginTop: 4 }, membershipButton: { alignItems: "center", backgroundColor: "rgba(109,40,217,0.85)", borderRadius: 12, marginTop: 16, paddingHorizontal: 10, paddingVertical: 10 }, membershipButtonDisabled: { backgroundColor: "rgba(120,128,156,0.45)" }, membershipButtonText: { color: colors.white, fontSize: 11, fontWeight: "800" }, clubError: { color: colors.danger, fontSize: 12, marginBottom: 10 }, list: { gap: 12, marginBottom: 30 }, eventCard: { alignItems: "center", flexDirection: "row", padding: 14 }, dateBox: { alignItems: "center", backgroundColor: "rgba(109,40,217,0.22)", borderRadius: 14, justifyContent: "center", minHeight: 62, width: 54 }, dateDay: { color: colors.text, fontSize: 21, fontWeight: "800" }, dateMonth: { color: "#C4B5FD", fontSize: 10, fontWeight: "800", marginTop: 1 }, eventContent: { flex: 1, marginHorizontal: 11 }, eventTitle: { color: colors.text, fontSize: 14, fontWeight: "800" }, eventClub: { color: "#B9A9FF", fontSize: 11, fontWeight: "700", marginTop: 4 }, eventMeta: { color: colors.muted, fontSize: 10, marginTop: 5 }, joinButton: { transform: [{ scale: 0.73 }], width: 79 }, announcementCard: { padding: 18 }, announcementHeader: { flexDirection: "row", justifyContent: "space-between" }, announcementClub: { color: "#B9A9FF", fontSize: 11, fontWeight: "800" }, announcementDate: { color: colors.muted, fontSize: 11 }, announcementTitle: { color: colors.text, fontSize: 15, fontWeight: "800", marginTop: 10 }, announcementText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6 }, bottomNav: { alignItems: "center", backgroundColor: "rgba(12,14,33,0.96)", borderColor: "rgba(255,255,255,0.12)", borderRadius: 24, borderWidth: 1, bottom: 10, flexDirection: "row", justifyContent: "space-around", left: 12, paddingHorizontal: 4, paddingVertical: 8, position: "absolute", right: 12, shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 5 }, elevation: 12 }, navItem: { alignItems: "center", flex: 1, minWidth: 0 }, navActive: { alignItems: "center", borderRadius: 13, height: 31, justifyContent: "center", width: 39 }, navActiveIcon: { color: colors.white, fontSize: 19 }, navIcon: { color: colors.muted, fontSize: 19, height: 31, paddingTop: 5 }, navLabel: { color: colors.muted, fontSize: 8, fontWeight: "700", marginTop: 3 }, navActiveLabel: { color: "#D7D1FF" },
});
