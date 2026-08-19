import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import AuthBackground from "../components/auth/AuthBackground";
import AuthCard from "../components/auth/AuthCard";
import ClubifyLogo from "../components/auth/ClubifyLogo";
import PressableCard from "../components/home/PressableCard";
import SectionHeader from "../components/home/SectionHeader";
import { colors, gradientColors } from "../constants/design";
import { canManageClub } from "../constants/permissions";
import { managementAreas } from "../constants/presidentData";
import { apiRequest, getApiBaseUrl } from "../services/api";
import { logoutUser } from "../services/authService";

export default function PresidentDashboardScreen({
  navigation,
  route,
}) {
  const access = route.params?.access;

  const [entry] = useState(
    () => new Animated.Value(0)
  );

  const [requests, setRequests] = useState([]);
  const [requestError, setRequestError] =
    useState("");
  const [
    updatingRequestId,
    setUpdatingRequestId,
  ] = useState(null);

  const [
    selectedRequestIds,
    setSelectedRequestIds,
  ] = useState([]);

  const [batchLoading, setBatchLoading] =
    useState(false);

  const [selectedProfile, setSelectedProfile] =
    useState(null);

  const [requestsVisible, setRequestsVisible] =
    useState(false);

  useEffect(() => {
    Animated.timing(entry, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [entry]);

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      if (!access?.club?.id) {
        return;
      }

      try {
        setRequestError("");

        const data = await apiRequest(
          `/clubs/${access.club.id}/membership-requests`
        );

        if (active) {
          setRequests(data?.requests || []);
          setSelectedRequestIds([]);
        }
      } catch (cause) {
        if (active) {
          setRequestError(
            cause?.message ||
              "Üyelik istekleri yüklenemedi."
          );
        }
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [access?.club?.id]);

  if (
    !access?.club ||
    !canManageClub(
      access,
      access?.club?.id
    )
  ) {
    return (
      <AuthBackground>
        <SafeAreaView style={styles.denied}>
          <Text style={styles.deniedIcon}>
            ⌁
          </Text>

          <Text style={styles.deniedTitle}>
            Erişim engellendi
          </Text>

          <Text style={styles.deniedText}>
            Bu sayfaya erişim yetkiniz
            bulunmamaktadır.
          </Text>
        </SafeAreaView>
      </AuthBackground>
    );
  }

  const profile = access?.profile || {};

  const name = `${profile.first_name || profile.firstName || ""} ${
    profile.last_name || profile.lastName || ""
  }`.trim();

  const decideRequest = async (
    membershipId,
    status
  ) => {
    setUpdatingRequestId(membershipId);
    setRequestError("");

    try {
      await apiRequest(
        `/clubs/${access.club.id}/membership-requests/${membershipId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
          }),
        }
      );

      setRequests((current) =>
        current.filter(
          (request) =>
            request.id !== membershipId
        )
      );

      setSelectedRequestIds((current) =>
        current.filter(
          (id) => id !== membershipId
        )
      );
    } catch (cause) {
      setRequestError(
        cause?.message ||
          "Üyelik isteği güncellenemedi."
      );
    } finally {
      setUpdatingRequestId(null);
    }
  };

  /*
   * REDDETME
   *
   * Web'de window.confirm kullanılır.
   * Mobilde Alert.alert kullanılır.
   */
  const rejectRequest = (
    membershipId,
    studentName
  ) => {
    if (
      updatingRequestId ||
      batchLoading
    ) {
      return;
    }

    const message = `${studentName} adlı öğrencinin üyelik isteğini reddetmek istediğinize emin misiniz?`;

    if (Platform.OS === "web") {
      const confirmed =
        window.confirm(
          `Üyelik İsteğini Reddet\n\n${message}`
        );

      if (confirmed) {
        decideRequest(
          membershipId,
          "rejected"
        );
      }

      return;
    }

    Alert.alert(
      "Üyelik İsteğini Reddet",
      message,
      [
        {
          text: "Vazgeç",
          style: "cancel",
        },
        {
          text: "Reddet",
          style: "destructive",
          onPress: () =>
            decideRequest(
              membershipId,
              "rejected"
            ),
        },
      ]
    );
  };

  const toggleSelection = (
    membershipId
  ) => {
    setSelectedRequestIds(
      (current) =>
        current.includes(membershipId)
          ? current.filter(
              (id) =>
                id !== membershipId
            )
          : [
              ...current,
              membershipId,
            ]
    );
  };

const approveSelected = () => {
  if (
    !selectedRequestIds.length ||
    batchLoading
  ) {
    return;
  }

  const run = async () => {
    setBatchLoading(true);
    setRequestError("");

    try {
      const data = await apiRequest(
        `/clubs/${access.club.id}/membership-requests/approve-batch`,
        {
          method: "POST",
          body: JSON.stringify({
            membershipIds:
              selectedRequestIds,
          }),
        }
      );

      const approvedIds = new Set(
        (data?.approved || []).map(
          (item) => item.id
        )
      );

      setRequests((current) =>
        current.filter(
          (request) =>
            !approvedIds.has(request.id)
        )
      );

      setSelectedRequestIds([]);
      setRequestError("");
    } catch (cause) {
      setRequestError(
        cause?.message ||
          "Seçilen üyelik istekleri onaylanamadı."
      );
    } finally {
      setBatchLoading(false);
    }
  };

  const confirmMessage =
    `${selectedRequestIds.length} üyelik isteğini onaylamak istediğinize emin misiniz?`;

  // WEB
  if (Platform.OS === "web") {
    const confirmed =
      window.confirm(
        `Seçilenleri Onayla\n\n${confirmMessage}`
      );

    if (confirmed) {
      run();
    }

    return;
  }

  // TELEFON / TABLET
  Alert.alert(
    "Seçilenleri Onayla",
    confirmMessage,
    [
      {
        text: "Vazgeç",
        style: "cancel",
      },
      {
        text: "Onayla",
        onPress: run,
      },
    ]
  );
};
  const openProfile = async (
    membershipId
  ) => {
    try {
      setRequestError("");

      const data =
        await apiRequest(
          `/clubs/${access.club.id}/membership-requests/${membershipId}`
        );

      setSelectedProfile(
        data?.request || null
      );
    } catch (cause) {
      setRequestError(
        cause?.message ||
          "Öğrenci profili yüklenemedi."
      );
    }
  };

  const handleLogout = async () => {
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

  return (
    <AuthBackground>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safeArea}
      >
        <Animated.View
          style={[
            styles.flex,
            {
              opacity: entry,
              transform: [
                {
                  translateY:
                    entry.interpolate({
                      inputRange: [0, 1],
                      outputRange: [18, 0],
                    }),
                },
              ],
            },
          ]}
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

              {/* HEADER */}

              <View style={styles.hero}>
                <View style={styles.clubLogo}>
                  {access.club.logo_url ? (
                    <Text
                      style={
                        styles.logoFallback
                      }
                    >
                      ⌘
                    </Text>
                  ) : (
                    <ClubifyLogo compact />
                  )}
                </View>

                <View style={styles.heroCopy}>
                  <Text
                    style={styles.kicker}
                  >
                    KULÜP BAŞKAN PANELİ
                  </Text>

                  <Text
                    style={styles.clubName}
                  >
                    {access.club.name}
                  </Text>

                  <Text
                    style={styles.welcome}
                  >
                    Hoş geldin,{" "}
                    {name || "Başkan"}.
                  </Text>
                </View>

                <Pressable
                  onPress={
                    handleLogout
                  }
                  style={
                    styles.logoutButton
                  }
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

              {/* BİLGİ */}

              <AuthCard
                style={styles.notice}
              >
                <Text
                  style={styles.noticeIcon}
                >
                  ✦
                </Text>

                <View
                  style={
                    styles.noticeCopy
                  }
                >
                  <Text
                    style={
                      styles.noticeTitle
                    }
                  >
                    Yönetim alanınız güvende
                  </Text>

                  <Text
                    style={
                      styles.noticeText
                    }
                  >
                    Yalnızca{" "}
                    {access.club.name}{" "}
                    kulübüne ait işlemleri
                    görüntüleyebilir ve
                    yönetebilirsiniz.
                  </Text>
                </View>
              </AuthCard>

              {/* ÜYELİK İSTEKLERİ */}

              <Pressable
                onPress={() =>
                  setRequestsVisible(
                    (current) =>
                      !current
                  )
                }
                style={
                  styles.requestManagementCard
                }
              >
                <View
                  style={
                    styles.requestManagementIcon
                  }
                >
                  <Text
                    style={
                      styles.requestManagementIconText
                    }
                  >
                    👥
                  </Text>
                </View>

                <View
                  style={
                    styles.requestManagementContent
                  }
                >
                  <Text
                    style={
                      styles.requestManagementTitle
                    }
                  >
                    Üyelik İstekleri
                  </Text>

                  <Text
                    style={
                      styles.requestManagementDescription
                    }
                  >
                    Bekleyen üyelik
                    başvurularını yönet
                  </Text>
                </View>

                {requests.length > 0 && (
                  <View
                    style={
                      styles.requestCountBadge
                    }
                  >
                    <Text
                      style={
                        styles.requestCountText
                      }
                    >
                      {requests.length}
                    </Text>
                  </View>
                )}

                <Text
                  style={
                    styles.requestManagementArrow
                  }
                >
                  {requestsVisible
                    ? "↓"
                    : "→"}
                </Text>
              </Pressable>

              {requestError ? (
                <Text
                  style={
                    styles.requestError
                  }
                >
                  {requestError}
                </Text>
              ) : null}

              {requestsVisible && (
                <View
                  style={
                    styles.requestsPanel
                  }
                >
                  {requests.length ===
                  0 ? (
                    <AuthCard
                      style={
                        styles.emptyRequests
                      }
                    >
                      <Text
                        style={
                          styles.emptyRequestsText
                        }
                      >
                        Bekleyen üyelik
                        isteği bulunmuyor.
                      </Text>
                    </AuthCard>
                  ) : (
                    <>
                      {/* TOPLU SEÇİM */}

                      <View
                        style={
                          styles.bulkBar
                        }
                      >
                        <Pressable
                          onPress={() =>
                            setSelectedRequestIds(
                              selectedRequestIds.length ===
                                requests.length
                                ? []
                                : requests.map(
                                    (
                                      request
                                    ) =>
                                      request.id
                                  )
                            )
                          }
                          style={
                            styles.selectAllButton
                          }
                        >
                          <View
                            style={[
                              styles.requestCheckbox,
                              selectedRequestIds.length ===
                                requests.length &&
                                requests.length >
                                  0 &&
                                styles.requestCheckboxSelected,
                            ]}
                          >
                            {selectedRequestIds.length ===
                              requests.length &&
                              requests.length >
                                0 && (
                                <Text
                                  style={
                                    styles.requestCheckboxIcon
                                  }
                                >
                                  ✓
                                </Text>
                              )}
                          </View>

                          <Text
                            style={
                              styles.selectAllText
                            }
                          >
                            Tümünü Seç
                          </Text>
                        </Pressable>

                        <Pressable
                          disabled={
                            !selectedRequestIds.length ||
                            batchLoading
                          }
                          onPress={
                            approveSelected
                          }
                          style={[
                            styles.bulkApprove,
                            (!selectedRequestIds.length ||
                              batchLoading) &&
                              styles.disabledButton,
                          ]}
                        >
                          <Text
                            style={
                              styles.bulkApproveIcon
                            }
                          >
                            ✓
                          </Text>

                          <Text
                            style={
                              styles.bulkApproveText
                            }
                          >
                            {batchLoading
                              ? "Onaylanıyor..."
                              : selectedRequestIds.length
                              ? `Onayla (${selectedRequestIds.length})`
                              : "Seçilenleri Onayla"}
                          </Text>
                        </Pressable>
                      </View>

                      {/* İSTEK LİSTESİ */}

                      <View
                        style={
                          styles.requestList
                        }
                      >
                        {requests.map(
                          (request) => {
                            const studentName =
                              `${request.first_name || ""} ${
                                request.last_name || ""
                              }`.trim();

                            const isUpdating =
                              updatingRequestId ===
                              request.id;

                            const selected =
                              selectedRequestIds.includes(
                                request.id
                              );

                            return (
                              <View
                                key={
                                  request.id
                                }
                                style={
                                  styles.requestRow
                                }
                              >
                                {/* SEÇ */}

                                <Pressable
                                  onPress={() =>
                                    toggleSelection(
                                      request.id
                                    )
                                  }
                                  style={[
                                    styles.requestCheckbox,
                                    selected &&
                                      styles.requestCheckboxSelected,
                                  ]}
                                >
                                  {selected && (
                                    <Text
                                      style={
                                        styles.requestCheckboxIcon
                                      }
                                    >
                                      ✓
                                    </Text>
                                  )}
                                </Pressable>

                                {/* PROFİL */}

                                <Pressable
                                  onPress={() =>
                                    openProfile(
                                      request.id
                                    )
                                  }
                                  style={
                                    styles.requestProfileButton
                                  }
                                >
                                  <View
                                    style={
                                      styles.requestAvatar
                                    }
                                  >
                                    {request.avatar_url ? (
                                      <Image
                                        source={{
                                          uri:
                                            request.avatar_url.startsWith(
                                              "http"
                                            )
                                              ? request.avatar_url
                                              : `${getApiBaseUrl().replace(
                                                  /\/api$/,
                                                  ""
                                                )}${request.avatar_url}`,
                                        }}
                                        style={
                                          styles.requestAvatarImage
                                        }
                                      />
                                    ) : (
                                      <Text
                                        style={
                                          styles.requestAvatarText
                                        }
                                      >
                                        {
                                          studentName[0]
                                        }
                                      </Text>
                                    )}
                                  </View>

                                  <Text
                                    style={
                                      styles.requestName
                                    }
                                    numberOfLines={
                                      1
                                    }
                                  >
                                    {studentName}
                                  </Text>
                                </Pressable>

                                {/* ONAY */}

                                <Pressable
                                  disabled={
                                    isUpdating
                                  }
                                  onPress={() =>
                                    decideRequest(
                                      request.id,
                                      "approved"
                                    )
                                  }
                                  style={[
                                    styles.iconApproveButton,
                                    isUpdating &&
                                      styles.disabledButton,
                                  ]}
                                >
                                  <Text
                                    style={
                                      styles.iconApproveText
                                    }
                                  >
                                    ✓
                                  </Text>
                                </Pressable>

                                {/* REDDET */}

                                <Pressable
                                  disabled={
                                    isUpdating
                                  }
                                  onPress={() =>
                                    rejectRequest(
                                      request.id,
                                      studentName
                                    )
                                  }
                                  style={[
                                    styles.iconRejectButton,
                                    isUpdating &&
                                      styles.disabledButton,
                                  ]}
                                >
                                  <Text
                                    style={
                                      styles.iconRejectText
                                    }
                                  >
                                    ×
                                  </Text>
                                </Pressable>
                              </View>
                            );
                          }
                        )}
                      </View>
                    </>
                  )}
                </View>
              )}

              {/* YÖNETİM MERKEZİ */}

              <SectionHeader
                title="Yönetim Merkezi"
              />

              <View
                style={styles.grid}
              >
                {managementAreas.map(
                  (area, index) => (
                    <PressableCard
                      key={area.key}
                      onPress={() =>
                        navigation.navigate(
                          "PresidentFeature",
                          {
                            area,
                            access,
                          }
                        )
                      }
                      style={
                        styles.managementCard
                      }
                    >
                      <LinearGradient
                        colors={
                          index < 2
                            ? gradientColors
                            : [
                                "rgba(31,35,72,0.92)",
                                "rgba(18,21,48,0.94)",
                              ]
                        }
                        style={
                          styles.managementGradient
                        }
                      >
                        <Text
                          style={
                            styles.managementIcon
                          }
                        >
                          {area.icon}
                        </Text>

                        <Text
                          style={
                            styles.managementTitle
                          }
                        >
                          {area.title}
                        </Text>

                        <Text
                          numberOfLines={2}
                          style={
                            styles.managementText
                          }
                        >
                          {area.description}
                        </Text>

                        <Text
                          style={
                            styles.managementArrow
                          }
                        >
                          ›
                        </Text>
                      </LinearGradient>
                    </PressableCard>
                  )
                )}
              </View>
            </View>
          </ScrollView>

          {/* PROFİL MODALI */}

          <Modal
            animationType="slide"
            transparent
            visible={
              Boolean(selectedProfile)
            }
            onRequestClose={() =>
              setSelectedProfile(null)
            }
          >
            <View
              style={
                styles.modalBackdrop
              }
            >
              <AuthCard
                style={
                  styles.profileModal
                }
              >
                <Pressable
                  onPress={() =>
                    setSelectedProfile(
                      null
                    )
                  }
                >
                  <Text
                    style={
                      styles.modalClose
                    }
                  >
                    Kapat
                  </Text>
                </Pressable>

                {selectedProfile ? (
                  <>
                    <Text
                      style={
                        styles.modalTitle
                      }
                    >
                      Öğrenci Profili
                    </Text>

                    <Text
                      style={
                        styles.modalName
                      }
                    >
                      {
                        selectedProfile.first_name
                      }{" "}
                      {
                        selectedProfile.last_name
                      }
                    </Text>

                    <Text
                      style={
                        styles.modalInfo
                      }
                    >
                      E-posta:{" "}
                      {
                        selectedProfile.email
                      }
                    </Text>

                    <Text
                      style={
                        styles.modalInfo
                      }
                    >
                      Telefon:{" "}
                      {selectedProfile.phone ||
                        "—"}
                    </Text>

                    <Text
                      style={
                        styles.modalInfo
                      }
                    >
                      Okul:{" "}
                      {selectedProfile.school ||
                        "—"}
                    </Text>

                    <Text
                      style={
                        styles.modalInfo
                      }
                    >
                      Bölüm:{" "}
                      {
                        selectedProfile.department ||
                          "—"
                      }
                    </Text>

                    <Text
                      style={
                        styles.modalInfo
                      }
                    >
                      Başvuru:{" "}
                      {new Date(
                        selectedProfile.created_at
                      ).toLocaleDateString(
                        "tr-TR"
                      )}
                    </Text>

                    <Text
                      style={
                        styles.modalSection
                      }
                    >
                      Aktif Kulüpleri
                    </Text>

                    {selectedProfile
                      .other_clubs
                      ?.length ? (
                      selectedProfile.other_clubs.map(
                        (
                          club,
                          index
                        ) => (
                          <Text
                            key={`${club.name}-${index}`}
                            style={
                              styles.modalInfo
                            }
                          >
                            • {club.name}
                          </Text>
                        )
                      )
                    ) : (
                      <Text
                        style={
                          styles.modalInfo
                        }
                      >
                        Aktif kulüp üyeliği
                        yok.
                      </Text>
                    )}
                  </>
                ) : null}
              </AuthCard>
            </View>
          </Modal>
        </Animated.View>
      </SafeAreaView>
    </AuthBackground>
  );
}

const styles =
  StyleSheet.create({
    flex: {
      flex: 1,
    },

    safeArea: {
      flex: 1,
    },

    scroll: {
      paddingBottom: 36,
    },

    content: {
      alignSelf: "center",
      maxWidth: 680,
      paddingHorizontal: 20,
      width: "100%",
    },

    hero: {
      alignItems: "center",
      flexDirection: "row",
      paddingBottom: 25,
      paddingTop: 20,
    },

    clubLogo: {
      alignItems: "center",
      backgroundColor:
        "rgba(109,40,217,0.16)",
      borderRadius: 24,
      height: 78,
      justifyContent: "center",
      marginRight: 16,
      overflow: "hidden",
      width: 78,
    },

    logoFallback: {
      color: "#C4B5FD",
      fontSize: 36,
    },

    heroCopy: {
      flex: 1,
    },

    kicker: {
      color: "#B9A9FF",
      fontSize: 10,
      fontWeight: "800",
      letterSpacing: 1.1,
    },

    clubName: {
      color: colors.text,
      fontSize: 25,
      fontWeight: "800",
      letterSpacing: -0.6,
      marginTop: 5,
    },

    welcome: {
      color: colors.muted,
      fontSize: 13,
      marginTop: 5,
    },

    logoutButton: {
      borderColor:
        "rgba(255,255,255,0.2)",
      borderRadius: 12,
      borderWidth: 1,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },

    logoutText: {
      color: "#FBCFE8",
      fontSize: 11,
      fontWeight: "800",
    },

    notice: {
      alignItems: "flex-start",
      flexDirection: "row",
      marginBottom: 28,
      padding: 18,
    },

    noticeIcon: {
      color: "#C4B5FD",
      fontSize: 22,
      marginRight: 12,
    },

    noticeCopy: {
      flex: 1,
    },

    noticeTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },

    noticeText: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },

    requestManagementCard: {
      alignItems: "center",
      backgroundColor:
        "rgba(255,255,255,0.045)",
      borderColor:
        "rgba(255,255,255,0.10)",
      borderRadius: 18,
      borderWidth: 1,
      flexDirection: "row",
      marginBottom: 10,
      paddingHorizontal: 16,
      paddingVertical: 17,
    },

    requestManagementIcon: {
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

    requestManagementIconText: {
      fontSize: 21,
    },

    requestManagementContent: {
      flex: 1,
      marginLeft: 13,
    },

    requestManagementTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },

    requestManagementDescription: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 4,
    },

    requestCountBadge: {
      alignItems: "center",
      backgroundColor: "#6366F1",
      borderColor:
        "rgba(196,181,253,0.5)",
      borderRadius: 15,
      borderWidth: 1,
      height: 30,
      justifyContent: "center",
      minWidth: 30,
      paddingHorizontal: 8,
    },

    requestCountText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "900",
    },

    requestManagementArrow: {
      color: "#FFFFFF",
      fontSize: 21,
      fontWeight: "700",
      marginLeft: 10,
    },

    requestsPanel: {
      marginBottom: 24,
    },

    bulkBar: {
      alignItems: "center",
      flexDirection: "row",
      marginBottom: 10,
    },

    selectAllButton: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
    },

    selectAllText: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: "700",
      marginLeft: 8,
    },

    requestCheckbox: {
      alignItems: "center",
      borderColor:
        "rgba(255,255,255,0.30)",
      borderRadius: 6,
      borderWidth: 1,
      height: 22,
      justifyContent: "center",
      width: 22,
    },

    requestCheckboxSelected: {
      backgroundColor: "#6366F1",
      borderColor: "#A5B4FC",
    },

    requestCheckboxIcon: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "900",
    },

    bulkApprove: {
      alignItems: "center",
      backgroundColor: "#2563EB",
      borderRadius: 10,
      flexDirection: "row",
      justifyContent: "center",
      paddingHorizontal: 12,
      paddingVertical: 9,
    },

    bulkApproveIcon: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "900",
      marginRight: 5,
    },

    bulkApproveText: {
      color: "#FFFFFF",
      fontSize: 10,
      fontWeight: "800",
    },

    requestList: {
      borderColor:
        "rgba(255,255,255,0.08)",
      borderRadius: 14,
      borderWidth: 1,
      overflow: "hidden",
    },

    requestRow: {
      alignItems: "center",
      borderBottomColor:
        "rgba(255,255,255,0.07)",
      borderBottomWidth: 1,
      flexDirection: "row",
      minHeight: 64,
      paddingHorizontal: 12,
    },

    requestProfileButton: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      marginHorizontal: 10,
      minWidth: 0,
    },

    requestAvatar: {
      alignItems: "center",
      backgroundColor:
        "rgba(79,70,229,0.35)",
      borderRadius: 18,
      height: 36,
      justifyContent: "center",
      overflow: "hidden",
      width: 36,
    },

    requestAvatarImage: {
      height: "100%",
      width: "100%",
    },

    requestAvatarText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
    },

    requestName: {
      color: colors.text,
      flex: 1,
      fontSize: 13,
      fontWeight: "800",
      marginLeft: 10,
    },

    iconApproveButton: {
      alignItems: "center",
      borderColor:
        "rgba(74,222,128,0.35)",
      borderRadius: 18,
      borderWidth: 1,
      height: 34,
      justifyContent: "center",
      marginLeft: 6,
      width: 34,
    },

    iconApproveText: {
      color: "#86EFAC",
      fontSize: 19,
      fontWeight: "900",
    },

    iconRejectButton: {
      alignItems: "center",
      borderColor:
        "rgba(248,113,113,0.35)",
      borderRadius: 18,
      borderWidth: 1,
      height: 34,
      justifyContent: "center",
      marginLeft: 6,
      width: 34,
    },

    iconRejectText: {
      color: "#FCA5A5",
      fontSize: 22,
      fontWeight: "400",
      lineHeight: 24,
    },

    emptyRequests: {
      marginBottom: 10,
      padding: 16,
    },

    emptyRequestsText: {
      color: colors.muted,
      fontSize: 13,
      textAlign: "center",
    },

    requestError: {
      color: colors.danger,
      fontSize: 12,
      marginBottom: 10,
    },

    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 30,
    },

    managementCard: {
      flexBasis: "47%",
      flexGrow: 1,
      minWidth: 145,
    },

    managementGradient: {
      borderColor:
        "rgba(255,255,255,0.13)",
      borderRadius: 20,
      borderWidth: 1,
      minHeight: 160,
      padding: 15,
    },

    managementIcon: {
      fontSize: 25,
      marginBottom: 15,
    },

    managementTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "800",
    },

    managementText: {
      color: "#B1B8CB",
      fontSize: 11,
      lineHeight: 16,
      marginTop: 5,
    },

    managementArrow: {
      color:
        "rgba(255,255,255,0.75)",
      fontSize: 23,
      position: "absolute",
      right: 14,
      top: 13,
    },

    denied: {
      alignItems: "center",
      flex: 1,
      justifyContent: "center",
      padding: 30,
    },

    deniedIcon: {
      color: "#C4B5FD",
      fontSize: 42,
    },

    deniedTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: "800",
      marginTop: 15,
    },

    deniedText: {
      color: colors.muted,
      fontSize: 14,
      marginTop: 8,
      textAlign: "center",
    },

    modalBackdrop: {
      alignItems: "center",
      backgroundColor:
        "rgba(3,5,18,0.72)",
      flex: 1,
      justifyContent: "center",
      padding: 20,
    },

    profileModal: {
      maxWidth: 460,
      width: "100%",
    },

    modalClose: {
      color: "#C4B5FD",
      fontSize: 12,
      fontWeight: "800",
      textAlign: "right",
    },

    modalTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: "800",
      marginTop: 12,
    },

    modalName: {
      color: "#C4B5FD",
      fontSize: 17,
      fontWeight: "800",
      marginBottom: 16,
      marginTop: 5,
    },

    modalInfo: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 21,
      marginTop: 3,
    },

    modalSection: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
      marginTop: 18,
    },

    disabledButton: {
      opacity: 0.6,
    },
  });