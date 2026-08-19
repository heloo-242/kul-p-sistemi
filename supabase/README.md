# Clubify Supabase kurulumu

1. Supabase Dashboard'da **SQL Editor**'u açın.
2. `migrations/20260806_create_profiles.sql` dosyasının tamamını yapıştırıp **Run** seçin.
3. Dashboard'da **Authentication > Providers > Email** bölümünün etkin olduğunu doğrulayın.
4. **Connect** penceresinden `Project URL` ve `Publishable key` değerlerini alın.
5. Proje kökünde `.env.example` dosyasını `.env` olarak kopyalayın ve anahtarı girin. `.env` dosyasını Git'e eklemeyin.

Bu şema, Supabase Auth ile oluşturulan her kullanıcı için otomatik olarak bir `profiles` satırı üretir. Row Level Security nedeniyle kullanıcılar yalnızca kendi profilini okuyabilir ve güncelleyebilir.

## RBAC ve kulüp başkanı

1. `migrations/20260806_add_club_rbac.sql` dosyasını SQL Editor'da, ilk migration'dan **sonra** çalıştırın.
2. Başkan yapacağınız kullanıcının Auth ile normal kaydını oluşturun.
3. Bir kulüp satırı oluşturun; sonra migration'ın en altındaki iki SQL örneğini kullanarak bu kullanıcıya `club_president` rolünü ve o kulüp için `president` üyeliğini verin.

Başkan rolü mobil uygulamadan verilemez. Bu tasarım, istemci tarafındaki kontrolün yanında RLS ile her başkanın yalnızca kendi `club_id` kapsamındaki üyelik, etkinlik, duyuru, galeri ve belge kayıtlarını yönetmesine izin verir.
