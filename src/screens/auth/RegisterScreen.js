import { StatusBar } from "expo-status-bar";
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
import ClubifyLogo from "../../components/auth/ClubifyLogo";
import GradientButton from "../../components/auth/GradientButton";
import { colors } from "../../constants/design";
import { registerStudent } from "../../services/authService";

const initialForm = {
  firstName: "",
  lastName: "",
  school: "",
  department: "",
  email: "",
  phone: "",
  password: "",
  passwordRepeat: "",
};

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key) => (value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  };

  {/* kayıt olma bölümü */}
  const handleRegister = async () => {
   const cleanedForm = {
  firstName: form.firstName.trim(),
  lastName: form.lastName.trim(),
  school: form.school.trim(),
  department: form.department.trim(),
  email: form.email.trim().toLowerCase(),
  phone: form.phone.trim(),
  password: form.password,
  passwordRepeat: form.passwordRepeat,
};

    if (
      Object.values(cleanedForm).some(
        (value) =>
          typeof value === "string" &&
          !value.trim()
      )
    ) {
      setError("Lütfen tüm alanları doldurun.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanedForm.email)) {
      setError("Geçerli bir e-posta adresi girin.");
      return;
    }

    if (
      cleanedForm.phone.replace(/\D/g, "").length < 10
    ) {
      setError("Geçerli bir telefon numarası girin.");
      return;
    }

    if (cleanedForm.password.length < 6) {
      setError("Şifreniz en az 6 karakter olmalı.");
      return;
    }

    if (
      cleanedForm.password !==
      cleanedForm.passwordRepeat
    ) {
      setError("Şifreler eşleşmiyor.");
      return;
    }

    setLoading(true);
    setError("");

    try {
     await registerStudent({
  firstName: cleanedForm.firstName,
  lastName: cleanedForm.lastName,
  school: cleanedForm.school,
  department: cleanedForm.department,
  email: cleanedForm.email,
  phone: cleanedForm.phone,
  password: cleanedForm.password,
});

      navigation.reset({
        index: 0,
        routes: [{ name: "Home" }],
      });
    } catch (cause) {
      setError(
        cause.message ||
        "Kayıt oluşturulamadı."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthBackground>
      <StatusBar style="light" />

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
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <ClubifyLogo compact />

              <AuthCard style={styles.card}>
                <Text style={styles.eyebrow}>
                  CLUBIFY TOPLULUĞUNA KATIL
                </Text>

                <Text style={styles.title}>
                  Kayıt Ol
                </Text>

                <Text style={styles.subtitle}>
                  Kulübünle daha yakın bağ kur.
                </Text>

                <View style={styles.form}>

                  {/* AD - SOYAD */}
                  <View style={styles.nameRow}>
                    <View style={styles.half}>
                      <AuthInput
                        label="Ad"
                        onChangeText={update("firstName")}
                        placeholder="Adınız"
                        value={form.firstName}
                      />
                    </View>

                    <View style={styles.half}>
                      <AuthInput
                        label="Soyad"
                        onChangeText={update("lastName")}
                        placeholder="Soyadınız"
                        value={form.lastName}
                      />
                    </View>
                  </View>

                  {/* OKUL */}
                  <AuthInput
                    label="Okul"
                    onChangeText={update("school")}
                    placeholder="Okulunuz"
                    value={form.school}
                  />

                  {/* BÖLÜM - YENİ */}
                 <AuthInput
  label="Bölüm"
  onChangeText={update("department")}
  placeholder="Bölümünüz"
  value={form.department}
/>

                  {/* E-POSTA */}
                  <AuthInput
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    label="E-posta"
                    onChangeText={update("email")}
                    placeholder="ornek@clubify.com"
                    value={form.email}
                  />

                  {/* TELEFON */}
                  <AuthInput
                    autoComplete="tel"
                    keyboardType="phone-pad"
                    label="Telefon Numarası"
                    onChangeText={update("phone")}
                    placeholder="05XX XXX XX XX"
                    value={form.phone}
                  />

                  {/* ŞİFRE */}
                  <AuthInput
                    autoComplete="password-new"
                    label="Şifre"
                    onChangeText={update("password")}
                    placeholder="Şifrenizi oluşturun"
                    secure
                    value={form.password}
                  />

                  {/* ŞİFRE TEKRAR */}
                  <AuthInput
                    label="Şifre Tekrar"
                    onChangeText={update("passwordRepeat")}
                    onSubmitEditing={handleRegister}
                    placeholder="Şifrenizi tekrar girin"
                    returnKeyType="done"
                    secure
                    value={form.passwordRepeat}
                  />

                  {error ? (
                    <Text style={styles.error}>
                      {error}
                    </Text>
                  ) : null}

                  <GradientButton
                    disabled={loading}
                    title={
                      loading
                        ? "Kayıt oluşturuluyor..."
                        : "Kayıt Ol"
                    }
                    onPress={handleRegister}
                    style={styles.button}
                  />
                </View>

                <Text style={styles.prompt}>
                  Zaten hesabın var mı?{" "}
                  <Text
                    onPress={() =>
                      navigation.goBack()
                    }
                    style={styles.link}
                  >
                    Giriş Yap
                  </Text>
                </Text>
              </AuthCard>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  );
}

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
    maxWidth: 480,
    paddingHorizontal: 20,
    paddingVertical: 25,
    width: "100%",
  },

  card: {
    marginTop: 22,
  },

  eyebrow: {
    color: "#AFA5FF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.15,
  },

  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.7,
    marginTop: 9,
  },

  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 6,
  },

  form: {
    gap: 15,
    marginTop: 25,
  },

  nameRow: {
    flexDirection: "row",
    gap: 12,
  },

  half: {
    flex: 1,
  },

  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "600",
    marginTop: -4,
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
});