/* eslint-disable no-dupe-keys */

import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import AuthBackground from "../../components/auth/AuthBackground";
import AuthCard from "../../components/auth/AuthCard";
import AuthInput from "../../components/auth/AuthInput";
import GradientButton from "../../components/auth/GradientButton";
import { colors } from "../../constants/design";
import { apiRequest } from "../../services/api";
import { logoutUser } from "../../services/authService";

const initialForm = {
  name: "",
  description: "",
  logoUrl: "",
  coverUrl: "",
  activities: "",
  meetingSchedule: "",
  location: "",
  presidentId: "",
};

export default function AdminDashboardScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("home");

  const [selectedUser, setSelectedUser] =
    useState(null);

  const [deletingUserId, setDeletingUserId] =
    useState(null);

  const [memberSearch, setMemberSearch] =
    useState("");

  const [memberSearchFocused, setMemberSearchFocused] =
    useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] =
    useState(initialForm);

  const [saving, setSaving] =
    useState(false);

  const [createClubVisible, setCreateClubVisible] =
    useState(false);

  const [clubs, setClubs] =
    useState([]);

  const [selectedClub, setSelectedClub] =
    useState(null);

  const [clubEditVisible, setClubEditVisible] =
    useState(false);

  const [presidentEditVisible, setPresidentEditVisible] =
    useState(false);

  const [savingClub, setSavingClub] =
    useState(false);

  const [deletingClubId, setDeletingClubId] =
    useState(null);

  const [changingPresidentId, setChangingPresidentId] =
    useState(null);
const [presidentSearch, setPresidentSearch] =
  useState("");
  const [createPresidentSearch, setCreatePresidentSearch] =
  useState("");
  const [expandedClubId, setExpandedClubId] =
    useState(null);

  const [clubForm, setClubForm] =
    useState({
      name: "",
      description: "",
      activities: "",
      meetingSchedule: "",
      location: "",
    });

  /* ============================================================
     KULLANICILARI GETİR
  ============================================================ */

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await apiRequest("/admin/users");

      setUsers(data?.users || []);
    } catch (cause) {
      setError(
        cause?.message ||
          "Kullanıcılar yüklenemedi."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     KULÜPLERİ GETİR
  ============================================================ */

  const loadClubs = async () => {
    try {
      const data =
        await apiRequest("/admin/clubs");

      setClubs(data?.clubs || []);
    } catch (cause) {
      setError(
        cause?.message ||
          "Kulüpler yüklenemedi."
      );
    }
  };

  useEffect(() => {
    loadUsers();
    loadClubs();
  }, []);
useEffect(() => {
  setMessage("");
  setError("");
  setPresidentSearch("");
  setCreatePresidentSearch("");
}, [activeTab]);
  /* ============================================================
     FORM GÜNCELLE
  ============================================================ */

  const update = (key) => (value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  /* ============================================================
     KULLANICI SİL
  ============================================================ */

  const performDeleteUser = async (user) => {
    if (deletingUserId) return;

    try {
      setDeletingUserId(user.id);
      setError("");
      setMessage("");

      await apiRequest(
        `/admin/users/${user.id}`,
        {
          method: "DELETE",
        }
      );

      setUsers((current) =>
        current.filter(
          (item) => item.id !== user.id
        )
      );

      setSelectedUser(null);

      setMessage(
        "Üye kalıcı olarak silindi."
      );
    } catch (cause) {
      setError(
        cause?.message ||
          "Üye silinemedi."
      );
    } finally {
      setDeletingUserId(null);
    }
  };

  const deleteUser = (user) => {
    if (deletingUserId) return;

    const fullName =
      `${user.first_name || ""} ${
        user.last_name || ""
      }`.trim();

    const confirmText =
      `${fullName} adlı üyeyi kalıcı olarak silmek istediğinize emin misiniz?\n\nBu işlem geri alınamaz.`;

    if (Platform.OS === "web") {
      const confirmed =
        window.confirm(
          confirmText
        );

      if (!confirmed) return;

      performDeleteUser(user);
      return;
    }

    Alert.alert(
      "Üyeyi Kalıcı Olarak Sil",
      confirmText,
      [
        {
          text: "Vazgeç",
          style: "cancel",
        },
        {
          text: "Kalıcı Olarak Sil",
          style: "destructive",
          onPress: () =>
            performDeleteUser(user),
        },
      ]
    );
  };

  /* ============================================================
     KULÜP OLUŞTUR
  ============================================================ */

  const createClub = async () => {
    if (!form.name.trim()) {
      setError(
        "Kulüp adı gereklidir."
      );
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await apiRequest(
        "/admin/clubs",
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );
setForm(initialForm);
setCreateClubVisible(false);
setCreatePresidentSearch("");

setMessage(
  "Kulüp başarıyla oluşturuldu."
);
      await loadUsers();
      await loadClubs();
    } catch (cause) {
      setError(
        cause?.message ||
          "Kulüp oluşturulamadı."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ============================================================
     KULÜP BİLGİLERİNİ DÜZENLE
  ============================================================ */

  const openClubEdit = (club) => {
    setSelectedClub(club);

    setClubForm({
      name: club.name || "",
      description:
        club.description || "",
      activities:
        club.activities || "",
      meetingSchedule:
        club.meeting_schedule || "",
      location:
        club.location || "",
    });

    setClubEditVisible(true);
  };

  /* ============================================================
     KULÜP BİLGİLERİNİ GÜNCELLE
  ============================================================ */

  const updateClub = async () => {
    if (!selectedClub) return;

    if (!clubForm.name.trim()) {
      setError(
        "Kulüp adı boş bırakılamaz."
      );
      return;
    }

    setSavingClub(true);
    setError("");
    setMessage("");

    try {
      const data =
        await apiRequest(
          `/admin/clubs/${selectedClub.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name:
                clubForm.name.trim(),
              description:
                clubForm.description.trim(),
              activities:
                clubForm.activities.trim(),
              meetingSchedule:
                clubForm.meetingSchedule.trim(),
              location:
                clubForm.location.trim(),
            }),
          }
        );

      const updatedClub =
        data?.club;

      setClubs((current) =>
        current.map((club) =>
          club.id === selectedClub.id
            ? {
                ...club,
                ...(updatedClub || {}),
              }
            : club
        )
      );
setClubEditVisible(false);
setSelectedClub(null);
setMessage(
  "Kulüp bilgileri başarıyla güncellendi."
);
    } catch (cause) {
      setError(
        cause?.message ||
          "Kulüp bilgileri güncellenemedi."
      );
    } finally {
      setSavingClub(false);
    }
  };

  /* ============================================================
     KULÜP BAŞKANI DEĞİŞTİR
  ============================================================ */

  const changeClubPresident =
    async (club, userId) => {
      if (!userId) return;

      try {
        setChangingPresidentId(
          club.id
        );

        setError("");
        setMessage("");

        await apiRequest(
          `/admin/clubs/${club.id}/president`,
          {
            method: "PUT",
            body: JSON.stringify({
              userId,
            }),
          }
        );

        await loadClubs();

        setMessage(
          "Kulüp başkanı başarıyla güncellendi."
        );
      } catch (cause) {
        setError(
          cause?.message ||
            "Kulüp başkanı güncellenemedi."
        );
      } finally {
        setChangingPresidentId(
          null
        );
      }
    };

  /* ============================================================
     KULÜBÜ TAMAMEN SİL
  ============================================================ */

  const performDeleteClub =
    async (club) => {
      if (deletingClubId) return;

      try {
        setDeletingClubId(
          club.id
        );

        setError("");
        setMessage("");

        await apiRequest(
          `/admin/clubs/${club.id}`,
          {
            method: "DELETE",
          }
        );

        setClubs((current) =>
          current.filter(
            (item) => item.id !== club.id
          )
        );

        setSelectedClub(null);

        await loadUsers();

        setMessage(
          `"${club.name}" kulübü tamamen silindi.`
        );
      } catch (cause) {
        setError(
          cause?.message ||
            "Kulüp silinemedi."
        );
      } finally {
        setDeletingClubId(null);
      }
    };

  const deleteClub = (club) => {
    if (deletingClubId) return;

    const confirmText =
      `"${club.name}" kulübünü tamamen silmek istediğinize emin misiniz?\n\nBu işlem geri alınamaz.`;

    if (Platform.OS === "web") {
      const confirmed =
        window.confirm(
          confirmText
        );

      if (!confirmed) return;

      performDeleteClub(club);
      return;
    }

    Alert.alert(
      "Kulübü Tamamen Sil",
      confirmText,
      [
        {
          text: "Vazgeç",
          style: "cancel",
        },
        {
          text: "Tamamen Sil",
          style: "destructive",
          onPress: () =>
            performDeleteClub(club),
        },
      ]
    );
  };

  /* ============================================================
     ÇIKIŞ
  ============================================================ */

  const handleLogout =
    async () => {
      await logoutUser();

      navigation.reset({
        index: 0,
        routes: [
          {
            name: "Login",
          },
        ],
      });
    };

  /* ============================================================
     KULÜP BAŞKANI ADAYLARI
  ============================================================ */

  const presidentCandidates =
    users.filter(
      (user) =>
        user.role !== "admin"
    );
const filteredPresidentCandidates =
  presidentCandidates.filter((user) => {
    const search =
      presidentSearch
        .trim()
        .toLocaleLowerCase("tr-TR");

    const fullName =
      `${user.first_name || ""} ${
        user.last_name || ""
      }`
        .trim()
        .toLocaleLowerCase("tr-TR");

    return fullName.includes(search);
  });
  const filteredCreatePresidentCandidates =
  presidentCandidates.filter((user) => {
    const search =
      createPresidentSearch
        .trim()
        .toLocaleLowerCase("tr-TR");

    const fullName =
      `${user.first_name || ""} ${
        user.last_name || ""
      }`
        .trim()
        .toLocaleLowerCase("tr-TR");

    return fullName.includes(search);
  });
  /* ============================================================
     YARDIMCI
  ============================================================ */

  const filteredUsers =
    users.filter((user) => {
      const search =
        memberSearch
          .trim()
          .toLocaleLowerCase(
            "tr-TR"
          );

      const fullName =
        `${user.first_name || ""} ${
          user.last_name || ""
        }`
          .trim()
          .toLocaleLowerCase(
            "tr-TR"
          );

      return fullName.includes(search);
    });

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
          <View style={styles.content}>

            {/* ==================================================
                HEADER
            ================================================== */}

            <View style={styles.header}>

              <View style={styles.headerTitleArea}>
                {activeTab !== "home" ? (
                  <>
                    <Text style={styles.kicker}>
                      YÖNETİCİ PANELİ
                    </Text>

                    <Text style={styles.title}>
                      {activeTab ===
                      "clubManagement"
                        ? "Kulüp Yönetimi"
                        : activeTab ===
                          "members"
                        ? "Üye Yönetimi"
                        : activeTab ===
                          "clubs"
                        ? "Kulüpler"
                        : "Profil"}
                    </Text>
                  </>
                ) : null}
              </View>

              <Pressable
                onPress={handleLogout}
                style={styles.logout}
              >
                <Text
                  style={
                    styles.logoutText
                  }
                >
                  Çıkış Yap
                </Text>
              </Pressable>

            </View>

            {error ? (
              <Text
                style={styles.error}
              >
                {error}
              </Text>
            ) : null}

            {message ? (
  <View style={styles.successMessage}>
    <Text style={styles.successIcon}>
      ✓
    </Text>

    <Text style={styles.successMessageText}>
      {message}
    </Text>
  </View>
) : null}
            {/* ==================================================
                ANA SAYFA
            ================================================== */}

            {activeTab === "home" && (
              <View
                style={
                  styles.adminWelcome
                }
              >
                <View
                  style={
                    styles.adminLogoGlow
                  }
                >
                  {clubs[0]?.logo_url ? (
                    <Image
                      source={{
                        uri:
                          clubs[0]
                            .logo_url,
                      }}
                      style={
                        styles.adminLogoImage
                      }
                    />
                  ) : (
                    <Text
                      style={
                        styles.adminLogoText
                      }
                    >
                      C
                    </Text>
                  )}
                </View>

                <Text
                  style={
                    styles.welcomeTitle
                  }
                >
                  Clubify
                </Text>

                <Text
                  style={
                    styles.welcomeSubtitle
                  }
                >
                  Hoş Geldiniz
                </Text>

                <Text
                  style={
                    styles.welcomeDescription
                  }
                >
                  Yönetim paneline
                  hoş geldiniz.
                </Text>
              </View>
            )}

          {/* ==================================================
    KULÜP YÖNETİMİ
================================================== */}

{activeTab === "clubManagement" && (
  <>
    <AuthCard
      style={styles.card}
    >
      <View
        style={styles.createClubHeader}
      >
        <View>
          <Text
            style={
              styles.createClubTitle
            }
          >
            Yeni Kulüp
          </Text>

          <Text
            style={styles.help}
          >
            Kulüp bilgilerini doldurarak
            yeni bir kulüp oluştur.
          </Text>
        </View>
      </View>

      <View
        style={styles.form}
      >
        <AuthInput
          label="Kulüp Adı"
          onChangeText={update("name")}
          placeholder="Ör. Fotoğrafçılık Kulübü"
          value={form.name}
        />

        <AuthInput
          label="Açıklama"
          multiline
          onChangeText={
            update("description")
          }
          placeholder="Kulübün kısa/detaylı tanıtımı"
          value={form.description}
        />

        <AuthInput
          autoCapitalize="none"
          label="Logo URL"
          onChangeText={
            update("logoUrl")
          }
          placeholder="https://..."
          value={form.logoUrl}
        />

        <AuthInput
          autoCapitalize="none"
          label="Kapak Görseli URL"
          onChangeText={
            update("coverUrl")
          }
          placeholder="https://..."
          value={form.coverUrl}
        />

        <AuthInput
          label="Faaliyet Alanları"
          onChangeText={
            update("activities")
          }
          placeholder="Fotoğraf, gezi, atölye"
          value={form.activities}
        />

        <AuthInput
          label="Buluşma Düzeni"
          onChangeText={
            update("meetingSchedule")
          }
          placeholder="Her hafta çarşamba"
          value={form.meetingSchedule}
        />

        <AuthInput
          label="Konum"
          onChangeText={
            update("location")
          }
          placeholder="Kampüs / salon"
          value={form.location}
        />
<Text
  style={styles.selectLabel}
>
  Kulüp Başkanı
</Text>

{/* KULÜP BAŞKANI ARAMA */}

<View
  style={styles.presidentSearchBox}
>
  <TextInput
    value={createPresidentSearch}
    onChangeText={
      setCreatePresidentSearch
    }
    placeholder="İsim veya soyisim ara..."
    placeholderTextColor="rgba(255,255,255,0.40)"
    style={
      styles.presidentSearchInput
    }
    autoCapitalize="words"
    autoCorrect={false}
  />

  {createPresidentSearch.length > 0 && (
    <Pressable
      onPress={() =>
        setCreatePresidentSearch("")
      }
      style={
        styles.presidentSearchClear
      }
    >
      <Text
        style={
          styles.presidentSearchClearText
        }
      >
        ×
      </Text>
    </Pressable>
  )}
</View>

{/* BAŞKAN ADAYLARI */}

<View
  style={styles.userChoices}
>
  {filteredCreatePresidentCandidates.length ===
  0 ? (
    <Text
      style={styles.noPresidentResult}
    >
      Aramanızla eşleşen aday bulunamadı.
    </Text>
  ) : (
    filteredCreatePresidentCandidates.map(
      (user) => (
        <Pressable
          key={user.id}
          onPress={() =>
            update("presidentId")(
              user.id
            )
          }
          style={[
            styles.choice,
            form.presidentId ===
              user.id &&
              styles.choiceSelected,
          ]}
        >
          <Text
            style={styles.choiceText}
          >
            {user.first_name}{" "}
            {user.last_name}
          </Text>
        </Pressable>
      )
    )
  )}
</View>

        <GradientButton
          disabled={saving}
          onPress={createClub}
          title={
            saving
              ? "Kaydediliyor..."
              : "Kulübü Kaydet"
          }
        />
      </View>
    </AuthCard>
  </>
)}

            {/* ==================================================
                ÜYE YÖNETİMİ
            ================================================== */}

            {activeTab ===
              "members" && (
              <View
                style={
                  styles.memberList
                }
              >
                <View
                  style={
                    styles.memberSearchWrapper
                  }
                >
                  <Pressable
                    onPress={() =>
                      setMemberSearchFocused(
                        true
                      )
                    }
                    style={[
                      styles.memberSearchBox,
                      memberSearchFocused &&
                        styles.memberSearchBoxExpanded,
                    ]}
                  >
                    {memberSearchFocused ? (
                      <TextInput
                        value={
                          memberSearch
                        }
                        onChangeText={
                          setMemberSearch
                        }
                        placeholder="İsim veya soyisim ara..."
                        placeholderTextColor={
                          colors.muted
                        }
                        style={
                          styles.memberSearchInput
                        }
                        autoCapitalize="words"
                        autoCorrect={false}
                        autoFocus
                        onBlur={() => {
                          if (
                            !memberSearch.trim()
                          ) {
                            setMemberSearchFocused(
                              false
                            );
                          }
                        }}
                      />
                    ) : null}

                    {memberSearch.length >
                    0 ? (
                      <Pressable
                        onPress={() => {
                          setMemberSearch(
                            ""
                          );
                          setMemberSearchFocused(
                            true
                          );
                        }}
                        style={
                          styles.memberSearchClear
                        }
                      >
                        <Text
                          style={
                            styles.memberSearchClearText
                          }
                        >
                          ×
                        </Text>
                      </Pressable>
                    ) : (
                      <View
                        style={
                          styles.memberSearchIcon
                        }
                      >
                        <View
                          style={
                            styles.searchLens
                          }
                        />
                        <View
                          style={
                            styles.searchHandle
                          }
                        />
                      </View>
                    )}
                  </Pressable>
                </View>

                {loading ? (
                  <ActivityIndicator
                    color={
                      colors.violet
                    }
                    style={
                      styles.loader
                    }
                  />
                ) : filteredUsers.length ===
                  0 ? (
                  <Text
                    style={
                      styles.noMemberText
                    }
                  >
                    {memberSearch.trim()
                      ? "Aramanızla eşleşen üye bulunamadı."
                      : "Henüz kayıtlı üye bulunmuyor."}
                  </Text>
                ) : (
                  filteredUsers.map(
                    (user) => (
                      <Pressable
                        key={user.id}
                        onPress={() =>
                          setSelectedUser(
                            user
                          )
                        }
                        style={
                          styles.memberRow
                        }
                      >
                        <Text
                          style={
                            styles.memberName
                          }
                          numberOfLines={1}
                        >
                          {
                            user.first_name
                          }{" "}
                          {
                            user.last_name
                          }
                        </Text>

                        <Text
                          style={
                            styles.memberRole
                          }
                          numberOfLines={1}
                        >
                          {user.role ===
                          "admin"
                            ? "Yönetici"
                            : user.role ===
                              "club_president"
                            ? "Kulüp Başkanı"
                            : "Öğrenci"}
                        </Text>

                        <Text
                          style={
                            styles.profileArrow
                          }
                        >
                          →
                        </Text>
                      </Pressable>
                    )
                  )
                )}
              </View>
            )}

            {/* ==================================================
                KULÜPLER
            ================================================== */}

            {activeTab ===
              "clubs" && (
              <View
                style={
                  styles.clubList
                }
              >
                {clubs.length === 0 ? (
                  <AuthCard
                    style={
                      styles.emptyClubCard
                    }
                  >
                    <Text
                      style={
                        styles.emptyClubText
                      }
                    >
                      Henüz kayıtlı kulüp bulunmuyor.
                    </Text>
                  </AuthCard>
                ) : (
                  clubs.map((club) => {
                    const isExpanded =
                      expandedClubId ===
                      club.id;

                    return (
                      <View
                        key={club.id}
                        style={
                          styles.clubAdminCard
                        }
                      >
                        <Pressable
                          onPress={() =>
                            setExpandedClubId(
                              isExpanded
                                ? null
                                : club.id
                            )
                          }
                          style={
                            styles.clubHeader
                          }
                        >
                          <Text
                            style={
                              styles.clubAdminName
                            }
                            numberOfLines={1}
                          >
                            {
                              club.name
                            }
                          </Text>

                          <Text
                            style={
                              styles.clubExpandArrow
                            }
                          >
                            {isExpanded
                              ? "↓"
                              : "→"}
                          </Text>
                        </Pressable>

                        {isExpanded && (
                          <View
                            style={
                              styles.clubDetails
                            }
                          >
                            <Text
                              style={
                                styles.clubAdminDescription
                              }
                              numberOfLines={3}
                            >
                              {club.description ||
                                "Kulüp açıklaması bulunmuyor."}
                            </Text>

                            <View
                              style={
                                styles.clubInfoRow
                              }
                            >
                              <Text
                                style={
                                  styles.clubInfoLabel
                                }
                              >
                                Aktif Üye
                              </Text>

                              <Text
                                style={
                                  styles.clubInfoValue
                                }
                              >
                                {
                                  club.member_count ||
                                  0
                                }
                              </Text>
                            </View>

                            <View
                              style={
                                styles.clubInfoRow
                              }
                            >
                              <Text
                                style={
                                  styles.clubInfoLabel
                                }
                              >
                                Kulüp Başkanı
                              </Text>

                              <Text
                                style={
                                  styles.clubInfoValue
                                }
                              >
                                {club.president_name ||
                                  "Başkan atanmamış"}
                              </Text>
                            </View>

                            <View
                              style={
                                styles.clubInfoRow
                              }
                            >
                              <Text
                                style={
                                  styles.clubInfoLabel
                                }
                              >
                                Konum
                              </Text>

                              <Text
                                style={
                                  styles.clubInfoValue
                                }
                              >
                                {club.location ||
                                  "Belirtilmemiş"}
                              </Text>
                            </View>

                            <View
                              style={
                                styles.clubActions
                              }
                            >
                              <Pressable
                                onPress={() =>
                                  openClubEdit(
                                    club
                                  )
                                }
                                style={
                                  styles.smallClubButton
                                }
                              >
                                <Text
                                  style={
                                    styles.smallClubButtonText
                                  }
                                >
                                  Bilgileri Güncelle
                                </Text>
                              </Pressable>

                              <Pressable
                                onPress={() => {
                                  setSelectedClub(
                                    club
                                  );
                                  setPresidentEditVisible(
                                    true
                                  );
                                }}
                                style={
                                  styles.smallPresidentButton
                                }
                              >
                                <Text
                                  style={
                                    styles.smallPresidentButtonText
                                  }
                                >
                                  Başkanı Güncelle
                                </Text>
                              </Pressable>
                            </View>

                            <Pressable
                              onPress={() =>
                                deleteClub(
                                  club
                                )
                              }
                              disabled={
                                deletingClubId ===
                                club.id
                              }
                              style={
                                styles.deleteClubButton
                              }
                            >
                              <Text
                                style={
                                  styles.deleteClubButtonText
                                }
                              >
                                {deletingClubId ===
                                club.id
                                  ? "Kulüp Siliniyor..."
                                  : "Kulübü Tamamen Sil"}
                              </Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    );
                  })
                )}
              </View>
            )}

            {/* ==================================================
                PROFİL
            ================================================== */}

            {activeTab ===
              "profile" && (
              <View
                style={
                  styles.profilePage
                }
              >
                <View
                  style={
                    styles.profilePageAvatar
                  }
                >
                  <Text
                    style={
                      styles.profilePageAvatarText
                    }
                  >
                    A
                  </Text>
                </View>

                <Text
                  style={
                    styles.profilePageTitle
                  }
                >
                  Yönetici Profili
                </Text>

                <Text
                  style={
                    styles.profilePageSubtitle
                  }
                >
                  Sistem yöneticisi hesabı
                </Text>
              </View>
            )}

            {/* ==================================================
                KULLANICI PROFİL MODALI
            ================================================== */}

            {selectedUser && (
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
                      styles.profileAvatar
                    }
                  >
                    <Text
                      style={
                        styles.profileAvatarText
                      }
                    >
                      {(
                        selectedUser
                          .first_name?.[0] ||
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
                      selectedUser.first_name
                    }{" "}
                    {
                      selectedUser.last_name
                    }
                  </Text>

                  <Text
                    style={
                      styles.profileRole
                    }
                  >
                    {selectedUser.role ===
                    "admin"
                      ? "Yönetici"
                      : selectedUser.role ===
                        "club_president"
                      ? "Kulüp Başkanı"
                      : "Öğrenci"}
                  </Text>

                  <View
                    style={
                      styles.profileDetails
                    }
                  >
                    <View
                      style={
                        styles.profileDetailRow
                      }
                    >
                      <Text
                        style={
                          styles.profileLabel
                        }
                      >
                        Okul
                      </Text>

                      <Text
                        style={
                          styles.profileValue
                        }
                      >
                        {selectedUser.school ||
                          "Belirtilmemiş"}
                      </Text>
                    </View>

                    <View
                      style={
                        styles.profileDetailRow
                      }
                    >
                      <Text
                        style={
                          styles.profileLabel
                        }
                      >
                        Bölüm
                      </Text>

                      <Text
                        style={
                          styles.profileValue
                        }
                      >
                        {selectedUser.department ||
                          "Belirtilmemiş"}
                      </Text>
                    </View>

                    <View
                      style={
                        styles.profileDetailRow
                      }
                    >
                      <Text
                        style={
                          styles.profileLabel
                        }
                      >
                        Rol
                      </Text>

                      <Text
                        style={
                          styles.profileValue
                        }
                      >
                        {selectedUser.role ||
                          "Belirtilmemiş"}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() =>
                      deleteUser(
                        selectedUser
                      )
                    }
                    disabled={
                      deletingUserId ===
                      selectedUser.id
                    }
                    style={
                      styles.deleteUserButton
                    }
                  >
                    <Text
                      style={
                        styles.deleteUserButtonText
                      }
                    >
                      {deletingUserId ===
                      selectedUser.id
                        ? "Siliniyor..."
                        : "Bu Üyeyi Kalıcı Olarak Sil"}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      setSelectedUser(
                        null
                      )
                    }
                    style={
                      styles.closeButton
                    }
                  >
                    <Text
                      style={
                        styles.closeButtonText
                      }
                    >
                      Kapat
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* ==================================================
                KULÜP BAŞKANI GÜNCELLEME
            ================================================== */}

            {presidentEditVisible &&
              selectedClub && (
                <View
                  style={
                    styles.profileOverlay
                  }
                >
                  <View
                    style={
                      styles.presidentModal
                    }
                  >
                    <Text
                      style={
                        styles.presidentModalTitle
                      }
                    >
                      Kulüp Başkanını Güncelle
                    </Text>

                    <Text
                      style={
                        styles.presidentModalClub
                      }
                    >
                      {
                        selectedClub.name
                      }
                    </Text>

                  <Text
  style={styles.presidentModalLabel}
>
  Yeni Kulüp Başkanı
</Text>

{/* BAŞKAN ARAMA */}

<View
  style={styles.presidentSearchBox}
>
  <TextInput
    value={presidentSearch}
    onChangeText={
      setPresidentSearch
    }
    placeholder="İsim veya soyisim ara..."
    placeholderTextColor="rgba(255,255,255,0.40)"
    style={
      styles.presidentSearchInput
    }
    autoCapitalize="words"
    autoCorrect={false}
  />

  {presidentSearch.length > 0 && (
    <Pressable
      onPress={() =>
        setPresidentSearch("")
      }
      style={
        styles.presidentSearchClear
      }
    >
      <Text
        style={
          styles.presidentSearchClearText
        }
      >
        ×
      </Text>
    </Pressable>
  )}
</View>

{/* BAŞKAN ADAYLARI */}

<View
  style={styles.presidentChoices}
>
  {filteredPresidentCandidates.length === 0 ? (
    <Text
      style={styles.noPresidentResult}
    >
      Aramanızla eşleşen aday bulunamadı.
    </Text>
  ) : (
    filteredPresidentCandidates.map(
      (user) => (
        <Pressable
          key={user.id}
          onPress={async () => {
            await changeClubPresident(
              selectedClub,
              user.id
            );

            setPresidentEditVisible(
              false
            );

            setSelectedClub(null);
            setPresidentSearch("");
          }}
          disabled={
            changingPresidentId ===
            selectedClub.id
          }
          style={
            styles.presidentChoice
          }
        >
          <Text
            style={
              styles.presidentChoiceText
            }
          >
            {user.first_name}{" "}
            {user.last_name}
          </Text>
        </Pressable>
      )
    )
  )}
</View>

                    {changingPresidentId ===
                    selectedClub.id ? (
                      <Text
                        style={
                          styles.processingText
                        }
                      >
                        Başkan güncelleniyor...
                      </Text>
                    ) : null}

                    <Pressable
                      onPress={() => {
                        setPresidentEditVisible(
                          false
                        );
                        setSelectedClub(
                          null
                        );
                      }}
                      style={
                        styles.closeButton
                      }
                    >
                      <Text
                        style={
                          styles.closeButtonText
                        }
                      >
                        Vazgeç
                      </Text>
                    </Pressable>
                  </View>
                </View>
             
    )}
            {/* ==================================================
                KULÜP BİLGİLERİ MODALI
            ================================================== */}

            {clubEditVisible &&
              selectedClub && (
                <View
                  style={
                    styles.profileOverlay
                  }
                >
                  <View
                    style={
                      styles.clubEditModal
                    }
                  >
                    <Text
                      style={
                        styles.clubModalTitle
                      }
                    >
                      Kulüp Bilgilerini Güncelle
                    </Text>

                    <AuthInput
                      label="Kulüp Adı"
                      value={
                        clubForm.name
                      }
                      onChangeText={(value) =>
                        setClubForm(
                          (current) => ({
                            ...current,
                            name: value,
                          })
                        )
                      }
                    />

                    <AuthInput
                      label="Açıklama"
                      multiline
                      value={
                        clubForm.description
                      }
                      onChangeText={(value) =>
                        setClubForm(
                          (current) => ({
                            ...current,
                            description:
                              value,
                          })
                        )
                      }
                    />

                    <AuthInput
                      label="Faaliyet Alanları"
                      value={
                        clubForm.activities
                      }
                      onChangeText={(value) =>
                        setClubForm(
                          (current) => ({
                            ...current,
                            activities:
                              value,
                          })
                        )
                      }
                    />

                    <AuthInput
                      label="Buluşma Düzeni"
                      value={
                        clubForm.meetingSchedule
                      }
                      onChangeText={(value) =>
                        setClubForm(
                          (current) => ({
                            ...current,
                            meetingSchedule:
                              value,
                          })
                        )
                      }
                    />

                    <AuthInput
                      label="Konum"
                      value={
                        clubForm.location
                      }
                      onChangeText={(value) =>
                        setClubForm(
                          (current) => ({
                            ...current,
                            location:
                              value,
                          })
                        )
                      }
                    />

                    <GradientButton
                      disabled={
                        savingClub
                      }
                      onPress={
                        updateClub
                      }
                      title={
                        savingClub
                          ? "Güncelleniyor..."
                          : "Değişiklikleri Kaydet"
                      }
                    />

                    <Pressable
                      onPress={() => {
                        setClubEditVisible(
                          false
                        );
                        setSelectedClub(
                          null
                        );
                      }}
                      style={
                        styles.closeButton
                      }
                    >
                      <Text
                        style={
                          styles.closeButtonText
                        }
                      >
                        Vazgeç
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}
                        </View>
        </ScrollView>

        {/* ==================================================
            ALT NAVİGASYON
        ================================================== */}

        <View
          style={
            styles.bottomNavigation
          }
        >
          <Pressable
            onPress={() =>
              setActiveTab("home")
            }
            style={
              styles.bottomNavItem
            }
          >
            <View
              style={[
                styles.bottomNavIcon,
                activeTab === "home" &&
                  styles.bottomNavIconActive,
              ]}
            >
              <Text
                style={
                  styles.bottomNavIconText
                }
              >
                ⌂
              </Text>
            </View>

            <Text
              style={[
                styles.bottomNavLabel,
                activeTab === "home" &&
                  styles.bottomNavLabelActive,
              ]}
            >
              Ana Sayfa
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setActiveTab(
                "clubManagement"
              )
            }
            style={
              styles.bottomNavItem
            }
          >
            <View
              style={[
                styles.bottomNavIcon,
                activeTab ===
                  "clubManagement" &&
                  styles.bottomNavIconActive,
              ]}
            >
              <Text
                style={
                  styles.bottomNavIconText
                }
              >
                🏛️
              </Text>
            </View>

            <Text
              style={[
                styles.bottomNavLabel,
                activeTab ===
                  "clubManagement" &&
                  styles.bottomNavLabelActive,
              ]}
            >
              Kulüp Yönetimi
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setActiveTab(
                "members"
              )
            }
            style={
              styles.bottomNavItem
            }
          >
            <View
              style={[
                styles.bottomNavIcon,
                activeTab === "members" &&
                  styles.bottomNavIconActive,
              ]}
            >
              <Text
                style={
                  styles.bottomNavIconText
                }
              >
                👥
              </Text>
            </View>

            <Text
              style={[
                styles.bottomNavLabel,
                activeTab === "members" &&
                  styles.bottomNavLabelActive,
              ]}
            >
              Üye Yönetimi
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setActiveTab("clubs")
            }
            style={
              styles.bottomNavItem
            }
          >
            <View
              style={[
                styles.bottomNavIcon,
                activeTab === "clubs" &&
                  styles.bottomNavIconActive,
              ]}
            >
              <Text
                style={
                  styles.bottomNavIconText
                }
              >
                🏢
              </Text>
            </View>

            <Text
              style={[
                styles.bottomNavLabel,
                activeTab === "clubs" &&
                  styles.bottomNavLabelActive,
              ]}
            >
              Kulüpler
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setActiveTab("profile")
            }
            style={
              styles.bottomNavItem
            }
          >
            <View
              style={[
                styles.bottomNavIcon,
                activeTab === "profile" &&
                  styles.bottomNavIconActive,
              ]}
            >
              <Text
                style={
                  styles.bottomNavIconText
                }
              >
                👤
              </Text>
            </View>

            <Text
              style={[
                styles.bottomNavLabel,
                activeTab === "profile" &&
                  styles.bottomNavLabelActive,
              ]}
            >
              Profil
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </AuthBackground>
  );
}

/* ============================================================
   STYLES
============================================================ */

const styles =
  StyleSheet.create({
    safeArea: {
      flex: 1,
    },

    scroll: {
      flexGrow: 1,
      paddingBottom: 120,
    },

    content: {
      marginHorizontal: "auto",
      maxWidth: 820,
      paddingHorizontal: 20,
      paddingTop: 28,
      width: "100%",
    },

    header: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 18,
    },

    headerTitleArea: {
      flex: 1,
      minWidth: 0,
    },

    kicker: {
      color: "#A78BFA",
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 1,
      marginBottom: 4,
    },

    title: {
      color: colors.text,
      fontSize: 27,
      fontWeight: "900",
    },

    logout: {
      backgroundColor:
        "rgba(255,255,255,0.06)",
      borderColor:
        "rgba(255,255,255,0.12)",
      borderRadius: 11,
      borderWidth: 1,
      paddingHorizontal: 13,
      paddingVertical: 9,
    },

    logoutText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
    },

    error: {
      color: "#FCA5A5",
      fontSize: 13,
      marginBottom: 12,
    },

    message: {
      color: "#86EFAC",
      fontSize: 13,
      marginBottom: 12,
    },

    card: {
      marginBottom: 16,
    },

    /* ========================================================
       ANA SAYFA
    ======================================================== */

    adminWelcome: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 470,
      paddingBottom: 70,
      paddingTop: 60,
    },

    adminLogoGlow: {
      alignItems: "center",
      backgroundColor:
        "rgba(99,102,241,0.18)",
      borderColor:
        "rgba(167,139,250,0.45)",
      borderRadius: 56,
      borderWidth: 1,
      elevation: 15,
      height: 112,
      justifyContent: "center",
      shadowColor: "#8B5CF6",
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.35,
      shadowRadius: 18,
      width: 112,
    },

    adminLogoImage: {
      borderRadius: 48,
      height: 92,
      width: 92,
    },

    adminLogoText: {
      color: "#FFFFFF",
      fontSize: 48,
      fontWeight: "900",
    },

    welcomeTitle: {
      color: "#FFFFFF",
      fontSize: 34,
      fontWeight: "900",
      letterSpacing: 0.6,
      marginTop: 22,
    },

    welcomeSubtitle: {
      color: "#C4B5FD",
      fontSize: 22,
      fontWeight: "800",
      marginTop: 5,
    },

    welcomeDescription: {
      color:
        "rgba(255,255,255,0.58)",
      fontSize: 13,
      marginTop: 10,
      textAlign: "center",
    },

    /* ========================================================
       YÖNETİM KARTLARI
    ======================================================== */

    managementCard: {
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

    managementIconBox: {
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

    managementIcon: {
      fontSize: 21,
    },

    managementContent: {
      flex: 1,
      marginLeft: 13,
    },

    managementTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },

    managementDescription: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 4,
    },

    managementArrow: {
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 10,
    },

    managementArrowText: {
      color: "#A5B4FC",
      fontSize: 22,
      fontWeight: "700",
    },

    /* ========================================================
       YENİ KULÜP
    ======================================================== */

    createClubHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 18,
    },

    createClubTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
    },

    help: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },

    createClubClose: {
      alignItems: "center",
      backgroundColor:
        "rgba(255,255,255,0.05)",
      borderColor:
        "rgba(255,255,255,0.14)",
      borderRadius: 12,
      borderWidth: 1,
      height: 36,
      justifyContent: "center",
      width: 36,
    },

    createClubCloseText: {
      color: colors.text,
      fontSize: 22,
      fontWeight: "400",
    },

    form: {
      gap: 10,
    },

    selectLabel: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
      marginTop: 5,
    },

    userChoices: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },

    choice: {
      borderColor:
        "rgba(255,255,255,0.18)",
      borderRadius: 11,
      borderWidth: 1,
      padding: 10,
    },

    choiceSelected: {
      backgroundColor:
        "rgba(109,40,217,0.35)",
      borderColor: "#A78BFA",
    },

    choiceText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
    },

    /* ========================================================
       ÜYE YÖNETİMİ
    ======================================================== */

    memberList: {
      backgroundColor: "transparent",
      marginTop: 6,
      overflow: "hidden",
    },

    memberSearchWrapper: {
      alignItems: "flex-end",
      marginBottom: 12,
    },

    memberSearchBox: {
      alignItems: "center",
      backgroundColor: "transparent",
      borderColor:
        "rgba(167,139,250,0.22)",
      borderRadius: 19,
      borderWidth: 1,
      height: 38,
      justifyContent: "center",
      width: 42,
    },

    memberSearchBoxExpanded: {
      alignSelf: "stretch",
      backgroundColor:
        "rgba(255,255,255,0.045)",
      borderColor:
        "rgba(167,139,250,0.42)",
      borderRadius: 15,
      flexDirection: "row",
      height: 46,
      justifyContent: "center",
      paddingHorizontal: 4,
      width: "100%",
    },

    memberSearchInput: {
      backgroundColor: "transparent",
      borderWidth: 0,
      color: colors.text,
      flex: 1,
      fontSize: 13,
      height: "100%",
      outlineStyle: "none",
      paddingHorizontal: 14,
    },

    memberSearchIcon: {
      alignItems: "center",
      height: 26,
      justifyContent: "center",
      marginHorizontal: 6,
      position: "relative",
      width: 26,
    },

    searchLens: {
      borderColor: "#FFFFFF",
      borderRadius: 8,
      borderWidth: 2,
      height: 15,
      left: 2,
      position: "absolute",
      top: 2,
      width: 15,
    },

    searchHandle: {
      backgroundColor: "#FFFFFF",
      borderRadius: 2,
      height: 2,
      position: "absolute",
      right: 1,
      top: 17,
      transform: [
        {
          rotate: "45deg",
        },
      ],
      width: 9,
    },

    memberSearchClear: {
      alignItems: "center",
      height: 32,
      justifyContent: "center",
      marginRight: 6,
      width: 32,
    },

    memberSearchClearText: {
      color: "#FFFFFF",
      fontSize: 24,
      fontWeight: "300",
      lineHeight: 26,
    },

    memberRow: {
      alignItems: "center",
      borderBottomColor:
        "rgba(255,255,255,0.08)",
      borderBottomWidth: 1,
      flexDirection: "row",
      minHeight: 58,
      paddingHorizontal: 15,
    },

    memberName: {
      color: colors.text,
      flex: 1,
      fontSize: 13,
      fontWeight: "700",
    },

    memberRole: {
      color: "#C4B5FD",
      fontSize: 11,
      fontWeight: "700",
      marginHorizontal: 15,
      minWidth: 95,
    },

    profileArrow: {
      color: "#FFFFFF",
      fontSize: 19,
      fontWeight: "700",
    },

    noMemberText: {
      color: colors.muted,
      fontSize: 13,
      paddingVertical: 30,
      textAlign: "center",
    },

    /* ========================================================
       KULÜPLER
    ======================================================== */

    clubList: {
      gap: 14,
    },

    clubAdminCard: {
      backgroundColor:
        "rgba(255,255,255,0.04)",
      borderColor:
        "rgba(255,255,255,0.10)",
      borderRadius: 16,
      borderWidth: 1,
      overflow: "hidden",
    },

    clubHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 17,
      paddingVertical: 18,
    },

    clubAdminName: {
      color: colors.text,
      flex: 1,
      fontSize: 17,
      fontWeight: "800",
    },

    clubExpandArrow: {
      color: "#FFFFFF",
      fontSize: 19,
      fontWeight: "700",
      marginLeft: 12,
    },

    clubDetails: {
      paddingHorizontal: 17,
      paddingBottom: 17,
    },

    clubAdminDescription: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 8,
    },

    clubInfoRow: {
      alignItems: "center",
      borderBottomColor:
        "rgba(255,255,255,0.08)",
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 10,
    },

    clubInfoLabel: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: "700",
    },

    clubInfoValue: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "800",
      maxWidth: "60%",
      textAlign: "right",
    },

    clubActions: {
      flexDirection: "row",
      gap: 8,
      marginTop: 14,
    },

    smallClubButton: {
      backgroundColor:
        "rgba(79,70,229,0.30)",
      borderColor:
        "rgba(129,140,248,0.35)",
      borderRadius: 11,
      borderWidth: 1,
      flex: 1,
      padding: 11,
    },

    smallClubButtonText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
      textAlign: "center",
    },

    smallPresidentButton: {
      backgroundColor:
        "rgba(124,58,237,0.25)",
      borderColor:
        "rgba(167,139,250,0.35)",
      borderRadius: 11,
      borderWidth: 1,
      flex: 1,
      padding: 11,
    },

    smallPresidentButtonText: {
      color: "#DDD6FE",
      fontSize: 11,
      fontWeight: "800",
      textAlign: "center",
    },

    deleteClubButton: {
      backgroundColor:
        "rgba(220,38,38,0.15)",
      borderColor:
        "rgba(248,113,113,0.45)",
      borderRadius: 11,
      borderWidth: 1,
      marginTop: 10,
      padding: 12,
    },

    deleteClubButtonText: {
      color: "#FCA5A5",
      fontSize: 11,
      fontWeight: "800",
      textAlign: "center",
    },

    emptyClubCard: {
      padding: 20,
    },

    emptyClubText: {
      color: colors.muted,
      fontSize: 13,
      textAlign: "center",
    },

    loader: {
      marginTop: 20,
    },

    /* ========================================================
       PROFİL
    ======================================================== */

    profilePage: {
      alignItems: "center",
      paddingTop: 60,
    },

    profilePageAvatar: {
      alignItems: "center",
      backgroundColor:
        "rgba(99,102,241,0.25)",
      borderColor:
        "rgba(167,139,250,0.40)",
      borderRadius: 48,
      borderWidth: 1,
      height: 96,
      justifyContent: "center",
      width: 96,
    },

    profilePageAvatarText: {
      color: "#FFFFFF",
      fontSize: 38,
      fontWeight: "900",
    },

    profilePageTitle: {
      color: "#FFFFFF",
      fontSize: 24,
      fontWeight: "900",
      marginTop: 18,
    },

    profilePageSubtitle: {
      color: colors.muted,
      fontSize: 13,
      marginTop: 5,
    },

    /* ========================================================
       PROFİL MODAL
    ======================================================== */

    profileOverlay: {
      alignItems: "center",
      backgroundColor:
        "rgba(5,7,20,0.78)",
      bottom: 0,
      justifyContent: "center",
      left: 0,
      padding: 20,
      position: "absolute",
      right: 0,
      top: 0,
      zIndex: 50,
    },

    profileModal: {
      backgroundColor: "#171126",
      borderColor:
        "rgba(167,139,250,0.35)",
      borderRadius: 22,
      borderWidth: 1,
      maxWidth: 500,
      padding: 24,
      width: "92%",
    },

    profileAvatar: {
      alignItems: "center",
      alignSelf: "center",
      backgroundColor:
        "rgba(109,40,217,0.35)",
      borderColor:
        "rgba(167,139,250,0.45)",
      borderRadius: 38,
      borderWidth: 1,
      height: 76,
      justifyContent: "center",
      width: 76,
    },

    profileAvatarText: {
      color: "#FFFFFF",
      fontSize: 30,
      fontWeight: "900",
    },

    profileName: {
      color: colors.text,
      fontSize: 21,
      fontWeight: "900",
      marginTop: 16,
      textAlign: "center",
    },

    profileRole: {
      color: "#C4B5FD",
      fontSize: 12,
      fontWeight: "800",
      marginTop: 5,
      textAlign: "center",
    },

    profileDetails: {
      marginTop: 20,
    },

    profileDetailRow: {
      alignItems: "center",
      borderBottomColor:
        "rgba(255,255,255,0.08)",
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 12,
    },

    profileLabel: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: "700",
    },

    profileValue: {
      color: colors.text,
      flex: 1,
      fontSize: 12,
      fontWeight: "800",
      marginLeft: 15,
      textAlign: "right",
    },

    deleteUserButton: {
      backgroundColor:
        "rgba(220,38,38,0.15)",
      borderColor:
        "rgba(248,113,113,0.45)",
      borderRadius: 11,
      borderWidth: 1,
      marginTop: 18,
      padding: 12,
    },

    deleteUserButtonText: {
      color: "#FCA5A5",
      fontSize: 11,
      fontWeight: "800",
      textAlign: "center",
    },

    closeButton: {
      borderColor:
        "rgba(255,255,255,0.18)",
      borderRadius: 11,
      borderWidth: 1,
      marginTop: 10,
      padding: 11,
    },

    closeButtonText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
      textAlign: "center",
    },

    /* ========================================================
       BAŞKAN MODAL
    ======================================================== */

    presidentModal: {
      backgroundColor: "#171126",
      borderColor:
        "rgba(167,139,250,0.35)",
      borderRadius: 22,
      borderWidth: 1,
      maxWidth: 520,
      padding: 24,
      width: "92%",
    },

    presidentModalTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "900",
      textAlign: "center",
    },

    presidentModalClub: {
      color: "#C4B5FD",
      fontSize: 13,
      fontWeight: "700",
      marginTop: 8,
      textAlign: "center",
    },

    presidentModalLabel: {
      color: colors.text,
      fontSize: 13,
      fontWeight: "700",
      marginTop: 20,
    },
    successMessage: {
  alignItems: "center",
  backgroundColor:
    "rgba(34,197,94,0.10)",
  borderColor:
    "rgba(74,222,128,0.30)",
  borderRadius: 12,
  borderWidth: 1,
  flexDirection: "row",
  marginBottom: 16,
  paddingHorizontal: 14,
  paddingVertical: 11,
},

successIcon: {
  alignItems: "center",
  backgroundColor:
    "rgba(34,197,94,0.18)",
  borderRadius: 10,
  color: "#86EFAC",
  fontSize: 15,
  fontWeight: "900",
  height: 28,
  lineHeight: 28,
  marginRight: 10,
  textAlign: "center",
  width: 28,
},

successMessageText: {
  color: "#86EFAC",
  flex: 1,
  fontSize: 12,
  fontWeight: "700",
},

presidentSearchBox: {
  alignItems: "center",
  backgroundColor:
    "rgba(255,255,255,0.045)",
  borderColor:
    "rgba(167,139,250,0.35)",
  borderRadius: 12,
  borderWidth: 1,
  flexDirection: "row",
  height: 44,
  marginTop: 10,
  paddingLeft: 12,
  paddingRight: 4,
},

presidentSearchInput: {
  color: colors.text,
  flex: 1,
  fontSize: 12,
  height: "100%",
  outlineStyle: "none",
  paddingHorizontal: 6,
},

presidentSearchClear: {
  alignItems: "center",
  height: 34,
  justifyContent: "center",
  width: 34,
},

presidentSearchClearText: {
  color: "#FFFFFF",
  fontSize: 23,
  fontWeight: "300",
},

noPresidentResult: {
  color: colors.muted,
  fontSize: 12,
  marginTop: 14,
  paddingVertical: 12,
  textAlign: "center",
},
    presidentChoices: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 10,
    },

    presidentChoice: {
      backgroundColor:
        "rgba(255,255,255,0.05)",
      borderColor:
        "rgba(255,255,255,0.15)",
      borderRadius: 10,
      borderWidth: 1,
      paddingHorizontal: 10,
      paddingVertical: 9,
    },

    presidentChoiceText: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "700",
    },

    processingText: {
      color: "#C4B5FD",
      fontSize: 10,
      marginTop: 8,
    },

    /* ========================================================
       KULÜP DÜZENLEME MODAL
    ======================================================== */

    clubEditModal: {
      backgroundColor: "#171126",
      borderColor:
        "rgba(167,139,250,0.35)",
      borderRadius: 22,
      borderWidth: 1,
      maxWidth: 500,
      padding: 24,
      width: "92%",
    },

    clubModalTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "800",
      marginBottom: 18,
    },

    /* ========================================================
       ALT MENÜ
    ======================================================== */

    bottomNavigation: {
      alignItems: "center",
      backgroundColor:
        "rgba(10,12,35,0.97)",
      borderColor:
        "rgba(255,255,255,0.12)",
      borderRadius: 26,
      borderWidth: 1,
      bottom: 14,
      flexDirection: "row",
      justifyContent: "space-around",
      left: 10,
      paddingHorizontal: 6,
      paddingVertical: 8,
      position: "absolute",
      right: 10,
      shadowColor: "#000000",
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.28,
      shadowRadius: 18,
      elevation: 18,
    },

    bottomNavItem: {
      alignItems: "center",
      flex: 1,
      justifyContent: "center",
      minHeight: 55,
    },

    bottomNavIcon: {
      alignItems: "center",
      borderRadius: 12,
      height: 34,
      justifyContent: "center",
      width: 44,
    },

    bottomNavIconActive: {
      backgroundColor:
        "rgba(99,102,241,0.35)",
    },

    bottomNavIconText: {
      fontSize: 18,
    },

    bottomNavLabel: {
      color:
        "rgba(255,255,255,0.52)",
      fontSize: 8,
      fontWeight: "700",
      marginTop: 4,
      textAlign: "center",
    },

    bottomNavLabelActive: {
      color: "#FFFFFF",
    },
  });