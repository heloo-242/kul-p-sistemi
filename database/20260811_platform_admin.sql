-- ============================================================
-- CLUBIFY PLATFORM ADMIN
-- ============================================================
-- Sistem yöneticisi ile kulüp başkanlığı tamamen ayrıdır.
--
-- PLATFORM ADMIN:
--   - Hiçbir kulübe bağlı değildir.
--   - Kulüp başkanı değildir.
--   - Sadece 1 adet olabilir.
--
-- CLUB PRESIDENT:
--   - Normal kullanıcıdır.
--   - Bir kulüpte president üyeliği bulunur.
--   - Sadece kendi kulübünü yönetir.
-- ============================================================


-- ------------------------------------------------------------
-- 1. PLATFORM ADMIN ALANI
-- ------------------------------------------------------------

ALTER TABLE users
ADD COLUMN IF NOT EXISTS is_platform_admin
BOOLEAN NOT NULL DEFAULT false;


-- ------------------------------------------------------------
-- 2. KULÜP ALANI
-- Eski yapıdan kalmış olabilir.
-- Admin yetkisi için artık kullanılmayacak.
-- ------------------------------------------------------------

ALTER TABLE clubs
ADD COLUMN IF NOT EXISTS is_admin_hub
BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE clubs
ADD COLUMN IF NOT EXISTS is_active
BOOLEAN NOT NULL DEFAULT true;


-- ------------------------------------------------------------
-- 3. ESKİ ADMINLERİ TEMİZLE
--
-- Eski admin hesabı artık platform admin değildir.
-- Eğer kişi gerçekten bir kulüpte başkansa
-- club_president olarak kalır.
-- Değilse student olur.
-- ------------------------------------------------------------

UPDATE users u
SET
    is_platform_admin = false,

    role =
        CASE
            WHEN EXISTS (
                SELECT 1
                FROM club_memberships m
                WHERE m.user_id = u.id
                  AND m.membership_role = 'president'
                  AND m.status = 'approved'
            )
            THEN 'club_president'::user_role

            ELSE 'student'::user_role
        END,

    updated_at = now()

WHERE
    u.role = 'admin'
    OR u.is_platform_admin = true;


-- ------------------------------------------------------------
-- 4. ESKİ ADMIN MERKEZİ KULÜP YAPISINI KAPAT
-- ------------------------------------------------------------

UPDATE clubs
SET is_admin_hub = false
WHERE is_admin_hub = true;


-- ------------------------------------------------------------
-- 5. ESKİ ADMIN MERKEZİ ÜYELİKLERİNİ TEMİZLE
-- ------------------------------------------------------------

DELETE FROM club_memberships m
WHERE m.club_id IN (
    SELECT id
    FROM clubs
    WHERE is_admin_hub = true
);


-- ------------------------------------------------------------
-- 6. SADECE 1 PLATFORM ADMIN OLABİLİR
-- ------------------------------------------------------------

DROP INDEX IF EXISTS users_single_platform_admin_idx;

CREATE UNIQUE INDEX users_single_platform_admin_idx
ON users ((is_platform_admin))
WHERE is_platform_admin = true;


-- ------------------------------------------------------------
-- 7. SANAL SİSTEM YÖNETİCİSİ
-- ------------------------------------------------------------
--
-- Giriş:
--
-- E-posta:
-- clubify.admin@clubify.local
--
-- Şifre:
-- ClubifyAdmin2026!
--
-- Bu hesap hiçbir kulübe üye değildir.
-- ------------------------------------------------------------

DO $$
DECLARE
    v_user_id uuid;
    v_phone text := '00000000000';

BEGIN

    -- --------------------------------------------------------
    -- Admin hesabı daha önce oluşturulmuşsa onu kullan.
    -- --------------------------------------------------------

    SELECT id
    INTO v_user_id
    FROM users
    WHERE lower(email) = 'clubify.admin@clubify.local'
    LIMIT 1;


    -- --------------------------------------------------------
    -- Telefon numarası zaten varsa başka numara oluştur.
    -- --------------------------------------------------------

    WHILE EXISTS (
        SELECT 1
        FROM users
        WHERE phone = v_phone
    )
    LOOP

        v_phone :=
            '00000000' ||
            LPAD(
                floor(random() * 1000)::int::text,
                3,
                '0'
            );

    END LOOP;


    -- --------------------------------------------------------
    -- ADMIN HESABI YOKSA OLUŞTUR
    -- --------------------------------------------------------

    IF v_user_id IS NULL THEN

        INSERT INTO users (
            email,
            password_hash,
            first_name,
            last_name,
            school,
            department,
            phone,
            role,
            is_active,
            is_platform_admin
        )

        VALUES (
            'clubify.admin@clubify.local',

            'e0b81f616b609bb619298658054f05b2:4c867a2e4128901c4886f46821cc829407bc50bd4e48186bdac7ce652d295b6ebe6f8f4e10632c45bb6fd54d327b0b6777a4e47be2d2aff365f5ff36e9c68607',

            'Clubify',
            'Sistem Yöneticisi',
            'Clubify',
            'Sistem Yönetimi',

            v_phone,

            'admin',
            true,
            true
        )

        RETURNING id
        INTO v_user_id;


    ELSE

        -- ----------------------------------------------------
        -- HESAP ZATEN VARSA TAMAMEN ADMIN OLARAK DÜZENLE
        -- ----------------------------------------------------

        UPDATE users

        SET
            password_hash =
                'e0b81f616b609bb619298658054f05b2:4c867a2e4128901c4886f46821cc829407bc50bd4e48186bdac7ce652d295b6ebe6f8f4e10632c45bb6fd54e327b0b6777a4e47be2d2aff365f5ff36e9c68607',

            first_name = 'Clubify',
            last_name = 'Sistem Yöneticisi',

            school = 'Clubify',
            department = 'Sistem Yönetimi',

            phone = v_phone,

            role = 'admin',
            is_active = true,
            is_platform_admin = true,

            updated_at = now()

        WHERE id = v_user_id;

    END IF;


    -- --------------------------------------------------------
    -- ADMIN HİÇBİR KULÜBE ÜYE OLAMAZ
    -- --------------------------------------------------------

    DELETE FROM club_memberships
    WHERE user_id = v_user_id;

END
$$;


-- ------------------------------------------------------------
-- 8. ADMIN HESABINA HIZLI ERİŞİM
-- ------------------------------------------------------------

CREATE INDEX IF NOT EXISTS users_platform_admin_idx
ON users(id)
WHERE is_platform_admin = true;