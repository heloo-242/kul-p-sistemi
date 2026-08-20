import { StatusBar } from "expo-status-bar";

import {
  useEffect,
  useState,
} from "react";
import { useToast } from "../hooks/use-toast";

import {
  Alert,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import AuthBackground from "../components/auth/AuthBackground";
import AuthCard from "../components/auth/AuthCard";
import GradientButton from "../components/auth/GradientButton";
import { colors } from "../constants/design";
import { apiRequest } from "../services/api";
function PresidentQuickAccess({
  navigation,
  access,
  activeKey,
}) {
  const goTo = (key) => {
    navigation.replace("PresidentFeature", {
      access,
      area: { key },
    });
  };

const items = [
  {
    key: "announcements",
    label: "Duyuru Yönetimi",
    symbol: "🔔",
  },
  {
    key: "events",
    label: "Etkinlik Yönetimi",
    symbol: "▦",
  },
  {
    key: "members",
    label: "Üye Yönetimi",
    symbol: "👥",
  },
  {
    key: "club",
    label: "Kulüp Bilgileri",
    symbol: "🏛",
  },
];
  return (
    <View style={styles.quickAccessWrapper}>
      <View style={styles.presidentQuickAccess}>
        {items.map((item) => {
          const active = activeKey === item.key;

          return (
            <Pressable
              key={item.key}
              onPress={() => goTo(item.key)}
              style={styles.presidentQuickItem}
            >
              <View
                style={[
                  styles.presidentQuickIcon,
                  active && styles.presidentQuickIconActive,
                ]}
              >
 <Text
  style={[
    styles.presidentQuickIconText,
    item.key === "announcements" &&
      styles.quickIconAnnouncement,
    item.key === "events" &&
      styles.quickIconEvent,
    item.key === "members" &&
      styles.quickIconMember,
    item.key === "club" &&
      styles.quickIconClub,
    active &&
      styles.presidentQuickIconTextActive,
  ]}
>
  {item.symbol}
</Text>
              </View>
              <Text
                style={[
                  styles.presidentQuickLabel,
                  active && styles.presidentQuickLabelActive,
                ]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}

      </View>
    </View>
  );
}
export default function PresidentFeatureScreen({
  navigation,
  route,
}) {
  const { access, area } = route.params || {};

  if (!access?.club) {
    return (
      <AuthBackground>
        <SafeAreaView style={styles.denied}>
          <Text style={styles.deniedText}>
            Bu sayfaya erişim yetkiniz bulunmamaktadır.
          </Text>
        </SafeAreaView>
      </AuthBackground>
    );
  }
if (!area?.key || area?.key === "home") {
  return (
    <PresidentHome
      access={access}
      navigation={navigation}
    />
  );
}
  // =====================================================
  // DUYURU YÖNETİMİ
  // =====================================================

  if (area?.key === "announcements") {
    return (
      <AnnouncementManagement
        access={access}
        navigation={navigation}
      />
    );
  }

  // =====================================================
  // ETKİNLİK YÖNETİMİ
  // =====================================================

  if (area?.key === "events") {
    return (
      <EventManagement
        access={access}
        navigation={navigation}
      />
    );
  }

  // =====================================================
  // ÜYE YÖNETİMİ
  // =====================================================

  if (
    area?.key === "members" ||
    area?.key === "memberManagement" ||
    area?.key === "member-management"
  ) {
    return (
      <MemberManagement
        access={access}
        navigation={navigation}
      />
    );
  }
// =====================================================
// KULÜP BİLGİLERİ
// =====================================================

if (area?.key === "club") {
  return (
    <ClubInformationManagement
      access={access}
      navigation={navigation}
    />
  );
}
  // =====================================================
  // DİĞER YÖNETİM ALANLARI
  // =====================================================

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Text style={styles.icon}>
            {area?.icon || "⚙"}
          </Text>

          <AuthCard>
            <Text style={styles.kicker}>
              {access.club.name.toUpperCase()}
            </Text>

            <Text style={styles.title}>
              {area?.title || "Yönetim"}
            </Text>

            <Text style={styles.text}>
              {area?.description ||
                "Bu alan hazırlanıyor."}
            </Text>

            <GradientButton
              title="Panele Dön"
              onPress={() => navigation.goBack()}
              style={styles.button}
            />
          </AuthCard>
        </View>
      </SafeAreaView>
    </AuthBackground>
  );
}
function PresidentHome({
  access,
  navigation,
}) {
  const presidentFirstName =
    access?.user?.first_name ||
    access?.profile?.first_name ||
    access?.first_name ||
    "Kulüp Başkanı";

  const presidentLastName =
    access?.user?.last_name ||
    access?.profile?.last_name ||
    access?.last_name ||
    "";

  const goTo = (key) => {
    navigation.replace("PresidentFeature", {
      access,
      area: { key },
    });
  };

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.presidentPageLayout}>
          <View
            pointerEvents="none"
            style={[
              styles.backgroundGlow,
              styles.backgroundGlowTopRight,
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.backgroundGlow,
              styles.backgroundGlowMiddleRight,
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.backgroundGlow,
              styles.backgroundGlowBottomLeft,
            ]}
          />

          <ScrollView
            style={styles.presidentScroll}
            contentContainerStyle={styles.presidentHomeScroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              {/* ÜST BAŞLIK */}
              <View style={styles.presidentHomeHeader}>
                <View style={styles.presidentHomeIdentity}>
                  <View style={styles.presidentHomeLogo}>
                    {access.club.logo_url ? (
                      <Image
                        source={{ uri: access.club.logo_url }}
                        style={styles.presidentHomeLogoImage}
                      />
                    ) : (
                      <Text style={styles.presidentHomeLogoText}>
                        C
                      </Text>
                    )}
                  </View>

                  <View style={styles.presidentHomeHeading}>
                    <Text style={styles.presidentHomeKicker}>
                      KULÜP BAŞKANI PANELİ
                    </Text>

                    <Text
                      style={styles.presidentHomeClubTitle}
                      numberOfLines={1}
                    >
                      {access.club.name}
                    </Text>

                    <Text
                      style={styles.presidentHomeGreeting}
                      numberOfLines={1}
                    >
                      Hoş geldin, {presidentFirstName} {presidentLastName}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => navigation.goBack()}
                  style={styles.presidentHomeLogout}
                >
                  <Text style={styles.presidentHomeLogoutText}>
                    Çıkış Yap
                  </Text>
                </Pressable>
              </View>

              {/* GÜVENLİK / BİLGİ */}
              <View style={styles.presidentSecurityCard}>
                <View style={styles.presidentSecurityIcon}>
                  <Text style={styles.presidentSecurityIconText}>
                    ✦
                  </Text>
                </View>

                <View style={styles.presidentSecurityContent}>
                  <Text style={styles.presidentSecurityTitle}>
                    Yönetim alanınız güvende
                  </Text>

                  <Text style={styles.presidentSecurityText}>
                    Yalnızca {access.club.name} kulübüne ait işlemleri
                    görüntüleyebilir ve yönetebilirsiniz.
                  </Text>
                </View>
              </View>

              {/* ÜYELİK İSTEKLERİ */}
              <Pressable
                onPress={() => goTo("members")}
                style={styles.presidentRequestCard}
              >
                <View style={styles.presidentRequestIcon}>
                  <Text style={styles.presidentRequestIconText}>
                    👥
                  </Text>
                </View>

                <View style={styles.presidentRequestContent}>
                  <Text style={styles.presidentRequestTitle}>
                    Üyelik İstekleri
                  </Text>

                  <Text style={styles.presidentRequestDescription}>
                    Bekleyen üyelik başvurularını yönet
                  </Text>
                </View>

                <Text style={styles.presidentRequestArrow}>
                  →
                </Text>
              </Pressable>

              {/* YÖNETİM MERKEZİ */}
              <Text style={styles.presidentManagementTitle}>
                Yönetim Merkezi
              </Text>

              <View style={styles.presidentManagementGrid}>
                {/* DUYURU */}
                <Pressable
                  onPress={() => goTo("announcements")}
                  style={styles.managementCardWrapper}
                >
                  <View style={styles.managementGradientCard}>
                    <View style={styles.managementCardTop}>
                      <Text style={styles.managementCardIcon}>
                        🔔
                      </Text>

                      <Text style={styles.managementCardArrow}>
                        →
                      </Text>
                    </View>

                    <View style={styles.managementCardTextArea}>
                      <Text style={styles.managementCardTitle}>
                        Duyuru Yönetimi
                      </Text>

                      <Text style={styles.managementCardDescription}>
                        Duyuruları oluştur, yayınla ve düzenle.
                      </Text>
                    </View>
                  </View>
                </Pressable>

                {/* ETKİNLİK */}
                <Pressable
                  onPress={() => goTo("events")}
                  style={styles.managementCardWrapper}
                >
                  <View style={styles.managementGradientCard}>
                    <View style={styles.managementCardTop}>
                      <Text style={styles.managementCardIcon}>
                        ▦
                      </Text>

                      <Text style={styles.managementCardArrow}>
                        →
                      </Text>
                    </View>

                    <View style={styles.managementCardTextArea}>
                      <Text style={styles.managementCardTitle}>
                        Etkinlik Yönetimi
                      </Text>

                      <Text style={styles.managementCardDescription}>
                        Etkinlikleri, katılımcıları ve kontenjanları yönet.
                      </Text>
                    </View>
                  </View>
                </Pressable>

                {/* ÜYE */}
                <Pressable
                  onPress={() => goTo("members")}
                  style={styles.managementDarkCard}
                >
                  <View style={styles.managementCardTop}>
                    <Text style={styles.managementCardIcon}>
                      👥
                    </Text>

                    <Text style={styles.managementCardArrow}>
                      →
                    </Text>
                  </View>

                  <View style={styles.managementCardTextArea}>
                    <Text style={styles.managementCardTitle}>
                      Üye Yönetimi
                    </Text>

                    <Text style={styles.managementDarkDescription}>
                      Kulüp üyelerini görüntüle, aktiflik durumlarını
                      yönet ve üyeleri kulüpten çıkar.
                    </Text>
                  </View>
                </Pressable>

                {/* KULÜP BİLGİLERİ */}
                <Pressable
                  onPress={() => goTo("club")}
                  style={styles.managementDarkCard}
                >
                  <View style={styles.managementCardTop}>
                    <Text style={styles.managementCardIcon}>
                      🏛
                    </Text>

                    <Text style={styles.managementCardArrow}>
                      →
                    </Text>
                  </View>

                  <View style={styles.managementCardTextArea}>
                    <Text style={styles.managementCardTitle}>
                      Kulüp Bilgileri
                    </Text>

                    <Text style={styles.managementDarkDescription}>
                      Kulübün adı, açıklaması, iletişim ve diğer
                      bilgilerini yönet.
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </ScrollView>

          {/* SADECE ANA SAYFANIN ALTINDAKİ HIZLI ERİŞİM */}
          <PresidentQuickAccess
            navigation={navigation}
            access={access}
            activeKey="home"
          />
        </View>
      </SafeAreaView>
    </AuthBackground>
  );
}

/* =====================================================
   DUYURU YÖNETİMİ
===================================================== */

function AnnouncementManagement({
  access,
  navigation,
}) {
  const { toast } = useToast();
  const [body, setBody] = useState("");
  const normalizeId = (value) =>
    value === null || value === undefined
      ? ""
      : String(value);
  const [newAnnouncementVisible, setNewAnnouncementVisible] =
  useState(false);
  const [announcements, setAnnouncements] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] =
    useState(false);
  const [updating, setUpdating] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);
  const [editingBody, setEditingBody] =
    useState("");

  const [deleteTarget, setDeleteTarget] =
    useState(null);
  const [deleting, setDeleting] =
    useState(false);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);

      const response = await apiRequest(
        `/clubs/${access.club.id}/announcements`
      );

      setAnnouncements(
        response?.announcements || []
      );
    } catch (error) {
     toast({
    title: "Duyurular yüklenemedi",
    description:
      error?.message ||
      "Duyurular alınırken bir hata oluştu.",
    variant: "destructive",
  });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, [access.club.id]);

  // --------------------------------------------------
  // DUYURU YAYINLAMA
  // --------------------------------------------------

  const publishAnnouncement = async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
    toast({
  title: "duyuru bölümü boş.",
  description:
    error.message ||
    "Duyuru yayınlanamadı.",
  variant: "destructive",
});
      return;
    }

    if (publishing) return;

    try {
      setPublishing(true);

      await apiRequest(
        `/clubs/${access.club.id}/announcements`,
        {
          method: "POST",
          body: JSON.stringify({
            title: "Kulüp Duyurusu",
            body: trimmedBody,
            status: "published",
          }),
        }
      );

      setBody("");
setNewAnnouncementVisible(false);
      await loadAnnouncements();

    toast({
  title: "Duyuru yayınlandı 🎉",
  description:
    `${access.club.name} kulübünün duyurusu başarıyla yayınlandı.`,
});
    } catch (error) {
    toast({
  title: "Yayınlama Başarılı",
  description:
    error.message ||
    "Duyuru yayınlandı",
  variant: "destructive",
});
    } finally {
      setPublishing(false);
    }
  };

  // --------------------------------------------------
  // DUYURU GÜNCELLEME
  // --------------------------------------------------

  const startEditing = (announcement) => {
  if (!announcement?.id) {
    toast({
  title: "DUYURU BULUNAMADI",
  description:
    error.message ||
    "HATA",
  variant: "destructive",
});
    return;
  }

  setEditingId(String(announcement.id));

  setEditingBody(
    String(announcement.body || "")
  );
};

  const cancelEditing = () => {
    setEditingId(null);
    setEditingBody("");
  };

const updateAnnouncement = async () => {
  const trimmedBody = editingBody.trim();

  const announcementId =
    editingId
      ? String(editingId)
      : "";

  if (!announcementId) {
   toast({
  title: "LÜTFEN BİR DUYURU SEÇIN",
  description:
    error.message ||
    "Duyuru yayınlanamadı.",
  variant: "destructive",
});
    return;
  }

  if (!trimmedBody) {
    toast({
  title: "DUYURU BOS",
  description:
    error.message ||
    "Lütfen bir duyuru seçin",
  variant: "destructive",
});
    return;
  }

  if (updating) {
    return;
  }

  console.log(
    "========== DUYURU GÜNCELLEME =========="
  );
  console.log(
    "CLUB ID:",
    String(access.club.id)
  );
  console.log(
    "ANNOUNCEMENT ID:",
    announcementId
  );
  console.log(
    "BODY:",
    trimmedBody
  );

  try {
    setUpdating(true);

    const response =
      await apiRequest(
        `/clubs/${String(
          access.club.id
        )}/announcements/${announcementId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            title:
              "Kulüp Duyurusu",
            body: trimmedBody,
          }),
        }
      );

    console.log(
      "DUYURU GÜNCELLEME RESPONSE:",
      response
    );

    if (!response?.announcement) {
      throw new Error(
        "Sunucu güncellenen duyuruyu döndürmedi."
      );
    }

    const updated =
      response.announcement;

    setAnnouncements(
      (current) =>
        current.map(
          (item) =>
            String(item.id) ===
            announcementId
              ? {
                  ...item,
                  ...updated,
                }
              : item
        )
    );

    setEditingId(null);
    setEditingBody("");
toast({
  title: "Duyuru güncellendi ✨",
  description:
    "Duyuru başarıyla güncellendi.",
});
  } catch (error) {
    console.error(
      "DUYURU GÜNCELLEME HATASI:",
      error
    );
toast({
  title: "Duyuru güncellendi ✨",
  description:
    "Duyuru başarıyla güncellendi.",
});
  } finally {
    setUpdating(false);
  }
};
  // --------------------------------------------------
  // DUYURU SİLME
  // --------------------------------------------------

  const deleteAnnouncement = (announcement) => {
    if (!announcement?.id) {
    toast({
  title: "silinecek duyuru bulunamadı",
  description:
    error.message ||
    "Duyuru silinmedi",
  variant: "destructive",
});
      return;
    }

    const normalizedAnnouncement = {
      ...announcement,
      id: String(announcement.id),
    };

    console.log(
      "🗑️ SİLİNECEK DUYURU:",
      normalizedAnnouncement
    );

    setDeleteTarget(normalizedAnnouncement);
  };

  const confirmDeleteAnnouncement = async () => {
    if (!deleteTarget?.id || deleting) {
      return;
    }

    const announcementId = String(deleteTarget.id);
    const clubId = String(access.club.id);

    try {
      setDeleting(true);

      console.log("=================================");
      console.log("DUYURU SİLME BAŞLADI");
      console.log("CLUB ID:", clubId);
      console.log("ANNOUNCEMENT ID:", announcementId);
      console.log("=================================");

      const response = await apiRequest(
        `/clubs/${clubId}/announcements/${announcementId}`,
        {
          method: "DELETE",
        }
      );

      console.log(
        "DUYURU SİLME RESPONSE:",
        response
      );

      setAnnouncements((current) =>
        current.filter(
          (item) =>
            String(item.id) !== announcementId
        )
      );

      if (
        String(editingId || "") ===
        announcementId
      ) {
        setEditingId(null);
        setEditingBody("");
      }

      setDeleteTarget(null);

      toast({
  title: "Duyuru silindi",
  description:
    error.message ||
    "Duyuru silindi",
  variant: "destructive",
});
    } catch (error) {
      console.error(
        "DUYURU SİLME HATASI:",
        error
      );

      toast({
  title: "Duyuru silindi",
  description:
    error.message ||
    "Duyuru silindi",
  variant: "destructive",
});
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safeArea}
      >
        <ScrollView
          contentContainerStyle={
            styles.scroll
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={
            false
          }
        >
          <View style={styles.content}>

            <Text
              style={styles.pageIcon}
            >
              🔔
            </Text>

            <Text
              style={styles.pageTitle}
            >
              Duyuru Yönetimi
            </Text>

            <Text
              style={styles.pageSubtitle}
            >
              Kulüp üyelerinle önemli
              duyuruları paylaş.
            </Text>

            {/* YENİ DUYURU */}

<Pressable
  onPress={() =>
    setNewAnnouncementVisible(
      (current) => !current
    )
  }
  style={styles.newAnnouncementCard}
>
  <View style={styles.newAnnouncementIcon}>
    <Text style={styles.newAnnouncementIconText}>
      🔔
    </Text>
  </View>

  <View style={styles.newAnnouncementContent}>
    <Text style={styles.newAnnouncementTitle}>
      Yeni Duyuru
    </Text>

    <Text style={styles.newAnnouncementDescription}>
      Kulüp üyelerine yeni bir duyuru yayınla
    </Text>
  </View>

  <Text style={styles.newAnnouncementArrow}>
    {newAnnouncementVisible ? "↓" : "→"}
  </Text>
</Pressable>

{newAnnouncementVisible && (
  <AuthCard style={styles.announcementCard}>
    <View style={styles.clubHeader}>
      <View style={styles.clubIcon}>
        <Text style={styles.clubIconText}>
          ⌘
        </Text>
      </View>

      <View style={styles.clubInfo}>
        <Text style={styles.clubLabel}>
          DUYURUYU YAYINLAYAN KULÜP
        </Text>

        <Text style={styles.clubName}>
          {access.club.name}
        </Text>
      </View>
    </View>

    <Text style={styles.inputLabel}>
      Yeni Duyuru
    </Text>

    <TextInput
      value={body}
      onChangeText={setBody}
      placeholder="Kulüp üyelerine göndermek istediğiniz duyuruyu yazın..."
      placeholderTextColor={
        colors.inputPlaceholder
      }
      multiline
      textAlignVertical="top"
      maxLength={2000}
      style={styles.textInput}
    />

    <Text style={styles.characterCount}>
      {body.length}/2000
    </Text>

    <GradientButton
      title={
        publishing
          ? "Yayınlanıyor..."
          : "Yayınla"
      }
      onPress={publishAnnouncement}
      disabled={publishing}
      style={styles.publishButton}
    />

    <Text style={styles.visibilityText}>
      ℹ Bu duyuru yayınlandıktan sonra
      yalnızca bu kulübün onaylı üyeleri
      tarafından görülebilir.
    </Text>
  </AuthCard>
)}

            {/* DUYURU LİSTESİ */}

            <Text
              style={
                styles.sectionTitle
              }
            >
              Yayınlanan Duyurular
            </Text>

            {loading ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Duyurular yükleniyor...
                </Text>
              </AuthCard>
            ) : announcements.length ===
              0 ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyIcon
                  }
                >
                  📭
                </Text>

                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  Henüz duyuru yok
                </Text>

                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Yayınladığınız duyurular
                  burada görünecek.
                </Text>
              </AuthCard>
            ) : (
              announcements.map(
                (announcement) => {
                  const isEditing =
  String(editingId || "") ===
  String(announcement.id || "");

                  return (
                    <AuthCard
                      key={
                        announcement.id
                      }
                      style={
                        styles.announcementItem
                      }
                    >
                      <View
                        style={
                          styles.announcementHeader
                        }
                      >
                        <View
                          style={
                            styles.smallClubIcon
                          }
                        >
                          <Text
                            style={
                              styles.smallClubIconText
                            }
                          >
                            ⌘
                          </Text>
                        </View>

                        <View
                          style={
                            styles.announcementHeaderInfo
                          }
                        >
                          <Text
                            style={
                              styles.announcementClubName
                            }
                          >
                            {access.club.name}
                          </Text>

                          <Text
                            style={
                              styles.announcementDate
                            }
                          >
                            {announcement.published_at
                              ? new Date(
                                  announcement.published_at
                                ).toLocaleDateString(
                                  "tr-TR"
                                )
                              : "Tarih bilgisi yok"}
                          </Text>
                        </View>
                      </View>

                      {isEditing ? (
                        <>
                          <TextInput
                            value={
                              editingBody
                            }
                            onChangeText={
                              setEditingBody
                            }
                            multiline
                            textAlignVertical="top"
                            maxLength={2000}
                            style={
                              styles.editInput
                            }
                            placeholder="Duyuru metni..."
                            placeholderTextColor={
                              colors.inputPlaceholder
                            }
                          />

                          <Text
                            style={
                              styles.characterCount
                            }
                          >
                            {
                              editingBody.length
                            }
                            /2000
                          </Text>

                          <View
                            style={
                              styles.actionRow
                            }
                          >
                            <View
                              style={
                                styles.actionButton
                              }
                            >
                              <GradientButton
                                title={
                                  updating
                                    ? "Güncelleniyor..."
                                    : "Güncelle"
                                }
                                onPress={
                                  updateAnnouncement
                                }
                                disabled={
                                  updating
                                }
                              />
                            </View>

                            <View
                              style={
                                styles.actionButton
                              }
                            >
                              <GradientButton
                                title="Vazgeç"
                                onPress={
                                  cancelEditing
                                }
                                disabled={
                                  updating
                                }
                              />
                            </View>
                          </View>
                        </>
                      ) : (
                        <>
                          <Text
                            style={
                              styles.announcementBody
                            }
                          >
                            {
                              announcement.body
                            }
                          </Text>

                          <View
                            style={
                              styles.actionRow
                            }
                          >
                            <View
                              style={
                                styles.actionButton
                              }
                            >
                              <GradientButton
                                title="Güncelle"
                                onPress={() =>
                                  startEditing(
                                    announcement
                                  )
                                }
                              />
                            </View>

                            <View
                              style={
                                styles.actionButton
                              }
                            >
                              <GradientButton
                                title="Sil"
                                onPress={() =>
                                  deleteAnnouncement(
                                    announcement
                                  )
                                }
                              />
                            </View>
                          </View>
                        </>
                      )}
                    </AuthCard>
                  );
                }
              )
            )}

            <GradientButton
              title="Panele Dön"
              onPress={() =>
                navigation.goBack()
              }
              style={
                styles.backButton
              }
            />
          </View>
        </ScrollView>
<PresidentQuickAccess
  navigation={navigation}
  access={access}
  activeKey="announcements"
/>
        {/* SİLME ONAY PENCERESİ */}

        {deleteTarget && (
          <View
            style={
              styles.deleteOverlay
            }
          >
            <View
              style={
                styles.deleteModal
              }
            >
              <Text
                style={
                  styles.deleteIcon
                }
              >
                ⚠️
              </Text>

              <Text
                style={
                  styles.deleteTitle
                }
              >
                Duyuruyu Sil
              </Text>

              <Text
                style={
                  styles.deleteText
                }
              >
                Bu duyuruyu silmek
                istediğinize emin misiniz?
              </Text>

              <View
                style={
                  styles.deleteButtons
                }
              >
                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title="Vazgeç"
                    onPress={() =>
                      setDeleteTarget(
                        null
                      )
                    }
                    disabled={deleting}
                  />
                </View>

                <Pressable
                  onPress={() => {
                    console.log(
                      "🔴 DUYURU SİL BUTONUNA BASILDI"
                    );
                    confirmDeleteAnnouncement();
                  }}
                  disabled={deleting}
                  style={[
                    styles.deleteButton,
                    {
                      opacity: deleting ? 0.6 : 1,
                    },
                  ]}
                >
                  <View
                    style={{
                      minHeight: 48,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#E53935",
                      paddingHorizontal: 18,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      {deleting
                        ? "Siliniyor..."
                        : "Sil"}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        )}
       
      </SafeAreaView>
    </AuthBackground>
  );
}

/* =====================================================
   ETKİNLİK YÖNETİMİ
===================================================== */
function EventManagement({
  access,
  navigation,
}) {
   const { toast } = useToast();
  const [events, setEvents] = useState([]);

  // =====================================================
  // KATILIM İSTEKLERİ
  // =====================================================

  const [eventRequests, setEventRequests] =
    useState([]);

  const [
    selectedRequestIds,
    setSelectedRequestIds,
  ] = useState([]);

  const [
    requestsLoading,
    setRequestsLoading,
  ] = useState(false);

  const [
    requestProcessing,
    setRequestProcessing,
  ] = useState(false);

  // =====================================================
  // ONAYLANAN KATILIMCILAR
  // =====================================================

  // =====================================================
  // ETKİNLİK FORMU
  // =====================================================

  const [title, setTitle] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    startsAt,
    setStartsAt,
  ] = useState("");

  const [
    endsAt,
    setEndsAt,
  ] = useState("");

  const [
    location,
    setLocation,
  ] = useState("");

  const [
    capacity,
    setCapacity,
  ] = useState("");

  // =====================================================
  // DURUMLAR
  // =====================================================

  const [loading, setLoading] =
    useState(true);

  const [
    publishing,
    setPublishing,
  ] = useState(false);

  const [
    updating,
    setUpdating,
  ] = useState(false);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  // =====================================================
  // DÜZENLEME / SİLME
  // =====================================================

  const [
    editingId,
    setEditingId,
  ] = useState(null);

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState(null);

  // =====================================================
  // ETKİNLİKLERİ GETİR
  // =====================================================

  const loadEvents = async () => {
    try {
      setLoading(true);

      const response =
        await apiRequest(
          `/clubs/${access.club.id}/events`
        );

      setEvents(
        response?.events || []
      );
    } catch (error) {
      console.error(
        "ETKİNLİKLERİ GETİRME HATASI:",
        error
      );
Alert.alert(
  "Etkinlik alınamadı",
  error.message ||
    "Etkinlik yayınlanırken hata oluştu"
);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // BEKLEYEN KATILIM İSTEKLERİ
  // =====================================================

  const loadEventRequests =
    async () => {
      try {
        setRequestsLoading(true);

        const response =
          await apiRequest(
            `/clubs/${access.club.id}/event-requests`
          );

        console.log(
          "KATILIM İSTEKLERİ:",
          response
        );

        setEventRequests(
          response?.requests || []
        );
      } catch (error) {
        console.error(
          "KATILIM İSTEKLERİ HATASI:",
          error
        );
Alert.alert(
  "Katılım istekleri alınmadı",
  error.message ||
    "istek alınmadı"
);
      } finally {
        setRequestsLoading(false);
      }
    };
  // =====================================================
  // SAYFA AÇILINCA
  // =====================================================

useEffect(() => {
  loadEvents();
  loadEventRequests();
}, [access.club.id]);

  // =====================================================
  // FORM TEMİZLE
  // =====================================================

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setStartsAt("");
    setEndsAt("");
    setLocation("");
    setCapacity("");
    setEditingId(null);
  };

  // =====================================================
  // TARİH DÖNÜŞTÜRME
  // =====================================================

  const convertTurkishDateToISO = (value) => {
  if (!value) {
    return null;
  }

  const trimmed = String(value).trim();

  if (!trimmed) {
    return null;
  }

  // Zaten ISO formatındaysa olduğu gibi bırak.
  if (trimmed.includes("T")) {
    return trimmed;
  }

  // YYYY-MM-DD HH:mm
  // Örnek: 2026-08-20 15:00
  const standardDateTimeMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/
  );

  if (standardDateTimeMatch) {
    const [
      ,
      year,
      month,
      day,
      hour,
      minute,
    ] = standardDateTimeMatch;

    return `${year}-${month}-${day}T${hour}:${minute}:00`;
  }

  // YYYY-MM-DD
  // Örnek: 2026-08-20
  const standardDateMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (standardDateMatch) {
    const [
      ,
      year,
      month,
      day,
    ] = standardDateMatch;

    return `${year}-${month}-${day}T00:00:00`;
  }

  // DD.MM.YYYY HH:mm
  // Örnek: 20.08.2026 15:00
  const turkishDateTimeMatch = trimmed.match(
    /^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})$/
  );

  if (turkishDateTimeMatch) {
    const [
      ,
      day,
      month,
      year,
      hour,
      minute,
    ] = turkishDateTimeMatch;

    return `${year}-${month}-${day}T${hour}:${minute}:00`;
  }

  // DD.MM.YYYY
  // Örnek: 20.08.2026
  const turkishDateMatch = trimmed.match(
    /^(\d{2})\.(\d{2})\.(\d{4})$/
  );

  if (turkishDateMatch) {
    const [
      ,
      day,
      month,
      year,
    ] = turkishDateMatch;

    return `${year}-${month}-${day}T00:00:00`;
  }

  // Tanınmayan formatı olduğu gibi döndür.
  return trimmed;
};
  // =====================================================
  // ETKİNLİK YAYINLA
  // =====================================================

  const publishEvent = async () => {
  console.log("🟢 PUBLISH EVENT FONKSİYONU ÇALIŞTI");
  console.log("PUBLISHING DURUMU:", publishing);

  if (publishing) {
    console.log(
      "⚠️ PUBLISH EVENT ENGELLENDİ: publishing zaten true"
    );
    return;
  }

  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();
  const trimmedStartsAt = startsAt.trim();
  const trimmedEndsAt = endsAt.trim();
  const trimmedLocation = location.trim();

  console.log("📋 ETKİNLİK FORM DEĞERLERİ:", {
    title,
    description,
    location,
    capacity,
    startsAt,
    endsAt,
  });

  if (!trimmedTitle) {
 toast({
  title: "Etkinlik adı eksik",
  description: "Lütfen bir etkinlik adı ekleyin.",
  variant: "destructive",
});
    return;
  }

  if (!trimmedStartsAt) {
 toast({
  title: "Başlangıç zamanı eksik",
  description: "Lütfen bir etkinlik başlangıç zamanı ekleyin.",
  variant: "destructive",
});
    return;
  }

  const convertedStartsAt =
    convertTurkishDateToISO(trimmedStartsAt);

  const convertedEndsAt = trimmedEndsAt
    ? convertTurkishDateToISO(trimmedEndsAt)
    : null;

  console.log("📅 ETKİNLİK TARİHLERİ:", {
    trimmedStartsAt,
    trimmedEndsAt,
    convertedStartsAt,
    convertedEndsAt,
  });

  const startDate = new Date(convertedStartsAt);

  if (Number.isNaN(startDate.getTime())) {
 toast({
  title: "Geçersiz başlangıç zamanı",
  description:
    "Başlangıç tarihini 2026-08-20T18:00 veya 20.08.2026 18:00 formatında girin.",
  variant: "destructive",
});
    return;
  }

  if (startDate.getTime() <= Date.now()) {
 toast({
  title: "Geçersiz tarih",
  description:
    "Etkinlik başlangıcı gelecekte bir tarih ve saat olmalıdır.",
  variant: "destructive",
}); return;
  }

  if (convertedEndsAt) {
    const endDate = new Date(convertedEndsAt);

    if (Number.isNaN(endDate.getTime())) {
toast({
  title: "Geçersiz bitiş zamanı",
  description:
    "Bitiş tarihini 2026-08-20T20:00 veya 20.08.2026 20:00 formatında girin.",
  variant: "destructive",
});
      return;
    }

    if (endDate.getTime() <= startDate.getTime()) {
  toast({
  title: "Geçersiz zaman aralığı",
  description:
    "Bitiş zamanı başlangıç zamanından sonra olmalıdır.",
  variant: "destructive",
});
      return;
    }
  }
  let numericCapacity = null;
  if (capacity.trim() !== "") {
    numericCapacity = Number(capacity.trim());
    if (
      !Number.isFinite(numericCapacity) ||
      numericCapacity < 0
    ) {
 toast({
  title: "Geçersiz kapasite",
  description:
    "Kapasite 0 veya daha büyük bir sayı olmalıdır.",
  variant: "destructive",
});
      return;
    }
  }
  const eventData = {
    title: trimmedTitle,
    description: trimmedDescription || null,
    startsAt: convertedStartsAt,
    endsAt: convertedEndsAt,
    location: trimmedLocation || null,
    capacity: numericCapacity,
    status: "published",
  };
  console.log("=================================");
  console.log("ETKİNLİK GÖNDERİLİYOR:");
  console.log("CLUB ID:", String(access.club.id));
  console.log("EVENT DATA:", eventData);
  console.log("=================================");
  try {
    setPublishing(true);

    const response = await apiRequest(
      `/clubs/${String(access.club.id)}/events`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      }
    );
    console.log(
      "ETKİNLİK YAYINLAMA RESPONSE:",
      response
    );
    clearForm();
    await loadEvents();
toast({
  title: "Etkinlik yayınlandı 🎉",
  description: "Etkinlik başarıyla yayınlandı.",
});
  } catch (error) {
    console.error(
      "ETKİNLİK YAYINLAMA HATASI:",
      error
    );
toast({
  title: "Yayınlama başarısız",
  description:
    error.message ||
    "Etkinlik yayınlanamadı.",
  variant: "destructive",
});
  } finally {
    setPublishing(false);
  }
};
// =====================================================
// ETKİNLİK DÜZENLE
// =====================================================
const startEditing = (event) => {
  console.log(
    "DÜZENLENECEK ETKİNLİK:",
    event
  );
  setEditingId(event.id);
  setTitle(
    event.title || ""
  );
  setDescription(
    event.description || ""
  );
  setStartsAt(
    event.starts_at
      ? event.starts_at
          .replace("T", " ")
          .slice(0, 16)
      : ""
  );
  setEndsAt(
    event.ends_at
      ? event.ends_at
          .replace("T", " ")
          .slice(0, 16)
      : ""
  );
  setLocation(
    event.location || ""
  );
  setCapacity(
    event.capacity !== null &&
    event.capacity !== undefined
      ? String(event.capacity)
      : ""
  );
};
// =====================================================
// ETKİNLİK DÜZENLEMEYİ İPTAL ET
// =====================================================
const cancelEditing = () => {
  clearForm();
};
  // =====================================================
// ETKİNLİK GÜNCELLE
// =====================================================
const updateEvent = async () => {
  if (!editingId) {
 toast({
  title: "Hata",
  description: "Güncellenecek bir etkinlik seçilmedi.",
  variant: "destructive",
});
    return;
  }
  if (updating) {
    return;
  }
  const trimmedTitle = title.trim();
  const trimmedDescription =
    description.trim();
  const trimmedStartsAt =
    startsAt.trim();
  const trimmedEndsAt =
    endsAt.trim();
  const trimmedLocation =
    location.trim();
  if (!trimmedTitle) {
   toast({
  title: "Eksik bilgi",
  description:
    error.message ||
    "Etkinlik adı boş bırakılamaz",
  variant: "destructive",
});
    return;
  }
  if (!trimmedStartsAt) {
    toast({
  title: "Eksik bilgi",
  description:
    error.message ||
    "Başlangıç zamanı boş bırakılamaz",
  variant: "destructive",
});
    return;
  }
  let numericCapacity = null;
  if (capacity.trim() !== "") {
    numericCapacity = Number(
      capacity.trim()
    );
    if (
      !Number.isFinite(numericCapacity) ||
      numericCapacity < 0
    ) {
      toast({
  title: "Geçersiz kapasite",
  description:
    error.message ||
    "Kapasite 0 veya daha büyük bir sayı olmalıdır",
  variant: "destructive",
});
      return;
    }
  }
  const convertedStartsAt =
    convertTurkishDateToISO(
      trimmedStartsAt
    );
  const convertedEndsAt =
    trimmedEndsAt
      ? convertTurkishDateToISO(
          trimmedEndsAt
        )
      : null;
  if (!convertedStartsAt) {
    toast({
  title: "Geçersiz tarih",
  description:
    error.message ||
    "Başlagıç tarihi geçerli bir formatta değil.",
  variant: "destructive",
});
    return;
  }
  const eventData = {
    title: trimmedTitle,
    description:
      trimmedDescription || null,
    startsAt:
      convertedStartsAt,
    endsAt:
      convertedEndsAt,
    location:
      trimmedLocation || null,
    capacity:
      numericCapacity,
    status: "published",
  };
  console.log(
    "================================="
  );
  console.log(
    "ETKİNLİK GÜNCELLEME BAŞLADI"
  );
  console.log(
    "CLUB ID:",
    String(access.club.id)
  );
  console.log(
    "EVENT ID:",
    String(editingId)
  );
  console.log(
    "GÖNDERİLEN VERİ:",
    eventData
  );
  console.log(
    "================================="
  );
  try {
    setUpdating(true);
    const response =
      await apiRequest(
        `/clubs/${String(
          access.club.id
        )}/events/${String(
          editingId
        )}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body:
            JSON.stringify(
              eventData
            ),
        }
      );
    console.log(
      "GÜNCELLEME RESPONSE:",
      response
    );
    if (!response) {
      throw new Error(
        "Sunucudan boş cevap geldi."
      );
    }
    if (response.event) {
      setEvents(
        (currentEvents) =>
          currentEvents.map(
            (item) =>
              String(item.id) ===
              String(editingId)
                ? response.event
                : item
          )
      );
    } else {
      await loadEvents();
    }
    clearForm();
 toast({
  title: "Etkinlik güncellendi ✨",
  description: "Etkinlik başarıyla güncellendi.",
});
  } catch (error) {
    console.error(
      "ETKİNLİK GÜNCELLEME HATASI:",
      error
    );
   toast({
  title: "Güncelleme başarısız",
  description:
    error.message ||
    "Etkinlik güncellenirken bir hata oluştu",
  variant: "destructive",
});
  } finally {
    setUpdating(false);
  }
};
  // =====================================================
  // ETKİNLİK SİL
  // =====================================================
  const deleteEvent = (event) => {
    setDeleteTarget(event);
  };
  const confirmDeleteEvent =
    async () => {
      if (!deleteTarget || deleting) {
        return;
      }
      try {
        setDeleting(true);
        await apiRequest(
          `/clubs/${access.club.id}/events/${deleteTarget.id}`,
          {
            method: "DELETE",
          }
        );
        setEvents((current) =>
          current.filter(
            (item) =>
              item.id !==
              deleteTarget.id
          )
        );
        if (
          editingId ===
          deleteTarget.id
        ) {
          clearForm();
        }
        setDeleteTarget(null);
toast({
  title: "Etkinlik silindi 🗑️",
  description: "Etkinlik başarıyla silindi.",
});
      } catch (error) {
        console.error(
          "ETKİNLİK SİLME HATASI:",
          error
        );
        toast({
  title: "Silme BAŞARISIZ",
  description:
    error.message ||
    "Etkinlik silinemedi",
  variant: "destructive",
});
      } finally {
        setDeleting(false);
      }
    };
  // =====================================================
  // TEKLİ KATILIM İSTEĞİ
  // =====================================================
  const processRequest = async (
    request,
    status
  ) => {
    if (requestProcessing) {
      return;
    }
    try {
      setRequestProcessing(true);
      await apiRequest(
        `/clubs/${access.club.id}/event-requests/${request.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
          }),
        }
      );
      setEventRequests(
        (current) =>
          current.filter(
            (item) =>
              item.id !==
              request.id
          )
      );
      setSelectedRequestIds(
        (current) =>
          current.filter(
            (id) =>
              id !== request.id
          )
      );
        Alert.alert(
        status === "approved"
          ? "Katılım onaylandı"
          : "Katılım reddedildi",
        `${request.first_name} ${request.last_name} için işlem tamamlandı.`
      );
    } catch (error) {
      console.error(
        "KATILIM İŞLEMİ HATASI:",
        error
      );

      Alert.alert(
        "İşlem başarısız",
        error.message ||
          "Katılım isteği güncellenemedi."
      );
    } finally {
      setRequestProcessing(false);
    }
  };

  // =====================================================
  // İSTEK SEÇ
  // =====================================================

  const toggleRequestSelection =
    (requestId) => {
      setSelectedRequestIds(
        (current) => {
          if (
            current.includes(
              requestId
            )
          ) {
            return current.filter(
              (id) =>
                id !== requestId
            );
          }

          return [
            ...current,
            requestId,
          ];
        }
      );
    };

  // =====================================================
  // TOPLU ONAY / RED
  // =====================================================

  const processSelectedRequests =
    async (status) => {
      if (
        selectedRequestIds.length ===
          0 ||
        requestProcessing
      ) {
        return;
      }

      const idsToProcess = [
        ...selectedRequestIds,
      ];

      try {
        setRequestProcessing(true);

        await apiRequest(
          `/clubs/${access.club.id}/event-requests/batch`,
          {
            method: "PATCH",
            body: JSON.stringify({
              attendanceIds:
                idsToProcess,
              status,
            }),
          }
        );

        setEventRequests(
          (current) =>
            current.filter(
              (request) =>
                !idsToProcess.includes(
                  request.id
                )
            )
        );

        setSelectedRequestIds([]);

      

        Alert.alert(
          "İşlem tamamlandı",
          `${idsToProcess.length} katılım isteği ${
            status === "approved"
              ? "onaylandı."
              : "reddedildi."
          }`
        );
      } catch (error) {
        console.error(
          "TOPLU İŞLEM HATASI:",
          error
        );
        toast({
  title: "Toplu İşlem başarısız",
  description:
    error.message ||
    "Seçilen katılım istekleri güncellenemedi",
  variant: "destructive",
});
      } finally {
        setRequestProcessing(false);
      }
    };

  // =====================================================
  // ETKİNLİK EKRANI
  // =====================================================

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safeArea}
      >
        <ScrollView
  contentContainerStyle={
    styles.scroll
  }
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={
    false
  }
>
          <View
            style={styles.content}
          >
            <Text
              style={styles.pageIcon}
            >
              📅
            </Text>

            <Text
              style={styles.pageTitle}
            >
              Etkinlik Yönetimi
            </Text>

            <Text
              style={styles.pageSubtitle}
            >
              Kulübünüzün etkinliklerini
              oluşturun ve yönetin.
            </Text>

            {/* ETKİNLİK OLUŞTURMA */}

            <AuthCard
              style={
                styles.announcementCard
              }
            >
              <View
                style={styles.clubHeader}
              >
                <View
                  style={styles.clubIcon}
                >
                  <Text
                    style={
                      styles.clubIconText
                    }
                  >
                    ⌘
                  </Text>
                </View>

                <View
                  style={styles.clubInfo}
                >
                  <Text
                    style={styles.clubLabel}
                  >
                    ETKİNLİĞİ DÜZENLEYEN
                    KULÜP
                  </Text>

                  <Text
                    style={styles.clubName}
                  >
                    {access.club.name}
                  </Text>
                </View>
              </View>

              <Text
                style={styles.inputLabel}
              >
                Etkinlik Adı
              </Text>

              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Örn. Bahar Dönemi Tanışma Toplantısı"
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                style={
                  styles.formInput
                }
              />

              <Text
                style={styles.inputLabel}
              >
                Açıklama
              </Text>

              <TextInput
                value={description}
                onChangeText={
                  setDescription
                }
                placeholder="Etkinlik hakkında bilgi..."
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                multiline
                textAlignVertical="top"
                style={
                  styles.descriptionInput
                }
              />

              <Text
                style={styles.inputLabel}
              >
                Başlangıç
              </Text>

              <TextInput
                value={startsAt}
                onChangeText={
                  setStartsAt
                }
                placeholder="2026-08-20 18:00"
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                style={
                  styles.formInput
                }
              />

              <Text
                style={styles.inputHint}
              >
                Örnek:
                2026-08-20 18:00
              </Text>

              <Text
                style={styles.inputLabel}
              >
                Bitiş
              </Text>

              <TextInput
                value={endsAt}
                onChangeText={
                  setEndsAt
                }
                placeholder="2026-08-20 20:00"
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                style={
                  styles.formInput
                }
              />

              <Text
                style={styles.inputHint}
              >
                İsteğe bağlı.
              </Text>

              <Text
                style={styles.inputLabel}
              >
                Konum
              </Text>

              <TextInput
                value={location}
                onChangeText={
                  setLocation
                }
                placeholder="Örn. Üniversite konferans salonu"
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                style={
                  styles.formInput
                }
              />

              <Text
                style={styles.inputLabel}
              >
                Kapasite
              </Text>

              <TextInput
                value={capacity}
                onChangeText={
                  setCapacity
                }
                placeholder="Örn. 100"
                placeholderTextColor={
                  colors.inputPlaceholder
                }
                keyboardType="numeric"
                style={
                  styles.formInput
                }
              />
<Pressable
  disabled={publishing}
  onPress={() => {
    console.log("🔵 ETKİNLİK YAYINLA BUTONUNA BASILDI");

    if (publishing) {
      console.log("⚠️ ETKİNLİK ZATEN YAYINLANIYOR");
      return;
    }

    publishEvent();
  }}
  style={[
    styles.publishButton,
    {
      opacity: publishing ? 0.65 : 1,
      marginTop: 20,
      borderRadius: 17,
      overflow: "hidden",
    },
  ]}
>
  <View
    style={{
      height: 58,
      borderRadius: 17,
      backgroundColor: colors.blue,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
    }}
  >
    <Text
      style={{
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "800",
      }}
    >
      {publishing
        ? "Yayınlanıyor..."
        : "Etkinliği Yayınla"}
    </Text>

    <Text
      style={{
        color: "#FFFFFF",
        fontSize: 21,
        fontWeight: "500",
        marginLeft: 10,
      }}
    >
      →
    </Text>
  </View>
</Pressable>
            </AuthCard>

            {/* =================================================
                KATILIM YÖNETİMİ
            ================================================= */}
{/* =================================================
    KATILIM YÖNETİMİ
================================================= */}

<Text
  style={styles.sectionTitle}
>
  Katılım İstekleri
</Text>

{requestsLoading ? (
  <AuthCard
    style={styles.emptyCard}
  >
    <Text
      style={styles.emptyText}
    >
      Katılım istekleri yükleniyor...
    </Text>
  </AuthCard>
) : eventRequests.length === 0 ? (
  <AuthCard
    style={styles.emptyCard}
  >
    <Text
      style={styles.emptyIcon}
    >
      👥
    </Text>

    <Text
      style={styles.emptyTitle}
    >
      Bekleyen katılım isteği yok
    </Text>

    <Text
      style={styles.emptyText}
    >
      Öğrencilerin etkinliklere yaptığı
      katılım istekleri burada görünecek.
    </Text>
  </AuthCard>
) : (
  <>
    {/* TOPLU İŞLEM BUTONLARI */}

    {selectedRequestIds.length > 0 && (
      <AuthCard
        style={styles.announcementCard}
      >
        <Text
          style={styles.inputLabel}
        >
          {selectedRequestIds.length} öğrenci seçildi
        </Text>

        <View
          style={styles.actionRow}
        >
          <View
            style={styles.actionButton}
          >
            <GradientButton
              title={
                requestProcessing
                  ? "İşleniyor..."
                  : "Seçilenleri Onayla"
              }
              onPress={() =>
                processSelectedRequests(
                  "approved"
                )
              }
              disabled={
                requestProcessing
              }
            />
          </View>

          <View
            style={styles.actionButton}
          >
            <GradientButton
              title={
                requestProcessing
                  ? "İşleniyor..."
                  : "Seçilenleri Reddet"
              }
              onPress={() =>
                processSelectedRequests(
                  "rejected"
                )
              }
              disabled={
                requestProcessing
              }
            />
          </View>
        </View>
      </AuthCard>
    )}

    {/* KATILIM İSTEKLERİ */}

    {eventRequests.map(
      (request) => {
        const isSelected =
          selectedRequestIds.includes(
            request.id
          );

        return (
          <AuthCard
            key={request.id}
            style={styles.announcementItem}
          >
            <View
              style={
                styles.announcementHeader
              }
            >
              {/* SEÇİM ALANI */}

              <TouchableOpacity
                onPress={() =>
                  toggleRequestSelection(
                    request.id
                  )
                }
                disabled={
                  requestProcessing
                }
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  borderWidth: 2,
                  borderColor:
                    isSelected
                      ? colors.primary
                      : "#B8B8C8",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                  backgroundColor:
                    isSelected
                      ? colors.primary
                      : "transparent",
                }}
              >
                {isSelected && (
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontWeight: "800",
                    }}
                  >
                    ✓
                  </Text>
                )}
              </TouchableOpacity>

              {/* ÖĞRENCİ BİLGİLERİ */}

              <View
                style={
                  styles.announcementHeaderInfo
                }
              >
                <Text
                  style={
                    styles.announcementClubName
                  }
                >
                  {request.first_name}{" "}
                  {request.last_name}
                </Text>

                <Text
                  style={
                    styles.announcementDate
                  }
                >
                  {request.email ||
                    "E-posta bilgisi yok"}
                </Text>
              </View>
            </View>

            {/* ETKİNLİK BİLGİSİ */}

            <Text
              style={
                styles.eventDetail
              }
            >
              📅{" "}
              {request.event_title ||
                request.title ||
                "Etkinlik"}
            </Text>

            {request.starts_at && (
              <Text
                style={
                  styles.eventDetail
                }
              >
                🕐{" "}
                {new Date(
                  request.starts_at
                ).toLocaleString(
                  "tr-TR"
                )}
              </Text>
            )}

            {/* TEKİL İŞLEMLER */}

            <View
              style={
                styles.actionRow
              }
            >
              <View
                style={
                  styles.actionButton
                }
              >
                <GradientButton
                  title="Onayla"
                  onPress={() =>
                    processRequest(
                      request,
                      "approved"
                    )
                  }
                  disabled={
                    requestProcessing
                  }
                />
              </View>

              <View
                style={
                  styles.actionButton
                }
              >
                <GradientButton
                  title="Reddet"
                  onPress={() =>
                    processRequest(
                      request,
                      "rejected"
                    )
                  }
                  disabled={
                    requestProcessing
                  }
                />
              </View>
            </View>
          </AuthCard>
        );
      }
    )}
  </>
)}
      

              

            {/* =================================================
                ETKİNLİKLER
            ================================================= */}

            <Text
              style={styles.sectionTitle}
            >
              Etkinlikler
            </Text>

            {loading ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Etkinlikler yükleniyor...
                </Text>
              </AuthCard>
            ) : events.length ===
              0 ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyIcon
                  }
                >
                  📅
                </Text>

                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  Henüz etkinlik yok
                </Text>

                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Yayınladığınız etkinlikler
                  burada görünecek.
                </Text>
              </AuthCard>
            ) : (
              events.map(
                (event) => (
                  <AuthCard
                    key={event.id}
                    style={
                      styles.announcementItem
                    }
                  >
                    <View
                      style={
                        styles.announcementHeader
                      }
                    >
                      <View
                        style={
                          styles.smallClubIcon
                        }
                      >
                        <Text
                          style={
                            styles.smallClubIconText
                          }
                        >
                          📅
                        </Text>
                      </View>

                      <View
                        style={
                          styles.announcementHeaderInfo
                        }
                      >
                        <Text
                          style={
                            styles.announcementClubName
                          }
                        >
                          {event.title}
                        </Text>

                        <Text
                          style={
                            styles.announcementDate
                          }
                        >
                          {event.starts_at
                            ? new Date(
                                event.starts_at
                              ).toLocaleString(
                                "tr-TR"
                              )
                            : "Tarih belirtilmemiş"}
                        </Text>
                      </View>
                    </View>

                    {event.description && (
                      <Text
                        style={
                          styles.announcementBody
                        }
                      >
                        {
                          event.description
                        }
                      </Text>
                    )}

                    {event.location && (
                      <Text
                        style={
                          styles.eventDetail
                        }
                      >
                        📍{" "}
                        {
                          event.location
                        }
                      </Text>
                    )}

                    {event.capacity !==
                      null &&
                      event.capacity !==
                        undefined && (
                        <Text
                          style={
                            styles.eventDetail
                          }
                        >
                          👥 Kapasite:{" "}
                          {
                            event.capacity
                          }
                        </Text>
                      )}

                    <View
                      style={
                        styles.actionRow
                      }
                    >
                      <View
                        style={
                          styles.actionButton
                        }
                      >
                        <GradientButton
                          title="Güncelle"
                          onPress={() =>
                            startEditing(
                              event
                            )
                          }
                        />
                      </View>

                      <View
                        style={
                          styles.actionButton
                        }
                      >
                        <GradientButton
                          title="Sil"
                          onPress={() =>
                            deleteEvent(
                              event
                            )
                          }
                        />
                      </View>
                    </View>
                  </AuthCard>
                )
              )
            )}

            <GradientButton
              title="Panele Dön"
              onPress={() =>
                navigation.goBack()
              }
              style={
                styles.backButton
              }
            />
          </View>
        </ScrollView>

        {/* =================================================
            ETKİNLİK GÜNCELLEME KARTI
        ================================================= */}
        <Modal
          visible={!!editingId}
          transparent
          animationType="fade"
          onRequestClose={cancelEditing}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.72)",
              justifyContent: "center",
              paddingHorizontal: 20,
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: 620,
                maxHeight: "90%",
                alignSelf: "center",
                backgroundColor: "#151A3A",
                borderRadius: 24,
                padding: 22,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.14)",
              }}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={{ color: "#FFFFFF", fontSize: 23, fontWeight: "800", marginBottom: 6 }}>
                  Etkinliği Güncelle
                </Text>

                <Text style={{ color: "#AEB6D9", fontSize: 14, marginBottom: 20 }}>
                  Seçtiğiniz etkinliğin bilgilerini düzenleyin.
                </Text>

                <Text style={styles.inputLabel}>Etkinlik Adı</Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Etkinlik adı"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={styles.formInput}
                />

                <Text style={styles.inputLabel}>Açıklama</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Etkinlik açıklaması"
                  placeholderTextColor={colors.inputPlaceholder}
                  multiline
                  textAlignVertical="top"
                  style={styles.descriptionInput}
                />

                <Text style={styles.inputLabel}>Başlangıç</Text>
                <TextInput
                  value={startsAt}
                  onChangeText={setStartsAt}
                  placeholder="2026-08-20 18:00"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={styles.formInput}
                />

                <Text style={styles.inputHint}>Örnek: 2026-08-20 18:00</Text>

                <Text style={styles.inputLabel}>Bitiş</Text>
                <TextInput
                  value={endsAt}
                  onChangeText={setEndsAt}
                  placeholder="2026-08-20 20:00"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={styles.formInput}
                />

                <Text style={styles.inputHint}>İsteğe bağlı.</Text>

                <Text style={styles.inputLabel}>Konum</Text>
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  placeholder="Etkinlik konumu"
                  placeholderTextColor={colors.inputPlaceholder}
                  style={styles.formInput}
                />

                <Text style={styles.inputLabel}>Kapasite</Text>
                <TextInput
                  value={capacity}
                  onChangeText={setCapacity}
                  placeholder="Örn. 100"
                  placeholderTextColor={colors.inputPlaceholder}
                  keyboardType="numeric"
                  style={styles.formInput}
                />

                <View style={{ marginTop: 18 }}>
                  <GradientButton
                    title={updating ? "Güncelleniyor..." : "Değişiklikleri Kaydet"}
                    onPress={() => {
                      console.log("🔵 GÜNCELLEME KARTI BUTONUNA BASILDI");
                      updateEvent();
                    }}
                    disabled={updating}
                    style={styles.publishButton}
                  />
                </View>

                <View style={{ marginTop: 10 }}>
                  <GradientButton
                    title="Vazgeç"
                    onPress={cancelEditing}
                    disabled={updating}
                    style={styles.backButton}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

<PresidentQuickAccess
  navigation={navigation}
  access={access}
  activeKey="events"
/>
        {/* =================================================
            ETKİNLİK SİLME
        ================================================= */}

        {deleteTarget && (
          <View
            style={
              styles.deleteOverlay
            }
          >
            <View
              style={
                styles.deleteModal
              }
            >
              <Text
                style={
                  styles.deleteIcon
                }
              >
                ⚠️
              </Text>

              <Text
                style={
                  styles.deleteTitle
                }
              >
                Etkinliği Sil
              </Text>

              <Text
                style={
                  styles.deleteText
                }
              >
                Bu etkinliği silmek
                istediğinize emin
                misiniz?
              </Text>

              <View
                style={
                  styles.deleteButtons
                }
              >
                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title="Vazgeç"
                    onPress={() =>
                      setDeleteTarget(
                        null
                      )
                    }
                    disabled={deleting}
                  />
                </View>

                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title={
                      deleting
                        ? "Siliniyor..."
                        : "Sil"
                    }
                    onPress={
                      confirmDeleteEvent
                    }
                    disabled={deleting}
                  />
                </View>
              </View>
            </View>
          </View>
        )}
      
      </SafeAreaView>
    </AuthBackground>);
}

/* =====================================================
   KULÜP BİLGİLERİ
===================================================== */

function ClubInformationManagement({
  access,
  navigation,
}) {
  const [club, setClub] = useState(
    access?.club || null
  );

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] =
    useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    email: "",
    phone: "",
    meeting_schedule: "",
    location: "",
  });

  // =====================================================
  // KULÜP BİLGİLERİNİ GETİR
  // =====================================================

  const loadClub = async () => {
    try {
      setLoading(true);

      const response = await apiRequest(
        `/clubs/${access.club.id}`
      );

      const loadedClub =
        response?.club || access.club;

      setClub(loadedClub);

      setForm({
        name: loadedClub?.name || "",
        description:
          loadedClub?.description || "",
        email: loadedClub?.email || "",
        phone: loadedClub?.phone || "",
        meeting_schedule:
          loadedClub?.meeting_schedule || "",
        location:
          loadedClub?.location || "",
      });
    } catch (error) {
      console.error(
        "KULÜP BİLGİLERİ ALINAMADI:",
        error
      );
      toast({
  title: "Kulüp bilgileri alınamadı",
  description:
    error.message ||
    "Kulüp bilgileri yüklenirken bir hata oluştu",
  variant: "destructive",
});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClub();
  }, [access.club.id]);

  // =====================================================
  // FORM DEĞİŞİKLİĞİ
  // =====================================================

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // =====================================================
  // GÜNCELLEME MODUNU AÇ
  // =====================================================

  const startEditing = () => {
    setEditing(true); };

  // =====================================================
  // GÜNCELLEMEYİ İPTAL ET
  // =====================================================

  const cancelEditing = () => {
    setEditing(false);

    setForm({
      name: club?.name || "",
      description:
        club?.description || "",
      email: club?.email || "",
      phone: club?.phone || "",
      meeting_schedule:
        club?.meeting_schedule || "",
      location:
        club?.location || "",
    });
  };

  // =====================================================
  // KULÜP BİLGİLERİNİ GÜNCELLE
  // =====================================================

  const saveClub = async () => {
    if (saving) return;

    if (!form.name.trim()) {
     toast({
  title: "Kulüp adı gereklı",
  description:
    error.message ||
    "Lütfen bir kulüp adı giriniz",
  variant: "destructive",
});
      return;
    }

    try {
      setSaving(true);

      const response = await apiRequest(
        `/clubs/${access.club.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name: form.name.trim(),
            description:
              form.description.trim(),
            email:
              form.email.trim(),
            phone:
              form.phone.trim(),
            meetingSchedule:
              form.meeting_schedule.trim(),
            location:
              form.location.trim(),
          }),
        }
      );

      const updatedClub =
        response?.club;

      if (updatedClub) {
        setClub((current) => ({
          ...current,
          ...updatedClub,
        }));
      }

      setEditing(false);
      toast({
  title: "Bilgiler güncellendi",
  description:
    error.message ||
    "Kulüp bilgileri başarıyla güncellendi",
  variant: "destructive",
});
    } catch (error) {
      console.error(
        "KULÜP GÜNCELLEME HATASI:",
        error
      );
      toast({
  title: "Güncelleme başarısız",
  description:
    error.message ||
    "Kulüp bilgileri güncellenmedi",
  variant: "destructive",
});
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // KULÜBÜ SİLME ONAYI
  // =====================================================

  const openDeleteModal = () => {
    setDeleteModalVisible(true);
  };

  const cancelDelete = () => {
    if (deleting) return;

    setDeleteModalVisible(false);
  };

  // =====================================================
  // KULÜBÜ TAMAMEN SİL
  // =====================================================

  const confirmDeleteClub = async () => {
    if (deleting) return;

    try {
      setDeleting(true);

      await apiRequest(
        `/clubs/${access.club.id}`,
        {
          method: "DELETE",
        }
      );

      setDeleteModalVisible(false);

      navigation.navigate("Home");
    } catch (error) {
      console.error(
        "KULÜP SİLME HATASI:",
        error
      );
      toast({
  title: "Kulüp silinemedi",
  description:
    error.message ||
    "Kulüp silinirken bir hata oluştu.",
  variant: "destructive",
});
    } finally {
      setDeleting(false);
    }
  };

  // =====================================================
  // YÜKLENİYOR
  // =====================================================

  if (loading) {
    return (
      <AuthBackground>
        <StatusBar style="light" />

        <SafeAreaView
          style={styles.safeArea}
        >
          <View
            style={styles.content}
          >
            <AuthCard
              style={styles.emptyCard}
            >
              <Text
                style={styles.emptyIcon}
              >
                ⚙️
              </Text>

              <Text
                style={styles.emptyTitle}
              >
                Kulüp bilgileri yükleniyor...
              </Text>
            </AuthCard>
          </View>
        </SafeAreaView>
      </AuthBackground>
    );
  }

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safeArea}
      >
        <ScrollView
          contentContainerStyle={
            styles.scroll
          }
          showsVerticalScrollIndicator={
            false
          }
        >
          <View
            style={styles.content}
          >
            <Text
              style={styles.pageIcon}
            >
              ⚙️
            </Text>

            <Text
              style={styles.pageTitle}
            >
              Kulüp Bilgileri
            </Text>

            <Text
              style={styles.pageSubtitle}
            >
              Kulübünüzün bilgilerini görüntüleyin
              ve güncelleyin.
            </Text>
<GradientButton
  title="← Panele Dön"
  onPress={() => navigation.goBack()}
  style={styles.clubInfoBackButton}
/>
            {/* =================================================
                TEMEL KULÜP BİLGİLERİ
            ================================================= */}

            <AuthCard
              style={styles.clubInfoCard}
            >
              <View
                style={styles.clubInfoHeader}
              >
                <View
                  style={styles.clubInfoIcon}
                >
                  <Text
                    style={
                      styles.clubInfoIconText
                    }
                  >
                    🏫
                  </Text>
                </View>

                <View
                  style={
                    styles.clubInfoHeaderText
                  }
                >
                  <Text
                    style={
                      styles.clubInfoSmallTitle
                    }
                  >
                    KULÜP
                  </Text>

                  <Text
                    style={styles.clubInfoName}
                  >
                    {club?.name}
                  </Text>
                </View>
              </View>

              {/* KURULUŞ TARİHİ */}

              <View
                style={
                  styles.clubDetailRow
                }
              >
                <Text
                  style={
                    styles.clubDetailLabel
                  }
                >
                  📅 Kuruluş Tarihi
                </Text>

                <Text
                  style={
                    styles.clubDetailValue
                  }
                >
                  {club?.created_at
                    ? new Date(
                        club.created_at
                      ).toLocaleDateString(
                        "tr-TR"
                      )
                    : "—"}
                </Text>
              </View>

              {/* AKTİF ÜYE SAYISI */}

              <View
                style={
                  styles.clubDetailRow
                }
              >
                <Text
                  style={
                    styles.clubDetailLabel
                  }
                >
                  👥 Aktif Üye Sayısı
                </Text>

                <Text
                  style={
                    styles.clubDetailValue
                  }
                >
                  {club?.member_count ?? 0}
                </Text>
              </View>
            </AuthCard>

            
          {/* =================================================
    KULÜP BAŞKANI
================================================= */}

<Text style={styles.sectionTitle}>
  Kulüp Başkanı
</Text>

<View style={styles.presidentCard}>
  <View style={styles.presidentHeader}>
    
    <View style={styles.presidentAvatar}>
      <Text style={styles.presidentAvatarText}>
        {(club?.president_first_name?.charAt(0) || "K") +
          (club?.president_last_name?.charAt(0) || "B")}
      </Text>
    </View>

    <View style={styles.presidentMainInfo}>
      <Text style={styles.presidentName}>
        {club?.president_first_name || "Kulüp"}{" "}
        {club?.president_last_name || "Başkanı"}
      </Text>

      <Text style={styles.presidentRole}>
        Kulüp Başkanı
      </Text>
    </View>

  </View>

  <View style={styles.presidentDivider} />

  <View style={styles.presidentInfoRow}>
    <Text style={styles.presidentInfoIcon}>
      📧
    </Text>

    <View style={styles.presidentInfoContent}>
      <Text style={styles.presidentInfoLabel}>
        E-posta
      </Text>

      <Text style={styles.presidentInfoValue}>
        {club?.president_email || "Bilgi bulunmuyor"}
      </Text>
    </View>
  </View>

  <View style={styles.presidentInfoRow}>
    <Text style={styles.presidentInfoIcon}>
      📞
    </Text>

    <View style={styles.presidentInfoContent}>
      <Text style={styles.presidentInfoLabel}>
        Telefon
      </Text>

      <Text style={styles.presidentInfoValue}>
        {club?.president_phone || "Bilgi bulunmuyor"}
      </Text>
    </View>
  </View>

  <View style={styles.presidentInfoRow}>
    <Text style={styles.presidentInfoIcon}>
      🎓
    </Text>

    <View style={styles.presidentInfoContent}>
      <Text style={styles.presidentInfoLabel}>
        Okul
      </Text>

      <Text style={styles.presidentInfoValue}>
        {club?.president_school || "Bilgi bulunmuyor"}
      </Text>
    </View>
  </View>
</View>


            <Text
              style={styles.sectionTitle}
            >
              Kulüp Bilgilerini Güncelle
            </Text>

            <AuthCard
              style={styles.clubInfoCard}
            >
              {editing ? (
                <>
                  <Text
                    style={styles.inputLabel}
                  >
                    Kulüp Adı
                  </Text>

                  <TextInput
                    value={form.name}
                    onChangeText={(value) =>
                      updateForm(
                        "name",
                        value
                      )
                    }
                    style={styles.formInput}
                    placeholder="Kulüp adı"
                    placeholderTextColor="#777"
                  />

                  <Text
                    style={styles.inputLabel}
                  >
                    Açıklama
                  </Text>

                  <TextInput
                    value={
                      form.description
                    }
                    onChangeText={(value) =>
                      updateForm(
                        "description",
                        value
                      )
                    }
                    style={
                      styles.descriptionInput
                    }
                    placeholder="Kulüp açıklaması"
                    placeholderTextColor="#777"
                    multiline
                  />

                  <Text
                    style={styles.inputLabel}
                  >
                    E-posta
                  </Text>

                  <TextInput
                    value={form.email}
                    onChangeText={(value) =>
                      updateForm(
                        "email",
                        value
                      )
                    }
                    style={styles.formInput}
                    placeholder="Kulüp e-postası"
                    placeholderTextColor="#777"
                    keyboardType="email-address"
                  />

                  <Text
                    style={styles.inputLabel}
                  >
                    Telefon
                  </Text>

                  <TextInput
                    value={form.phone}
                    onChangeText={(value) =>
                      updateForm(
                        "phone",
                        value
                      )
                    }
                    style={styles.formInput}
                    placeholder="Telefon"
                    placeholderTextColor="#777"
                    keyboardType="phone-pad"
                  />

                  <Text
                    style={styles.inputLabel}
                  >
                    Toplantı Bilgisi
                  </Text>

                  <TextInput
                    value={
                      form.meeting_schedule
                    }
                    onChangeText={(value) =>
                      updateForm(
                        "meeting_schedule",
                        value
                      )
                    }
                    style={styles.formInput}
                    placeholder="Örn: Her Salı 18:00"
                    placeholderTextColor="#777"
                  />

                  <Text
                    style={styles.inputLabel}
                  >
                    Konum
                  </Text>

                  <TextInput
                    value={form.location}
                    onChangeText={(value) =>
                      updateForm(
                        "location",
                        value
                      )
                    }
                    style={styles.formInput}
                    placeholder="Kulüp konumu"
                    placeholderTextColor="#777"
                  />

                  <GradientButton
                    title={
                      saving
                        ? "Kaydediliyor..."
                        : "Değişiklikleri Kaydet"
                    }
                    onPress={saveClub}
                    disabled={saving}
                    style={
                      styles.publishButton
                    }
                  />

                  <TouchableOpacity
                    onPress={cancelEditing}
                    disabled={saving}
                    style={
                      styles.cancelEditButton
                    }
                  >
                    <Text
                      style={
                        styles.cancelEditText
                      }
                    >
                      Vazgeç
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text
                    style={
                      styles.clubDescription
                    }
                  >
                    {club?.description ||
                      "Kulüp açıklaması eklenmemiş."}
                  </Text>

                  <Text
                    style={
                      styles.clubContactText
                    }
                  >
                    📧 {club?.email || "—"}
                  </Text>

                  <Text
                    style={
                      styles.clubContactText
                    }
                  >
                    📞 {club?.phone || "—"}
                  </Text>

                  <Text
                    style={
                      styles.clubContactText
                    }
                  >
                    📍 {club?.location || "—"}
                  </Text>

                  <Text
                    style={
                      styles.clubContactText
                    }
                  >
                    🕐{" "}
                    {club?.meeting_schedule ||
                      "Toplantı bilgisi eklenmemiş."}
                  </Text>

                  <GradientButton
                    title="Güncelle"
                    onPress={startEditing}
                    style={
                      styles.publishButton
                    }
                  />
                </>
              )}
            </AuthCard>

            {/* =================================================
                TEHLİKELİ ALAN
            ================================================= */}

            <View
              style={
                styles.dangerZone
              }
            >
              <Text
                style={
                  styles.dangerTitle
                }
              >
                Tehlikeli Alan
              </Text>

              <Text
                style={
                  styles.dangerText
                }
              >
                Kulübü tamamen silmek, kulübe ait
                üyelikleri, duyuruları ve etkinlikleri
                de kaldırabilir. Bu işlem geri alınamaz.
              </Text>

              <TouchableOpacity
                onPress={openDeleteModal}
                disabled={deleting}
                style={
                  styles.deleteClubButton
                }
              >
                <Text
                  style={
                    styles.deleteClubButtonText
                  }
                >
                  🗑️ Kulübü Tamamen Sil
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* =================================================
            KULÜP SİLME ONAY MODALI
        ================================================= */}

        {deleteModalVisible && (
          <View
            style={
              styles.deleteOverlay
            }
          >
            <AuthCard
              style={
                styles.deleteModal
              }
            >
              <Text
                style={
                  styles.deleteIcon
                }
              >
                ⚠️
              </Text>

              <Text
                style={
                  styles.deleteTitle
                }
              >
                Kulübü Tamamen Sil
              </Text>

              <Text
                style={
                  styles.deleteText
                }
              >
                "{club?.name}" kulübünü tamamen
                silmek istediğinize emin misiniz?
                {"\n\n"}
                Bu işlem geri alınamaz.
              </Text>

              <View
                style={
                  styles.deleteButtons
                }
              >
                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title="Vazgeç"
                    onPress={cancelDelete}
                    disabled={deleting}
                  />
                </View>

                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title={
                      deleting
                        ? "Siliniyor..."
                        : "Evet, Kulübü Sil"
                    }
                    onPress={
                      confirmDeleteClub
                    }
                    disabled={deleting}
                  />
                </View>
              </View>
            </AuthCard>
          </View>
        )}
        <PresidentQuickAccess
          navigation={navigation}
          access={access}
          activeKey="club"
        />
      </SafeAreaView>
    </AuthBackground>
  );
}

/* =====================================================
   ÜYE YÖNETİMİ
===================================================== */

function MemberManagement({
  access,
  navigation,
}) {
  const [members, setMembers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [selectedMember, setSelectedMember] =
    useState(null);

  const [deletingMemberId, setDeletingMemberId] =
    useState(null);
const [memberDeleteTarget, setMemberDeleteTarget] =
  useState(null);
  const loadMembers = async () => {
    try {
      setLoading(true);

      const response =
        await apiRequest(
          `/clubs/${access.club.id}/members`
        );

      setMembers(
        response?.members || []
      );
    } catch (error) {
      console.error(
        "ÜYELERİ GETİRME HATASI:",
        error
      );
      toast({
  title: "Üyeler alınamadı",
  description:
    error.message ||
    "Kulüp üyeleri yüklenirken bir hata oluştu",
  variant: "destructive",
});
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadMembers();
  }, [access.club.id]);
  // =====================================================
  // ÜYE AKTİFLİĞİ
  // =====================================================
  const calculateMemberStatus = (
    member
  ) => {
    const eventCount =
      Number(
        member.attended_event_count ??
          member.event_count ??
          member.approved_event_count ??
          0
      );
    if (eventCount > 0) {
      return {
        label: "Aktif",
        color: "#A7F3D0",
      };
    }

    return {
      label: "Pasif",
      color: "#FCA5A5",
    };
  };
 // =====================================================
// ÜYE SİLME - ONAY PENCERESİNİ AÇ
// =====================================================
const removeMember = (member) => {
  if (!member || deletingMemberId) {
    return;
  }
  const membershipId = member.membership_id;
  if (!membershipId) {
    console.error(
      "ÜYELİK KİMLİĞİ BULUNAMADI:",
      member
    );
    return;
  }
  // Web uyumlu özel onay penceresi
  setMemberDeleteTarget(member);
};

// =====================================================
// ÜYE SİLME - ONAYLANDI
// =====================================================

const confirmRemoveMember = async () => {
  if (
    !memberDeleteTarget ||
    deletingMemberId
  ) {
    return;
  }

  const member = memberDeleteTarget;
  const membershipId = member.membership_id;

  try {
    setDeletingMemberId(membershipId);

    console.log(
      "================================="
    );
    console.log(
      "ÜYE SİLME BAŞLADI"
    );
    console.log(
      "CLUB ID:",
      access.club.id
    );
    console.log(
      "MEMBERSHIP ID:",
      membershipId
    );

    const result = await apiRequest(
      `/clubs/${access.club.id}/members/${membershipId}`,
      {
        method: "DELETE",
      }
    );

    console.log(
      "ÜYE SİLME CEVABI:",
      result
    );

    // Üyeyi ekrandaki listeden kaldır
    setMembers((current) =>
      current.filter(
        (item) =>
          item.membership_id !== membershipId
      )
    );

    // Eğer üyenin profil penceresi açıksa kapat
    if (
      selectedMember &&
      selectedMember.membership_id ===
        membershipId
    ) {
      setSelectedMember(null);
    }

    // Silme penceresini kapat
    setMemberDeleteTarget(null);

    console.log(
      "ÜYE SİLME BAŞARIYLA TAMAMLANDI"
    );
    console.log(
      "================================="
    );
  } catch (error) {
    console.error(
      "ÜYE SİLME HATASI:",
      error
    );
    toast({
  title: "Silme başarısız",
  description:
    error.message ||
    "Üye kulüpten çıkarılamadı",
  variant: "destructive",
});
  } finally {
    setDeletingMemberId(null);
  }
};
  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safeArea}
      >
        <ScrollView
          contentContainerStyle={
            styles.scroll
          }
          showsVerticalScrollIndicator={
            false
          }
        >
          <View
            style={styles.content}
          >
            <Text
              style={styles.pageIcon}
            >
              👥
            </Text>

            <Text
              style={styles.pageTitle}
            >
              Üye Yönetimi
            </Text>

            <Text
              style={styles.pageSubtitle}
            >
              Kulübünüzde bulunan üyeleri
              görüntüleyin ve yönetin.
            </Text>
<GradientButton
  title="← Panele Dön"
  onPress={() => navigation.goBack()}
  style={styles.clubInfoBackButton}
/>
            <AuthCard
              style={
                styles.memberSummaryCard
              }
            >
              <Text
                style={
                  styles.memberSummaryTitle
                }
              >
                {access.club.name}
              </Text>

              <Text
                style={
                  styles.memberSummaryCount
                }
              >
                {members.length} üye
              </Text>
            </AuthCard>

            {loading ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Üyeler yükleniyor...
                </Text>
              </AuthCard>
            ) : members.length ===
              0 ? (
              <AuthCard
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyIcon
                  }
                >
                  👤
                </Text>

                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  Henüz üye yok
                </Text>

                <Text
                  style={
                    styles.emptyText
                  }
                >
                  Kulübünüze katılan
                  onaylı üyeler burada
                  görünecek.
                </Text>
              </AuthCard>
            ) : (
              members.map((member) => {
                const memberStatus =
                  calculateMemberStatus(
                    member
                  );

                return (
                  <View
                    key={member.membership_id}
                    style={
                      styles.memberRowWrapper
                    }
                  >
                    <TouchableOpacity
                      activeOpacity={
                        0.8
                      }
                      onPress={() =>
                        setSelectedMember(
                          member
                        )
                      }
                      style={
                        styles.memberTouchable
                      }
                    >
                      <AuthCard
                        style={
                          styles.memberCard
                        }
                      >
                        <View
                          style={
                            styles.memberRow
                          }
                        >
                          <View
                            style={
                              styles.memberAvatar
                            }
                          >
                            <Text
                              style={
                                styles.memberAvatarText
                              }
                            >
                              {(
                                member.first_name?.[0] ||
                                "?"
                              ).toUpperCase()}
                            </Text>
                          </View>

                          <View
                            style={
                              styles.memberInfo
                            }
                          >
                            <Text
                              style={
                                styles.memberName
                              }
                            >
                              {
                                member.first_name
                              }{" "}
                              {
                                member.last_name
                              }
                            </Text>

                            <Text
                              style={
                                styles.memberSchool
                              }
                            >
                              🎓{" "}
                              {
                                member.school ||
                                "Okul bilgisi yok"
                              }
                            </Text>

                            <View
                              style={
                                styles.statusRow
                              }
                            >
                              <Text
                                style={[
                                  styles.statusText,
                                  {
                                    color:
                                      memberStatus.color,
                                  },
                                ]}
                              >
                                ●{" "}
                                {
                                  memberStatus.label
                                }
                              </Text>

                              <Text
                                style={
                                  styles.eventCountText
                                }
                              >
                                {Number(
                                  member.attended_event_count ??
                                    member.event_count ??
                                    member.approved_event_count ??
                                    0
                                )}{" "}
                                etkinlik
                              </Text>
                            </View>
                          </View>

                          <Text
                            style={
                              styles.memberArrow
                            }
                          >
                            ›
                          </Text>
                        </View>
                      </AuthCard>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={
                        0.8
                      }
                      onPress={() =>
                        removeMember(
                          member
                        )
                      }
                     disabled={
  deletingMemberId ===
  member.membership_id
}
                      style={
                        styles.removeMemberButton
                      }
                    >
                      <Text
                        style={
                          styles.removeMemberText
                        }
                      >
                       {deletingMemberId ===
member.membership_id
  ? "Siliniyor..."
  : "Üyeyi Sil"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}

            
          </View>
        </ScrollView>

        {/* =================================================
            ÜYE PROFİLİ
        ================================================= */}

        {selectedMember && (
          <View
            style={
              styles.profileOverlay
            }
          >
            <View
              style={
                styles.profileModal
              }
            >
              <View
                style={
                  styles.profileAvatarLarge
                }
              >
                <Text
                  style={
                    styles.profileAvatarText
                  }
                >
                  {(
                    selectedMember.first_name?.[0] ||
                    "?"
                  ).toUpperCase()}
                </Text>
              </View>

              <Text
                style={
                  styles.profileName
                }
              >
                {
                  selectedMember.first_name
                }{" "}
                {
                  selectedMember.last_name
                }
              </Text>

              <Text
                style={
                  styles.profileStatus
                }
              >
                Kulüp Üyesi
              </Text>

              <View
                style={
                  styles.profileDetails
                }
              >
                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  🎓 Okul:{" "}
                  {
                    selectedMember.school ||
                    "Belirtilmemiş"
                  }
                </Text>

                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  📚 Bölüm:{" "}
                  {
                    selectedMember.department ||
                    selectedMember.department_name ||
                    "Belirtilmemiş"
                  }
                </Text>

                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  📧 E-posta:{" "}
                  {
                    selectedMember.email ||
                    "Belirtilmemiş"
                  }
                </Text>

                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  📱 Telefon:{" "}
                  {
                    selectedMember.phone ||
                    "Belirtilmemiş"
                  }
                </Text>

                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  📅 Katıldığı etkinlik:{" "}
                  {Number(
                    selectedMember.attended_event_count ??
                      selectedMember.event_count ??
                      selectedMember.approved_event_count ??
                      0
                  )}
                </Text>

                <Text
                  style={
                    styles.profileDetail
                  }
                >
                  📊 Durum:{" "}
                  {
                    calculateMemberStatus(
                      selectedMember
                    ).label
                  }
                </Text>
              </View>

              <GradientButton
                title="Kapat"
                onPress={() =>
                  setSelectedMember(
                    null
                  )
                }
              />

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  removeMember(
                    selectedMember
                  )
                }
                style={
                  styles.profileDeleteButton
                }
              >
                <Text
                  style={
                    styles.profileDeleteText
                  }
                >
                  Üyeyi Kulüpten Çıkar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
                {/* =================================================
            ÜYE SİLME ONAY PENCERESİ
        ================================================= */}

        {memberDeleteTarget && (
          <View
            style={
              styles.deleteOverlay
            }
          >
            <View
              style={
                styles.deleteModal
              }
            >
              <Text
                style={
                  styles.deleteIcon
                }
              >
                ⚠️
              </Text>

              <Text
                style={
                  styles.deleteTitle
                }
              >
                Üyeyi Kulüpten Çıkar
              </Text>

              <Text
                style={
                  styles.deleteText
                }
              >
                {memberDeleteTarget.first_name || ""}
                {" "}
                {memberDeleteTarget.last_name || ""}
                {" adlı üyeyi kulüpten çıkarmak istediğinize emin misiniz?"}
              </Text>

              <View
                style={
                  styles.deleteButtons
                }
              >
                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title="Vazgeç"
                    onPress={() =>
                      setMemberDeleteTarget(
                        null
                      )
                    }
                    disabled={
                      !!deletingMemberId
                    }
                  />
                </View>

                <View
                  style={
                    styles.deleteButton
                  }
                >
                  <GradientButton
                    title={
                      deletingMemberId
                        ? "Çıkarılıyor..."
                        : "Üyeyi Çıkar"
                    }
                    onPress={
                      confirmRemoveMember
                    }
                    disabled={
                      !!deletingMemberId
                    }
                  />
                </View>
              </View>
            </View>
          </View>
        )}
        <PresidentQuickAccess
          navigation={navigation}
          access={access}
          activeKey="members"
        />
      </SafeAreaView>
    </AuthBackground>
  );
}

/* =====================================================
   STİLLER
===================================================== */

const styles = StyleSheet.create({
  quickIconAnnouncement: {
  color: "#FFD54A",
},

quickIconEvent: {
  color: "#69B7FF",
},

quickIconMember: {
  color: "#B46CFF",
},

quickIconClub: {
  color: "#B9A7FF",
},
  /* =====================================================
     BAŞKAN PANELİ HIZLI ERİŞİM
  ===================================================== */

  presidentPageLayout: {
    flex: 1,
    minHeight: 0,
  },

  presidentScroll: {
    flex: 1,
  },

  presidentHomeScroll: {
    flexGrow: 1,
    paddingBottom: 18,
  },

  backgroundGlow: {
    borderRadius: 999,
    position: "absolute",
  },

  backgroundGlowTopRight: {
    backgroundColor: "rgba(45,65,155,0.30)",
    height: 300,
    right: -130,
    top: -120,
    width: 300,
  },

  backgroundGlowMiddleRight: {
    backgroundColor: "rgba(54,55,145,0.18)",
    height: 245,
    right: -125,
    top: 310,
    width: 245,
  },

  backgroundGlowBottomLeft: {
    backgroundColor: "rgba(74,42,160,0.22)",
    bottom: -155,
    height: 315,
    left: -115,
    width: 315,
  },

  /* =====================================================
     BAŞKAN PANELİ HIZLI ERİŞİM
  ===================================================== */

  quickAccessWrapper: {
    backgroundColor: "transparent",
    paddingHorizontal: 10,
    paddingBottom: 10,
    paddingTop: 8,
  },

  presidentQuickAccess: {
    alignItems: "center",
    backgroundColor: "rgba(8,11,31,0.97)",
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 27,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    minHeight: 72,
    paddingHorizontal: 6,
    paddingVertical: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.30,
    shadowRadius: 18,
    elevation: 18,
  },

  presidentQuickItem: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },

  presidentQuickIcon: {
    alignItems: "center",
    borderRadius: 12,
    height: 34,
    justifyContent: "center",
    width: 46,
  },

  presidentQuickIconActive: {
    backgroundColor: "rgba(91,79,220,0.56)",
  },

  presidentQuickLabel: {
    color: "rgba(255,255,255,0.48)",
    fontSize: 8,
    fontWeight: "800",
    marginTop: 4,
    textAlign: "center",
  },

  presidentQuickLabelActive: {
    color: "#FFFFFF",
  },

  /* =====================================================
     BAŞKAN ANA SAYFA
  ===================================================== */

  presidentHomeHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  presidentHomeIdentity: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    minWidth: 0,
  },

  presidentHomeLogo: {
    alignItems: "center",
    backgroundColor: "rgba(71,37,145,0.38)",
    borderColor: "rgba(151,111,255,0.46)",
    borderRadius: 20,
    borderWidth: 1,
    height: 78,
    justifyContent: "center",
    overflow: "hidden",
    width: 78,
  },

  presidentHomeLogoImage: {
    borderRadius: 17,
    height: 68,
    width: 68,
  },

  presidentHomeLogoText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
  },

  presidentHomeHeading: {
    flex: 1,
    marginLeft: 15,
    minWidth: 0,
  },

  presidentHomeKicker: {
    color: "#BDAFFF",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  presidentHomeClubTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 4,
  },

  presidentHomeGreeting: {
    color: "#AAA6B8",
    fontSize: 12,
    marginTop: 4,
  },

  presidentHomeLogout: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(175,162,255,0.30)",
    borderRadius: 12,
    borderWidth: 1,
    marginLeft: 10,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },

  presidentHomeLogoutText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },

  /* GÜVENLİK */

  presidentSecurityCard: {
    alignItems: "center",
    backgroundColor: "rgba(27,33,77,0.40)",
    borderColor: "rgba(153,164,255,0.24)",
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 18,
    paddingHorizontal: 18,
    paddingVertical: 17,
  },

  presidentSecurityIcon: {
    alignItems: "center",
    backgroundColor: "rgba(103,68,204,0.24)",
    borderRadius: 13,
    height: 42,
    justifyContent: "center",
    width: 42,
  },

  presidentSecurityContent: {
    flex: 1,
    marginLeft: 13,
  },

  presidentSecurityTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },

  presidentSecurityText: {
    color: "#AAA8B6",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  /* ÜYELİK İSTEKLERİ */

  presidentRequestCard: {
    alignItems: "center",
    backgroundColor: "rgba(25,29,66,0.66)",
    borderColor: "rgba(173,177,255,0.24)",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },

  presidentRequestIcon: {
    alignItems: "center",
    backgroundColor: "rgba(92,68,195,0.22)",
    borderColor: "rgba(139,92,246,0.30)",
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },

  presidentSecurityIconText: {
    color: "#D9CBFF",
    fontSize: 20,
    fontWeight: "900",
  },

  presidentRequestIconText: {
    fontSize: 18,
    textAlign: "center",
  },

  presidentRequestContent: {
    flex: 1,
    marginLeft: 13,
  },

  presidentRequestTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },

  presidentRequestDescription: {
    color: "#AAA7B7",
    fontSize: 11,
    marginTop: 4,
  },

  /* YÖNETİM MERKEZİ */

  presidentManagementTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 13,
  },

  presidentManagementGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  managementCardWrapper: {
    flexBasis: "48%",
    flexGrow: 1,
    minWidth: 250,
  },

  managementGradientCard: {
    backgroundColor: "#5736D7",
    borderColor: "rgba(167,139,250,0.35)",
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 158,
    overflow: "hidden",
    padding: 17,
  },

  managementDarkCard: {
    backgroundColor: "rgba(21,26,58,0.78)",
    borderColor: "rgba(176,181,255,0.16)",
    borderRadius: 20,
    borderWidth: 1,
    flexBasis: "48%",
    flexGrow: 1,
    minHeight: 158,
    minWidth: 250,
    padding: 17,
  },

  managementCardTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  managementCardTextArea: {
    marginTop: 28,
  },

  managementCardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },

  managementCardDescription: {
    color: "rgba(255,255,255,0.68)",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },

  managementDarkDescription: {
    color: "rgba(255,255,255,0.48)",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },

  /* =====================================================
   KULÜP BİLGİLERİ
===================================================== */
/* =====================================================
   KULÜP BİLGİLERİ - GERİ DÖN
===================================================== */

clubInfoBackButton: {
  marginTop: 2,
  marginBottom: 24,
},

/* =====================================================
   KULÜP BAŞKANI
===================================================== */

presidentCard: {
  width: "100%",
  backgroundColor: "rgba(25, 22, 48, 0.96)",
  borderWidth: 1,
  borderColor: "rgba(139, 92, 246, 0.30)",
  borderRadius: 24,
  padding: 24,
  marginBottom: 24,
},

presidentHeader: {
  alignItems: "center",
  flexDirection: "row",
  width: "100%",
},

presidentAvatar: {
  alignItems: "center",
  justifyContent: "center",
  width: 76,
  height: 76,
  borderRadius: 38,
  backgroundColor: "rgba(124, 58, 237, 0.35)",
  borderWidth: 1,
  borderColor: "rgba(167, 139, 250, 0.55)",
},

presidentAvatarText: {
  color: "#FFFFFF",
  fontSize: 25,
  fontWeight: "800",
},

presidentMainInfo: {
  flex: 1,
  marginLeft: 18,
},

presidentName: {
  color: "#FFFFFF",
  fontSize: 20,
  fontWeight: "800",
},

presidentRole: {
  color: "#A78BFA",
  fontSize: 13,
  fontWeight: "700",
  marginTop: 5,
},

presidentDivider: {
  width: "100%",
  height: 1,
  backgroundColor: "rgba(255,255,255,0.08)",
  marginVertical: 22,
},

presidentInfoRow: {
  alignItems: "center",
  flexDirection: "row",
  width: "100%",
  paddingVertical: 11,
},

presidentInfoIcon: {
  alignItems: "center",
  justifyContent: "center",
  width: 38,
  height: 38,
  borderRadius: 11,
  backgroundColor: "rgba(124, 58, 237, 0.16)",
  fontSize: 17,
  textAlign: "center",
  textAlignVertical: "center",
},

presidentInfoContent: {
  flex: 1,
  marginLeft: 13,
},

presidentInfoLabel: {
  color: "#8F8AA3",
  fontSize: 11,
  fontWeight: "700",
  marginBottom: 3,
},

presidentInfoValue: {
  color: "#F3F1F7",
  fontSize: 14,
  fontWeight: "600",
},
clubInfoBackButton: {
  marginTop: 5,
  marginBottom: 22,
},

clubInfoCard: {
  backgroundColor: "rgba(25, 22, 48, 0.92)",
  borderColor: "rgba(167, 139, 250, 0.22)",
  borderRadius: 24,
  borderWidth: 1,
  marginBottom: 20,
  padding: 24,
  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 10,
  },
  shadowOpacity: 0.25,
  shadowRadius: 20,
  elevation: 8,
},

clubInfoHeader: {
  alignItems: "center",
  flexDirection: "row",
  marginBottom: 24,
},

clubInfoIcon: {
  alignItems: "center",
  backgroundColor: "rgba(124, 58, 237, 0.20)",
  borderColor: "rgba(167, 139, 250, 0.30)",
  borderRadius: 18,
  borderWidth: 1,
  height: 64,
  justifyContent: "center",
  width: 64,
},

clubInfoIconText: {
  fontSize: 30,
},

clubInfoHeaderText: {
  flex: 1,
  marginLeft: 16,
},

clubInfoSmallTitle: {
  color: "#A78BFA",
  fontSize: 11,
  fontWeight: "800",
  letterSpacing: 1.5,
},

clubInfoName: {
  color: "#FFFFFF",
  fontSize: 22,
  fontWeight: "800",
  marginTop: 5,
},

clubDetailRow: {
  alignItems: "center",
  borderTopColor: "rgba(255,255,255,0.08)",
  borderTopWidth: 1,
  flexDirection: "row",
  justifyContent: "space-between",
  paddingVertical: 16,
},

clubDetailLabel: {
  color: "#A9A4BC",
  flex: 1,
  fontSize: 13,
  fontWeight: "600",
},

clubDetailValue: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "800",
  marginLeft: 15,
  textAlign: "right",
},

/* =====================================================
   KULÜP BAŞKANI
===================================================== */

presidentCard: {
  alignItems: "center",
  backgroundColor: "rgba(25, 22, 48, 0.92)",
  borderColor: "rgba(167, 139, 250, 0.22)",
  borderRadius: 24,
  borderWidth: 1,
  marginBottom: 20,
  padding: 26,
},

presidentAvatar: {
  alignItems: "center",
  backgroundColor: "rgba(124, 58, 237, 0.35)",
  borderColor: "rgba(167, 139, 250, 0.35)",
  borderRadius: 42,
  borderWidth: 1,
  height: 84,
  justifyContent: "center",
  marginBottom: 14,
  width: 84,
},

presidentAvatarText: {
  color: "#FFFFFF",
  fontSize: 27,
  fontWeight: "800",
},

presidentName: {
  color: "#FFFFFF",
  fontSize: 20,
  fontWeight: "800",
  marginBottom: 14,
  textAlign: "center",
},

presidentInfo: {
  color: "#B7B2C9",
  fontSize: 13,
  marginTop: 8,
  textAlign: "center",
},

/* =====================================================
   GÜNCELLEME FORMU
===================================================== */

inputLabel: {
  color: "#E8E5F2",
  fontSize: 13,
  fontWeight: "700",
  marginBottom: 8,
  marginTop: 13,
},

formInput: {
  backgroundColor: "rgba(8, 7, 20, 0.72)",
  borderColor: "rgba(167, 139, 250, 0.18)",
  borderRadius: 15,
  borderWidth: 1,
  color: "#FFFFFF",
  fontSize: 14,
  height: 54,
  paddingHorizontal: 16,
},

descriptionInput: {
  backgroundColor: "rgba(8, 7, 20, 0.72)",
  borderColor: "rgba(167, 139, 250, 0.18)",
  borderRadius: 15,
  borderWidth: 1,
  color: "#FFFFFF",
  fontSize: 14,
  lineHeight: 21,
  minHeight: 125,
  padding: 16,
  textAlignVertical: "top",
},

clubDescription: {
  color: "#D4D0DE",
  fontSize: 14,
  lineHeight: 23,
  marginBottom: 20,
},

clubContactText: {
  color: "#B7B2C9",
  fontSize: 13,
  marginBottom: 12,
},

publishButton: {
  marginTop: 20,
},

cancelEditButton: {
  alignItems: "center",
  marginTop: 14,
  paddingVertical: 12,
},

cancelEditText: {
  color: "#A78BFA",
  fontSize: 13,
  fontWeight: "700",
},

/* =====================================================
   TEHLİKELİ ALAN
===================================================== */

dangerZone: {
  backgroundColor: "rgba(127, 29, 29, 0.12)",
  borderColor: "rgba(248, 113, 113, 0.25)",
  borderRadius: 22,
  borderWidth: 1,
  marginTop: 10,
  padding: 22,
},

dangerTitle: {
  color: "#FCA5A5",
  fontSize: 17,
  fontWeight: "800",
},

dangerText: {
  color: "#BFA7A7",
  fontSize: 12,
  lineHeight: 19,
  marginTop: 9,
},

deleteClubButton: {
  alignItems: "center",
  backgroundColor: "rgba(239, 68, 68, 0.12)",
  borderColor: "rgba(248, 113, 113, 0.38)",
  borderRadius: 14,
  borderWidth: 1,
  marginTop: 18,
  paddingVertical: 14,
},

deleteClubButtonText: {
  color: "#FCA5A5",
  fontSize: 13,
  fontWeight: "800",
},

/* =====================================================
   SİLME MODALI
===================================================== */

deleteOverlay: {
  ...StyleSheet.absoluteFillObject,
  alignItems: "center",
  backgroundColor: "rgba(0,0,0,0.78)",
  justifyContent: "center",
  padding: 25,
  zIndex: 300,
},

deleteModal: {
  backgroundColor: "#19162F",
  borderColor: "rgba(167, 139, 250, 0.25)",
  borderRadius: 24,
  borderWidth: 1,
  maxWidth: 480,
  padding: 26,
  width: "100%",
},

deleteIcon: {
  fontSize: 36,
  marginBottom: 12,
  textAlign: "center",
},

deleteTitle: {
  color: "#FFFFFF",
  fontSize: 21,
  fontWeight: "800",
  textAlign: "center",
},

deleteText: {
  color: "#AAA5BA",
  fontSize: 14,
  lineHeight: 21,
  marginTop: 12,
  textAlign: "center",
},

deleteButtons: {
  flexDirection: "row",
  gap: 12,
  marginTop: 24,
},

deleteButton: {
  flex: 1,
},
  safeArea: {
    flex: 1,
  },

  scroll: {
    paddingBottom: 30,
  },

  content: {
    alignSelf: "center",
    maxWidth: 900,
    paddingHorizontal: 20,
    paddingTop: 35,
    width: "100%",
  },

  icon: {
    fontSize: 54,
    marginBottom: 20,
    textAlign: "center",
  },

  pageIcon: {
    fontSize: 44,
    textAlign: "center",
  },

  pageTitle: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },

  pageSubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 25,
    marginTop: 7,
    textAlign: "center",
  },

  kicker: {
    color: "#B9A9FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },

  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },

  text: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },

  button: {
    marginTop: 28,
  },
newAnnouncementCard: {
  alignItems: "center",
  backgroundColor:
    "rgba(255,255,255,0.045)",
  borderColor:
    "rgba(255,255,255,0.10)",
  borderRadius: 18,
  borderWidth: 1,
  flexDirection: "row",
  marginBottom: 16,
  paddingHorizontal: 16,
  paddingVertical: 17,
},

newAnnouncementIcon: {
  alignItems: "center",
  backgroundColor:
    "rgba(79,70,229,0.18)",
  borderColor:
    "rgba(129,140,248,0.25)",
  borderRadius: 13,
  borderWidth: 1,
  height: 46,
  justifyContent: "center",
  width: 46,
},

newAnnouncementIconText: {
  fontSize: 20,
},

newAnnouncementContent: {
  flex: 1,
  marginLeft: 13,
},

newAnnouncementTitle: {
  color: colors.text,
  fontSize: 15,
  fontWeight: "800",
},

newAnnouncementDescription: {
  color: colors.muted,
  fontSize: 12,
  marginTop: 4,
},

newAnnouncementArrow: {
  color: "#FFFFFF",
  fontSize: 21,
  fontWeight: "700",
  marginLeft: 10,
},
  announcementCard: {
    padding: 22,
  },

  clubHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 28,
  },

  clubIcon: {
    alignItems: "center",
    backgroundColor:
      "rgba(109,40,217,0.28)",
    borderColor:
      "rgba(185,169,255,0.25)",
    borderRadius: 16,
    borderWidth: 1,
    height: 58,
    justifyContent: "center",
    width: 58,
  },

  clubIconText: {
    color: "#C4B5FD",
    fontSize: 28,
    fontWeight: "800",
  },

  clubInfo: {
    flex: 1,
    marginLeft: 14,
  },

  clubLabel: {
    color: "#9CA3AF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  clubName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 5,
  },

  inputLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 9,
    marginTop: 10,
  },

  textInput: {
    backgroundColor:
      "rgba(9,11,26,0.72)",
    borderColor:
      "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    minHeight: 190,
    padding: 16,
  },

  editInput: {
    backgroundColor:
      "rgba(9,11,26,0.72)",
    borderColor:
      "rgba(185,169,255,0.35)",
    borderRadius: 16,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    minHeight: 150,
    marginTop: 18,
    padding: 16,
  },

  formInput: {
    backgroundColor:
      "rgba(9,11,26,0.72)",
    borderColor:
      "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    height: 56,
    paddingHorizontal: 16,
  },

  descriptionInput: {
    backgroundColor:
      "rgba(9,11,26,0.72)",
    borderColor:
      "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    minHeight: 120,
    padding: 16,
  },

  inputHint: {
    color: colors.muted,
    fontSize: 10,
    marginBottom: 16,
    marginTop: -4,
  },

  characterCount: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 7,
    textAlign: "right",
  },

  publishButton: {
    marginTop: 20,
  },

  visibilityText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 17,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
    marginTop: 30,
  },

  columnTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },

  managementColumns: {
    flexDirection: "row",
    gap: 15,
    alignItems: "flex-start",
  },

  managementColumn: {
    flex: 1,
    minWidth: 0,
  },

  emptyCard: {
    alignItems: "center",
    padding: 28,
  },

  emptyIcon: {
    fontSize: 34,
    marginBottom: 12,
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },

  emptyText: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 7,
    textAlign: "center",
  },

  announcementItem: {
    marginBottom: 15,
    padding: 20,
  },

  announcementHeader: {
    alignItems: "center",
    flexDirection: "row",
  },

  smallClubIcon: {
    alignItems: "center",
    backgroundColor:
      "rgba(109,40,217,0.25)",
    borderRadius: 12,
    height: 42,
    justifyContent: "center",
    width: 42,
  },

  smallClubIconText: {
    color: "#C4B5FD",
    fontSize: 20,
    fontWeight: "800",
  },

  announcementHeaderInfo: {
    flex: 1,
    marginLeft: 12,
  },

  announcementClubName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },

  announcementDate: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 3,
  },

  announcementBody: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 18,
  },

  eventDetail: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 9,
  },

  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  actionButton: {
    flex: 1,
  },

  backButton: {
    marginTop: 18,
  },

  bulkRequestCard: {
    marginBottom: 15,
    padding: 20,
  },

  bulkTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },

  bulkInfo: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },

  requestCard: {
    marginBottom: 15,
    padding: 20,
  },

  requestCardSelected: {
    borderColor: "#8B5CF6",
    borderWidth: 1,
  },

  requestTop: {
    alignItems: "center",
    flexDirection: "row",
  },

  requestAvatar: {
    alignItems: "center",
    backgroundColor:
      "rgba(109,40,217,0.28)",
    borderRadius: 30,
    height: 52,
    justifyContent: "center",
    width: 52,
  },

  requestAvatarSelected: {
    backgroundColor:
      "rgba(139,92,246,0.55)",
  },

  requestAvatarText: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },

  requestUserInfo: {
    flex: 1,
    marginLeft: 13,
  },

  requestName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },

  requestEventName: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },

  profileInfoBox: {
    backgroundColor:
      "rgba(9,11,26,0.45)",
    borderRadius: 13,
    marginTop: 16,
    padding: 13,
  },

  profileInfo: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 6,
  },

  selectButton: {
    marginTop: 12,
  },

  attendeeCard: {
    marginBottom: 10,
    padding: 15,
  },

  attendeeRow: {
    alignItems: "center",
    flexDirection: "row",
  },

  attendeeAvatar: {
    alignItems: "center",
    backgroundColor:
      "rgba(109,40,217,0.35)",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },

  attendeeAvatarText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  attendeeInfo: {
    flex: 1,
    marginLeft: 10,
  },

  attendeeName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },

  approvedText: {
    color: "#A7F3D0",
    fontSize: 10,
    marginTop: 4,
  },

  attendeeEvent: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },

  arrow: {
    color: "#C4B5FD",
    fontSize: 25,
    fontWeight: "700",
  },

  profileOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor:
      "rgba(0,0,0,0.78)",
    justifyContent: "center",
    padding: 25,
    zIndex: 200,
  },

  profileModal: {
    backgroundColor: "#17152A",
    borderColor:
      "rgba(185,169,255,0.25)",
    borderRadius: 24,
    borderWidth: 1,
    maxWidth: 460,
    padding: 25,
    width: "100%",
  },

  profileAvatarLarge: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor:
      "rgba(109,40,217,0.4)",
    borderRadius: 38,
    height: 76,
    justifyContent: "center",
    width: 76,
  },

  profileAvatarText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },

  profileName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 14,
    textAlign: "center",
  },

  profileStatus: {
    color: "#A7F3D0",
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },

  profileDetails: {
    backgroundColor:
      "rgba(9,11,26,0.6)",
    borderRadius: 15,
    marginBottom: 20,
    marginTop: 20,
    padding: 16,
  },

  profileDetail: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: 11,
  },

  profileDeleteButton: {
    alignItems: "center",
    backgroundColor:
      "rgba(239,68,68,0.12)",
    borderColor:
      "rgba(239,68,68,0.35)",
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
    padding: 14,
  },

  profileDeleteText: {
    color: "#FCA5A5",
    fontSize: 13,
    fontWeight: "800",
  },

  memberSummaryCard: {
    marginBottom: 18,
    padding: 22,
  },

  memberSummaryTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
  },

  memberSummaryCount: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 5,
  },

  memberRowWrapper: {
    marginBottom: 14,
  },

  memberTouchable: {
    width: "100%",
  },

  memberCard: {
    padding: 18,
  },

  memberRow: {
    alignItems: "center",
    flexDirection: "row",
  },

  memberAvatar: {
    alignItems: "center",
    backgroundColor:
      "rgba(109,40,217,0.35)",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },

  memberAvatarText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  memberInfo: {
    flex: 1,
    marginLeft: 14,
  },

  memberName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },

  memberSchool: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },

  statusRow: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 8,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  eventCountText: {
    color: colors.muted,
    fontSize: 10,
    marginLeft: 12,
  },

  memberArrow: {
    color: "#C4B5FD",
    fontSize: 28,
    fontWeight: "700",
  },

  removeMemberButton: {
    alignItems: "center",
    backgroundColor:
      "rgba(239,68,68,0.10)",
    borderColor:
      "rgba(239,68,68,0.30)",
    borderRadius: 12,
    borderWidth: 1,
    marginTop: -2,
    padding: 11,
  },

  removeMemberText: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "800",
  },

  deleteOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor:
      "rgba(0,0,0,0.72)",
    justifyContent: "center",
    padding: 25,
    zIndex: 300,
  },

  deleteModal: {
    backgroundColor: "#17152A",
    borderColor:
      "rgba(185,169,255,0.25)",
    borderRadius: 22,
    borderWidth: 1,
    maxWidth: 480,
    padding: 25,
    width: "100%",
  },

  deleteIcon: {
    fontSize: 34,
    marginBottom: 10,
    textAlign: "center",
  },

  deleteTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
  },

  deleteText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    textAlign: "center",
  },

  deleteButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },

  deleteButton: {
    flex: 1,
  },

  denied: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 30,
  },

  deniedText: {
    color: colors.text,
    fontSize: 16,
    textAlign: "center",
  },
});