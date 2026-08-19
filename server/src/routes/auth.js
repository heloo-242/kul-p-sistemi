const express = require("express");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { requireAuth } = require("../middleware/auth");
const { hashPassword, verifyPassword } = require("../passwords");
const { buildAccess, buildSessionPayload } = require("../session");

const router = express.Router();

const safeUserFields =
  "id, email, first_name, last_name, school, department, phone, role, avatar_url, is_platform_admin";

const avatarDirectory = path.resolve(
  __dirname,
  "..",
  "..",
  "uploads",
  "avatars"
);

/* -----------------------------------------
   JWT TOKEN
----------------------------------------- */

const issueToken = (user, club = null) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      clubId: club?.id || null,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

/* -----------------------------------------
   TELEFON NUMARASINI NORMALLEŞTİR
----------------------------------------- */

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function isValidPhone(phone) {
  return phone.length >= 10 && phone.length <= 15;
}

/* -----------------------------------------
   KULÜP BAŞKANININ KULÜBÜNÜ BUL
----------------------------------------- */

async function findActiveClub(userId, presidentOnly = false) {
  const { rows } = await pool.query(
    `
    select
      c.id,
      c.name,
      c.logo_url
    from club_memberships m
    join clubs c
      on c.id = m.club_id
    where
      m.user_id = $1
      and m.status = 'approved'
      ${presidentOnly ? "and m.membership_role = 'president'" : ""}
    limit 1
    `,
    [userId]
  );

  return rows[0] || null;
}

async function hasPlatformAdminAccess(userId) {
  const { rows } = await pool.query(
    `
    SELECT 1
    FROM users
    WHERE
      id = $1
      AND is_platform_admin = true
      AND is_active = true
    LIMIT 1
    `,
    [userId]
  );

  return Boolean(rows[0]);
}

/* =========================================
   ÖĞRENCİ KAYIT
========================================= */

router.post("/register", async (req, res, next) => {
  const {
    firstName,
    lastName,
    school,
    department,
    email,
    phone,
    password,
  } = req.body || {};

  /* Alan kontrolü */

  if (
    ![
      firstName,
      lastName,
      school,
      department,
      email,
      phone,
      password,
    ].every(
      (value) =>
        typeof value === "string" &&
        value.trim()
    )
  ) {
    return res.status(400).json({
      message: "Lütfen tüm alanları doldurun.",
    });
  }

  /* Şifre kontrolü */

  if (password.length < 6) {
    return res.status(400).json({
      message: "Şifreniz en az 6 karakter olmalı.",
    });
  }

  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        message: "Geçerli bir e-posta adresi girin.",
      });
    }

    if (!isValidPhone(cleanPhone)) {
      return res.status(400).json({
        message: "Geçerli bir telefon numarası girin.",
      });
    }

    /* Aynı e-posta veya telefon kontrolü */

    const existing = await pool.query(
      `select email, phone
       from users
       where
         lower(email) = $1
         or right(
           regexp_replace(phone, '\\D', '', 'g'),
           10
         ) = right($2, 10)
       limit 1`,
      [cleanEmail, cleanPhone]
    );

    if (existing.rows[0]) {
      const message =
        existing.rows[0].email.toLowerCase() === cleanEmail
          ? "Bu e-posta adresi zaten kayıtlı."
          : "Bu telefon numarası zaten kayıtlı.";

      return res.status(409).json({
        message,
      });
    }

    const passwordHash = await hashPassword(password);

    /* Öğrenci oluştur */

    const { rows } = await pool.query(
      `
      insert into users (
        first_name,
        last_name,
        school,
        department,
        email,
        phone,
        password_hash
      )
      values (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7
      )
      returning ${safeUserFields}
      `,
      [
        firstName.trim(),
        lastName.trim(),
        school.trim(),
        department.trim(),
        cleanEmail,
        cleanPhone,
        passwordHash,
      ]
    );

    const user = rows[0];

    return res.status(201).json(
      buildSessionPayload(
        user,
        null,
        false,
        issueToken(user)
      )
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message:
          "Bu e-posta adresi veya telefon numarası zaten kayıtlı.",
      });
    }

    return next(error);
  }
});

/* =========================================
   GİRİŞ
   E-POSTA VEYA TELEFON
========================================= */

router.post("/login", async (req, res, next) => {
  const {
    identity,
    email,
    password,
    mode,
  } = req.body || {};

  /*
    identity varsa onu kullan.
    Eski frontend email gönderirse
    onu da destekle.
  */

  const loginIdentity = String(
    identity ?? email ?? ""
  ).trim();

  if (!loginIdentity || !password) {
    return res.status(400).json({
      message:
        "E-posta veya telefon numarası ve şifre gereklidir.",
    });
  }

  try {
    /*
      Hem e-posta hem telefon ile arama yapıyoruz.
    */

    const normalizedIdentity =
      normalizePhone(loginIdentity);

    const isEmailIdentity =
      isValidEmail(loginIdentity);

    const { rows } = await pool.query(
      `
      select
        ${safeUserFields},
        password_hash,
        is_active
      from users
      where
        lower(email) = lower($1)
        or right(
          regexp_replace(phone, '\\D', '', 'g'),
          10
        )
        =
        right($2, 10)
      order by
        case
          when lower(email) = lower($1)
          then 0
          else 1
        end,
        created_at asc
      limit 2
      `,
      [
        loginIdentity,
        normalizedIdentity,
      ]
    );

    if (
      !isEmailIdentity &&
      rows.length > 1
    ) {
      return res.status(409).json({
        message:
          "Bu telefon numarası birden fazla hesapla eşleşiyor. Lütfen e-posta adresinizle giriş yapın.",
      });
    }

    let user = rows[0];

    /* Kullanıcı bulunamadı */

    if (!user) {
      return res.status(401).json({
        message:
          "E-posta/telefon veya şifre hatalı.",
      });
    }

    /* Şifre kontrolü */

    const passwordCorrect =
      await verifyPassword(
        password,
        user.password_hash
      );

    if (!passwordCorrect) {
      return res.status(401).json({
        message:
          "E-posta/telefon veya şifre hatalı.",
      });
    }

    /* Hesap aktif mi? */

    if (!user.is_active) {
      return res.status(403).json({
        message:
          "Bu hesap aktif değil.",
      });
    }

    /* Admin kontrolü */

    const hasAdminAccess =
      await hasPlatformAdminAccess(user.id);

 if (
  user.role === "admin" &&
  !hasAdminAccess
) {
  return res.status(403).json({
    message:
      "Sistem yöneticisi yetkisi geçerli değil.",
  });
}
    /* Başkan girişi */

    if (
      mode === "president" &&
      user.role !== "club_president"
    ) {
      return res.status(403).json({
        message:
          "Bu giriş yöntemi için yetkiniz bulunmamaktadır.",
      });
    }

    /* Öğrenci girişi */

    if (
      mode === "student" &&
      user.role === "club_president"
    ) {
      return res.status(403).json({
        message:
          "Kulüp başkanı hesabıyla yönetim girişini kullanın.",
      });
    }

    if (hasAdminAccess) {
      user = {
        ...user,
        role: "admin",
      };
    }

let club = null;

if (!hasAdminAccess) {
  club = await findActiveClub(
    user.id,
    user.role === "club_president"
  );
}

const isClubMember =
  Boolean(club);

    if (
      user.role === "club_president" &&
      !club
    ) {
      return res.status(403).json({
        message:
          "Başkan hesabınız için aktif kulüp üyeliği bulunamadı.",
      });
    }

    const token = issueToken(
      user,
      club
    );

    return res.json(
      buildSessionPayload(
        user,
        club,
        isClubMember,
        token
      )
    );
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return next(error);
  }
});

/* =========================================
   ME - OTURUM KONTROLÜ
========================================= */

router.get(
  "/me",
  requireAuth,
  async (req, res, next) => {
    try {
      const { rows } =
        await pool.query(
          `
          select
            ${safeUserFields}
          from users
          where id = $1
          `,
          [req.auth.sub]
        );

      const user = rows[0];

      if (!user) {
        return res.status(404).json({
          message:
            "Kullanıcı bulunamadı.",
        });
      }

      const hasAdminAccess =
        await hasPlatformAdminAccess(
          user.id
        );

      if (
        user.role === "admin" &&
        !hasAdminAccess
      ) {
        return res.status(403).json({
          message:
            "Yönetici yetkiniz geçerli değil.",
        });
      }

      const effectiveUser =
        hasAdminAccess
          ? {
              ...user,
              role: "admin",
            }
          : user;

     let club = null;

if (!hasAdminAccess) {
  club = await findActiveClub(
    effectiveUser.id,
    effectiveUser.role === "club_president"
  );
}

const isClubMember =
  Boolean(club);

      return res.json({
        access: buildAccess(
          effectiveUser,
          club,
          isClubMember
        ),
      });
    } catch (error) {
      console.error(
        "ME ERROR:",
        error
      );

      return next(error);
    }
  }
);

/* =========================================
   PROFİL GÜNCELLEME
========================================= */

router.patch(
  "/me",
  requireAuth,
  async (req, res, next) => {
    const {
      firstName,
      lastName,
      school,
      department,
      email,
      phone,
    } = req.body || {};

    const values = {
      firstName,
      lastName,
      school,
      department,
      email,
      phone,
    };

    if (
      !Object.values(values).some(
        (value) =>
          value !== undefined
      )
    ) {
      return res.status(400).json({
        message:
          "Güncellenecek bir bilgi gönderilmelidir.",
      });
    }

    for (
      const [key, value] of Object.entries(
        values
      )
    ) {
      if (
        value !== undefined &&
        (
          typeof value !== "string" ||
          !value.trim()
        )
      ) {
        return res.status(400).json({
          message:
            `${key} alanı geçersiz.`,
        });
      }
    }

    const cleanEmail =
      email === undefined
        ? undefined
        : email
            .trim()
            .toLowerCase();

    const cleanPhone =
      phone === undefined
        ? undefined
        : normalizePhone(phone);

    if (
      cleanEmail &&
      !isValidEmail(cleanEmail)
    ) {
      return res.status(400).json({
        message:
          "Geçerli bir e-posta adresi girin.",
      });
    }

    if (
      cleanPhone &&
      !isValidPhone(cleanPhone)
    ) {
      return res.status(400).json({
        message:
          "Geçerli bir telefon numarası girin.",
      });
    }

    try {
      if (
        cleanEmail ||
        cleanPhone
      ) {
        const duplicate =
          await pool.query(
            `select id
             from users
             where
               id <> $1
               and (
                 lower(email) = lower($2)
                 or right(
                   regexp_replace(
                     phone,
                     '\\D',
                     '',
                     'g'
                   ),
                   10
                 ) =
                 right($3, 10)
               )
             limit 1`,
            [
              req.auth.sub,
              cleanEmail || "",
              cleanPhone || "",
            ]
          );

        if (duplicate.rows[0]) {
          return res.status(409).json({
            message:
              "Bu e-posta veya telefon numarası başka bir hesapta kayıtlı.",
          });
        }
      }

      const { rows } =
        await pool.query(
          `
          update users
          set
            first_name =
              coalesce(
                $2,
                first_name
              ),
            last_name =
              coalesce(
                $3,
                last_name
              ),
            school =
              coalesce(
                $4,
                school
              ),
            department =
              coalesce(
                $5,
                department
              ),
            email =
              coalesce(
                $6,
                email
              ),
            phone =
              coalesce(
                $7,
                phone
              ),
            updated_at = now()
          where id = $1
          returning ${safeUserFields}
          `,
          [
            req.auth.sub,
            firstName?.trim(),
            lastName?.trim(),
            school?.trim(),
            department?.trim(),
            cleanEmail,
            cleanPhone,
          ]
        );

      res.json({
        profile: rows[0],
      });
    } catch (error) {
      if (
        error.code === "23505"
      ) {
        return res.status(409).json({
          message:
            "Bu e-posta veya telefon numarası başka bir hesapta kayıtlı.",
        });
      }

      next(error);
    }
  }
);

/* =========================================
   PROFİL FOTOĞRAFI
========================================= */

router.post(
  "/me/avatar",
  requireAuth,
  async (req, res, next) => {
    const { dataUrl } =
      req.body || {};

    const match =
      typeof dataUrl === "string" &&
      dataUrl.match(
        /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/
      );

    if (!match) {
      return res.status(400).json({
        message:
          "Geçerli bir JPG, PNG veya WebP fotoğrafı seçin.",
      });
    }

    const extension =
      match[1] === "jpeg"
        ? "jpg"
        : match[1];

    const bytes = Buffer.from(
      match[2],
      "base64"
    );

    if (
      !bytes.length ||
      bytes.length >
        2 * 1024 * 1024
    ) {
      return res.status(400).json({
        message:
          "Profil fotoğrafı en fazla 2 MB olabilir.",
      });
    }

    try {
      await fs.mkdir(
        avatarDirectory,
        {
          recursive: true,
        }
      );

      const fileName =
        `${req.auth.sub}-${crypto.randomUUID()}.${extension}`;

      await fs.writeFile(
        path.join(
          avatarDirectory,
          fileName
        ),
        bytes
      );

      const avatarUrl =
        `/uploads/avatars/${fileName}`;

      const { rows } =
        await pool.query(
          `
          update users
          set
            avatar_url = $2,
            updated_at = now()
          where id = $1
          returning avatar_url
          `,
          [
            req.auth.sub,
            avatarUrl,
          ]
        );

      res.status(201).json({
        avatarUrl:
          rows[0].avatar_url,
      });
    } catch (error) {
      next(error);
    }
  }
);

/* =========================================
   KULLANICININ KULÜP ÜYELİKLERİ
========================================= */

router.get(
  "/me/memberships",
  requireAuth,
  async (req, res, next) => {
    try {
      const { rows } =
        await pool.query(
          `
          select
            m.id,
            m.status,
            m.created_at,
            c.id as club_id,
            c.name,
            c.description,
            c.logo_url
          from club_memberships m
          join clubs c
            on c.id = m.club_id
          where
            m.user_id = $1
            and m.membership_role = 'member'
            and m.status in (
              'approved',
              'pending'
            )
          order by c.name
          `,
          [req.auth.sub]
        );

      res.json({
        memberships: rows,
      });
    } catch (error) {
      next(error);
    }
  }
);

/* =========================================
   KULÜPTEN AYRIL
========================================= */

router.delete(
  "/me/memberships/:membershipId",
  requireAuth,
  async (req, res, next) => {
    try {
      const result =
        await pool.query(
          `
          delete from club_memberships
          where
            id = $1
            and user_id = $2
            and membership_role = 'member'
            and status = 'approved'
          returning id
          `,
          [
            req.params.membershipId,
            req.auth.sub,
          ]
        );

      if (!result.rows[0]) {
        return res.status(404).json({
          message:
            "Aktif üyelik bulunamadı.",
        });
      }

      res.json({
        success: true,
      });
    } catch (error) {
      next(error);
    }
  }
);

/* =========================================
   HESABI SİL
========================================= */

router.delete(
  "/me",
  requireAuth,
  async (req, res, next) => {
    const userId = req.auth.sub;
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // =====================================================
      // KULÜP BAŞKANI KONTROLÜ
      // =====================================================

      const presidency = await client.query(
        `
        SELECT 1
        FROM club_memberships
        WHERE user_id = $1
          AND membership_role = 'president'
          AND status = 'approved'
        LIMIT 1
        `,
        [userId]
      );

      if (presidency.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(409).json({
          message:
            "Başkanı olduğunuz kulüp için önce başkanlık devri yapılmalıdır.",
        });
      }

      // =====================================================
      // 1. KULLANICININ KATILDIĞI ETKİNLİKLER
      // =====================================================

      await client.query(
        `
        DELETE FROM event_attendances
        WHERE user_id = $1
        `,
        [userId]
      );

      // =====================================================
      // 2. KULLANICININ ÜYELİKLERİ
      // =====================================================

      await client.query(
        `
        DELETE FROM club_memberships
        WHERE user_id = $1
        `,
        [userId]
      );

      // =====================================================
      // 3. KULLANICININ OLUŞTURDUĞU ETKİNLİKLER
      //    Önce bu etkinliklere ait katılımlar silinir.
      // =====================================================

      await client.query(
        `
        DELETE FROM event_attendances
        WHERE event_id IN (
          SELECT id
          FROM club_events
          WHERE created_by = $1
        )
        `,
        [userId]
      );

      await client.query(
        `
        DELETE FROM club_events
        WHERE created_by = $1
        `,
        [userId]
      );

      // =====================================================
      // 4. KULLANICININ OLUŞTURDUĞU DUYURULAR
      // =====================================================

      await client.query(
        `
        DELETE FROM club_announcements
        WHERE created_by = $1
        `,
        [userId]
      );

      // =====================================================
      // 5. KULLANICIYI SİL
      // =====================================================

      const deleted = await client.query(
        `
        DELETE FROM users
        WHERE id = $1
        RETURNING id
        `,
        [userId]
      );

      if (!deleted.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message: "Hesap bulunamadı.",
        });
      }

      await client.query("COMMIT");

      return res.json({
        success: true,
        message: "Hesabınız kalıcı olarak kapatıldı.",
      });
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});

      console.error(
        "ACCOUNT DELETE ERROR:",
        error
      );

      if (error.code === "23503") {
        return res.status(409).json({
          message:
            "Hesabınıza bağlı kayıtlar nedeniyle hesap kapatılamadı.",
          detail: error.detail || null,
        });
      }

      next(error);
    } finally {
      client.release();
    }
  }
);

module.exports = router;