import { useState } from "react";

import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import AuthBackground from "../../components/auth/AuthBackground";
import AuthCard from "../../components/auth/AuthCard";
import AuthInput from "../../components/auth/AuthInput";
import GradientButton from "../../components/auth/GradientButton";

import { colors } from "../../constants/design";
import { Roles } from "../../constants/permissions";

import { signInWithRole } from "../../services/authService";


export default function LoginScreen({ navigation }) {

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  /* =========================================
     GİRİŞ
  ========================================= */

  const handleLogin = async () => {

    /* Kullanıcı adı kontrolü */

    if (!identity.trim()) {
      setError(
        "E-posta veya telefon numaranızı girin."
      );

      return;
    }


    /* Şifre kontrolü */

    if (!password) {
      setError("Şifre alanı zorunludur.");
      return;
    }


    setLoading(true);
    setError("");


    try {

      /*
        Burada artık e-posta kontrolü YOK.

        Kullanıcı:
        - e-posta
        - telefon

        ikisinden biriyle giriş yapabilir.
      */

      const access =
        await signInWithRole(
          identity.trim(),
          password
        );


      /*
        Kulüp başkanıysa
        Başkan Dashboard'una gönder.
      */

      if (
        access.role ===
        Roles.CLUB_PRESIDENT
      ) {

        navigation.reset({
          index: 0,

          routes: [
            {
              name: "PresidentDashboard",
              params: {
                access,
              },
            },
          ],
        });

        return;
      }

      if (access.role === Roles.ADMIN) {
        navigation.reset({ index: 0, routes: [{ name: "AdminDashboard", params: { access } }] });
        return;
      }


      /*
        Normal öğrenci
        ana sayfaya gider.
      */

      navigation.reset({
        index: 0,

        routes: [
          {
            name: "Home",
          },
        ],
      });

    } catch (cause) {

      setError(
        cause?.message ||
        "Giriş yapılamadı."
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <AuthBackground>

      <SafeAreaView style={styles.safeArea}>

        <KeyboardAvoidingView
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
          style={styles.flex}
        >

          <ScrollView
            contentContainerStyle={
              styles.scrollContent
            }
            keyboardShouldPersistTaps="handled"
          >

            <View style={styles.content}>

              <AuthCard style={styles.card}>

                <Text style={styles.eyebrow}>
                  CLUBIFY 
                </Text>


                <Text style={styles.title}>
                  Giriş Yap
                </Text>


                <Text style={styles.subtitle}>
                  Clubify giriş yapın
                </Text>


                <View style={styles.form}>

                  {/* E-POSTA / TELEFON */}

                  <AuthInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    keyboardType="default"
                    label="E-posta veya Telefon Numarası"
                    onChangeText={(value) => {
                      setIdentity(value);
                      setError("");
                    }}
                    placeholder="E-posta veya Telefon"
                    value={identity}
                    error={Boolean(error)}
                  />


                  {/* ŞİFRE */}

                  <AuthInput
                    autoComplete="password"
                    label="Şifre"
                    onChangeText={(value) => {
                      setPassword(value);
                      setError("");
                    }}
                    onSubmitEditing={handleLogin}
                    placeholder="Şifrenizi girin"
                    returnKeyType="done"
                    secure
                    value={password}
                    error={Boolean(error)}
                  />


                  {/* HATA */}

                  {error ? (
                    <Text style={styles.error}>
                      {error}
                    </Text>
                  ) : null}


                  {/* GİRİŞ BUTONU */}

                  <GradientButton
                    title={
                      loading
                        ? "Giriş yapılıyor..."
                        : "Giriş Yap"
                    }
                    disabled={loading}
                    onPress={handleLogin}
                    style={styles.button}
                  />

                </View>


                {/* KAYIT */}

                <Text style={styles.prompt}>
                  Hesabın yok mu?{" "}

                  <Text
                    onPress={() =>
                      navigation.navigate(
                        "Register"
                      )
                    }
                    style={styles.link}
                  >
                    Kayıt Ol
                  </Text>

                </Text>

              </AuthCard>


              <Text style={styles.footer}>
                Kulübünle bağlantıda kal.
              </Text>

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </AuthBackground>
  );
}


/* =========================================
   STYLES
========================================= */

const styles = StyleSheet.create({

  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
  },

  content: {
    alignSelf: "center",

    justifyContent: "center",

    maxWidth: 480,

    minHeight: "100%",

    paddingHorizontal: 20,

    paddingVertical: 26,

    width: "100%",
  },

  card: {
    marginTop: 28,
  },

  eyebrow: {
    color: "#AFA5FF",

    fontSize: 11,

    fontWeight: "800",

    letterSpacing: 1.3,
  },

  title: {
    color: colors.text,

    fontSize: 31,

    fontWeight: "800",

    letterSpacing: -0.7,

    marginTop: 10,
  },

  subtitle: {
    color: colors.muted,

    fontSize: 15,

    marginTop: 7,
  },

  form: {
    gap: 17,

    marginTop: 28,
  },

  error: {
    color: colors.danger,

    fontSize: 13,

    fontWeight: "600",

    marginTop: -5,
  },

  button: {
    marginTop: 4,
  },

  prompt: {
    color: colors.muted,

    fontSize: 14,

    marginTop: 25,

    textAlign: "center",
  },

  link: {
    color: "#B9A9FF",

    fontWeight: "800",
  },


  footer: {
    color:
      "rgba(167,176,197,0.72)",

    fontSize: 12,

    marginTop: 22,

    textAlign: "center",
  },

});
