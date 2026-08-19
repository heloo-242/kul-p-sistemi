export const quickActions = [
  { key: "clubs", title: "Kulüpler", subtitle: "Toplulukları keşfet", icon: "👥", route: "Clubs" },
  { key: "events", title: "Etkinlikler", subtitle: "Takvimini planla", icon: "📅", route: "Events" },
  { key: "announcements", title: "Duyurular", subtitle: "Gündemi takip et", icon: "🔔", route: "Announcements" },
  { key: "profile", title: "Profilim", subtitle: "Hesabını yönet", icon: "👤", route: "Profile" },
];

export const stats = [
  { label: "Toplam Kulüp", value: "48", icon: "✦" },
  { label: "Toplam Üye", value: "12.4K", icon: "◉" },
  { label: "Yaklaşan Etkinlik", value: "18", icon: "◷" },
  { label: "Aktif Duyuru", value: "32", icon: "✉" },
];

export const clubs = [
  { name: "Yazılım Kulübü", members: "1.280 üye", mark: "⌘", colors: ["#2563EB", "#4F46E5"] },
  { name: "IEEE", members: "940 üye", mark: "ϟ", colors: ["#6D28D9", "#7C3AED"] },
  { name: "Girişimcilik", members: "720 üye", mark: "↗", colors: ["#0D9488", "#2563EB"] },
  { name: "Fotoğrafçılık", members: "605 üye", mark: "◉", colors: ["#D946EF", "#7C3AED"] },
  { name: "Robotik", members: "490 üye", mark: "⚙", colors: ["#4F46E5", "#2563EB"] },
];

export const events = [
  { title: "Yapay Zeka Zirvesi '26", club: "Yazılım Kulübü", date: "18", month: "EYL", time: "14:00", place: "Mühendislik Fakültesi" },
  { title: "Fikirden Girişime", club: "Girişimcilik Kulübü", date: "21", month: "EYL", time: "16:30", place: "Merkez Konferans Salonu" },
  { title: "Devre Tasarım Atölyesi", club: "IEEE", date: "26", month: "EYL", time: "13:00", place: "Lab 204" },
];

export const announcements = [
  { club: "Yazılım Kulübü", title: "Yeni dönem üyelik başvuruları başladı", date: "Bugün", text: "Yeni dönemde bizimle üretmek ve öğrenmek için başvurunu tamamla." },
  { club: "IEEE", title: "Teknik gezi kayıtları açıldı", date: "Dün", text: "Kontenjan sınırlı; katılımını uygulama üzerinden hemen onaylayabilirsin." },
  { club: "Fotoğrafçılık Kulübü", title: "Kampüs fotoğraf yürüyüşü", date: "2 gün önce", text: "Hafta sonu kampüsün en güzel karelerini birlikte yakalıyoruz." },
];
