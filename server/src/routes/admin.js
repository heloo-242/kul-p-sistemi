const express = require("express");
const pool = require("../db");
const {
  requireAuth,
  requireAdmin,
} = require("../middleware/auth");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
*/

router.use(requireAuth, requireAdmin);

/* =========================================================================
   KULLANICILARI GETİR
========================================================================= */

router.get("/users", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.school,
        u.department,
        u.role,
        u.is_active,
        u.is_platform_admin,

        EXISTS (
          SELECT 1
          FROM club_memberships m
          JOIN clubs c
            ON c.id = m.club_id
          WHERE
            m.user_id = u.id
            AND m.status = 'approved'
            AND c.is_admin_hub = true
        ) AS is_admin_hub_member

      FROM users u

      ORDER BY
        u.first_name ASC,
        u.last_name ASC
    `);

    res.json({
      users: rows,
    });
  } catch (error) {
    next(error);
  }
});

/* =========================================================================
   ADMIN YETKİSİ VER / KALDIR
========================================================================= */

/* =========================================================================
   KULLANICIYI KALICI OLARAK SİL
========================================================================= */

router.delete(
  "/users/:userId",
  async (req, res, next) => {
    const userId = req.params.userId;

    if (userId === req.auth.sub) {
      return res.status(400).json({
        message:
          "Kendi hesabınızı bu panelden silemezsiniz.",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const target =
        await client.query(
          `
          SELECT
            id,
            is_platform_admin

          FROM users

          WHERE id = $1
          `,
          [userId]
        );

      if (!target.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message:
            "Kullanıcı bulunamadı.",
        });
      }

      if (
        target.rows[0]
          .is_platform_admin
      ) {
        const admins =
          await client.query(`
            SELECT
              COUNT(*)::int AS count

            FROM users u

            JOIN club_memberships m
              ON m.user_id = u.id

            JOIN clubs c
              ON c.id = m.club_id

            WHERE
              u.is_platform_admin = true
              AND m.status = 'approved'
              AND c.is_admin_hub = true
          `);

        if (
          admins.rows[0].count <= 1
        ) {
          await client.query(
            "ROLLBACK"
          );

          return res.status(409).json({
            message:
              "Son tam yönetici silinemez.",
          });
        }
      }

      const presidency =
        await client.query(
          `
          SELECT 1

          FROM club_memberships

          WHERE
            user_id = $1
            AND membership_role = 'president'
            AND status = 'approved'

          LIMIT 1
          `,
          [userId]
        );

      if (presidency.rows[0]) {
        await client.query(
          "ROLLBACK"
        );

        return res.status(409).json({
          message:
            "Başkanı olduğu kulüp için önce başkanlık devri yapılmalıdır.",
        });
      }

      await client.query(
        `
        DELETE FROM event_attendances
        WHERE user_id = $1
        `,
        [userId]
      );

      await client.query(
        `
        DELETE FROM club_memberships
        WHERE user_id = $1
        `,
        [userId]
      );

      const deleted =
        await client.query(
          `
          DELETE FROM users

          WHERE id = $1

          RETURNING id
          `,
          [userId]
        );

      if (!deleted.rows[0]) {
        await client.query(
          "ROLLBACK"
        );

        return res.status(404).json({
          message:
            "Kullanıcı silinemedi.",
        });
      }

      await client.query("COMMIT");

      return res.json({
        success: true,
        message:
          "Kullanıcı kalıcı olarak silindi.",
      });
    } catch (error) {
      await client
        .query("ROLLBACK")
        .catch(() => {});

      console.error(
        "ADMIN USER DELETE ERROR:",
        error
      );

      next(error);
    } finally {
      client.release();
    }
  }
);

/* =========================================================================
   TÜM KULÜPLERİ GETİR
========================================================================= */

router.get(
  "/clubs",
  async (_req, res, next) => {
    try {
      const { rows } =
        await pool.query(`
          SELECT
            c.id,
            c.name,
            c.description,
            c.logo_url,
            c.cover_url,
            c.activities,
            c.meeting_schedule,
            c.location,
            c.created_at,
            c.updated_at,

            (
              SELECT COUNT(*)::int

              FROM club_memberships m

              WHERE
                m.club_id = c.id
                AND m.status = 'approved'
                AND m.membership_role = 'member'
            ) AS member_count,

            (
              SELECT u.id

              FROM club_memberships m

              JOIN users u
                ON u.id = m.user_id

              WHERE
                m.club_id = c.id
                AND m.membership_role = 'president'
                AND m.status = 'approved'

              LIMIT 1
            ) AS president_id,

            (
              SELECT
                CONCAT_WS(
                  ' ',
                  u.first_name,
                  u.last_name
                )

              FROM club_memberships m

              JOIN users u
                ON u.id = m.user_id

              WHERE
                m.club_id = c.id
                AND m.membership_role = 'president'
                AND m.status = 'approved'

              LIMIT 1
            ) AS president_name

          FROM clubs c

          ORDER BY
            c.name ASC
        `);

      res.json({
        clubs: rows,
      });
    } catch (error) {
      console.error(
        "ADMIN CLUB LIST ERROR:",
        error
      );

      next(error);
    }
  }
);

/* =========================================================================
   YENİ KULÜP OLUŞTUR
========================================================================= */

router.post(
  "/clubs",
  async (req, res, next) => {
    const {
      name,
      description,
      logoUrl,
      coverUrl,
      activities,
      meetingSchedule,
      location,
      presidentId,
    } = req.body || {};

    if (
      !name ||
      !name.trim()
    ) {
      return res.status(400).json({
        message:
          "Kulüp adı gereklidir.",
      });
    }

    const client =
      await pool.connect();

    try {
      await client.query("BEGIN");

      const created =
        await client.query(
          `
          INSERT INTO clubs
          (
            name,
            description,
            logo_url,
            cover_url,
            activities,
            meeting_schedule,
            location
          )

          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7
          )

          RETURNING
            id,
            name,
            description,
            logo_url,
            cover_url,
            activities,
            meeting_schedule,
            location,
            created_at,
            updated_at
          `,
          [
            name.trim(),
            description?.trim() ||
              null,
            logoUrl?.trim() ||
              null,
            coverUrl?.trim() ||
              null,
            activities?.trim() ||
              null,
            meetingSchedule?.trim() ||
              null,
            location?.trim() ||
              null,
          ]
        );

      const club =
        created.rows[0];

      if (presidentId) {
        const user =
          await client.query(
            `
           SELECT
  id,
  is_platform_admin

FROM users

WHERE
  id = $1
  AND is_active = true
            `,
            [presidentId]
          );

        if (!user.rows[0]) {
          await client.query(
            "ROLLBACK"
          );
if (user.rows[0].is_platform_admin) {
  await client.query("ROLLBACK");

  return res.status(403).json({
    message:
      "Sistem yöneticisi hiçbir kulübe başkan olarak atanamaz.",
  });
}
          return res.status(404).json({
            message:
              "Seçilen kulüp başkanı bulunamadı.",
          });
        }

        await client.query(
          `
          INSERT INTO club_memberships
          (
            club_id,
            user_id,
            membership_role,
            status
          )

          VALUES
          (
            $1,
            $2,
            'president',
            'approved'
          )

          ON CONFLICT (club_id, user_id)

          DO UPDATE SET
            membership_role = 'president',
            status = 'approved',
            updated_at = now()
          `,
          [
            club.id,
            presidentId,
          ]
        );

        await client.query(
          `
          UPDATE users

          SET
            role = 'club_president',
            updated_at = now()

          WHERE
            id = $1
            AND is_platform_admin = false
          `,
          [presidentId]
        );
      }

      await client.query("COMMIT");

      return res.status(201).json({
        success: true,
        club,
      });
    } catch (error) {
      await client
        .query("ROLLBACK")
        .catch(() => {});

      console.error(
        "ADMIN CLUB CREATE ERROR:",
        error
      );

      if (
        error.code === "23505"
      ) {
        return res.status(409).json({
          message:
            "Bu isimde bir kulüp zaten mevcut.",
        });
      }

      next(error);
    } finally {
      client.release();
    }
  }
);

/* =========================================================================
   KULÜP BİLGİLERİNİ GÜNCELLE
========================================================================= */

router.patch(
  "/clubs/:clubId",
  async (req, res, next) => {
    const {
      name,
      description,
      logoUrl,
      coverUrl,
      activities,
      meetingSchedule,
      location,
    } = req.body || {};

    try {
      const { rows } =
        await pool.query(
          `
          UPDATE clubs

          SET
            name =
              COALESCE(
                NULLIF($2, ''),
                name
              ),

            description =
              COALESCE(
                $3,
                description
              ),

            logo_url =
              COALESCE(
                $4,
                logo_url
              ),

            cover_url =
              COALESCE(
                $5,
                cover_url
              ),

            activities =
              COALESCE(
                $6,
                activities
              ),

            meeting_schedule =
              COALESCE(
                $7,
                meeting_schedule
              ),

            location =
              COALESCE(
                $8,
                location
              ),

            updated_at = now()

          WHERE id = $1

          RETURNING
            id,
            name,
            description,
            logo_url,
            cover_url,
            activities,
            meeting_schedule,
            location,
            created_at,
            updated_at
          `,
          [
            req.params.clubId,
            name?.trim(),
            description?.trim(),
            logoUrl?.trim(),
            coverUrl?.trim(),
            activities?.trim(),
            meetingSchedule?.trim(),
            location?.trim(),
          ]
        );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Kulüp bulunamadı.",
        });
      }

      return res.json({
        success: true,
        club: rows[0],
      });
    } catch (error) {
      console.error(
        "ADMIN CLUB UPDATE ERROR:",
        error
      );

      if (
        error.code === "23505"
      ) {
        return res.status(409).json({
          message:
            "Bu isimde başka bir kulüp zaten var.",
        });
      }

      next(error);
    }
  }
);

/* =========================================================================
   KULÜBÜ TAMAMEN SİL
========================================================================= */

router.delete(
  "/clubs/:clubId",
  async (req, res, next) => {
    const clubId = req.params.clubId;

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      /*
       * Önce kulübün gerçekten var olup olmadığını kontrol ediyoruz.
       */

      const clubResult = await client.query(
        `
        SELECT
          id,
          name,
          is_admin_hub
        FROM clubs
        WHERE id = $1
        `,
        [clubId]
      );

      if (!clubResult.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message:
            "Kulüp bulunamadı.",
        });
      }

      const club =
        clubResult.rows[0];

      /*
       * Yazılım Kulübü / yönetim merkezi korunuyor.
       */

      if (club.is_admin_hub) {
        await client.query("ROLLBACK");

        return res.status(403).json({
          message:
            "Yazılım Kulübü yönetim merkezi olduğu için silinemez.",
        });
      }

      /*
       * ÖNEMLİ:
       *
       * Burada events tablosuna,
       * event_attendances tablosuna veya
       * başka olmayan bir tabloya dokunmuyoruz.
       *
       * Sadece club_memberships ve clubs kullanılıyor.
       */

     /*
 * Bu kulüpte üyeliği bulunan kullanıcıları
 * silme işleminden önce kaydet.
 */
const affectedMembers =
  await client.query(
    `
    SELECT DISTINCT user_id
    FROM club_memberships
    WHERE club_id = $1
    `,
    [clubId]
  );

/*
 * Kulübün tüm üyeliklerini sil.
 */
await client.query(
  `
  DELETE FROM club_memberships
  WHERE club_id = $1
  `,
  [clubId]
);

      /*
       * Kulübü kalıcı olarak sil.
       */

      const deletedClub =
        await client.query(
          `
          DELETE FROM clubs
          WHERE id = $1
          RETURNING id, name
          `,
          [clubId]
        );

      if (!deletedClub.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message:
            "Kulüp silinemedi.",
        });
      }
/*
 * Kulüp silindikten sonra etkilenen kullanıcıların
 * rollerini kalan üyeliklerine göre yeniden hesapla.
 *
 * Platform admin hiçbir zaman değiştirilmez.
 */

for (const member of affectedMembers.rows) {
  await client.query(
    `
    UPDATE users u
    SET
      role = CASE
        WHEN u.is_platform_admin = true
          THEN 'admin'::user_role

        WHEN EXISTS (
          SELECT 1
          FROM club_memberships m
          WHERE
            m.user_id = u.id
            AND m.membership_role = 'president'
            AND m.status = 'approved'
        )
          THEN 'club_president'::user_role

        ELSE 'student'::user_role
      END,

      updated_at = now()

    WHERE u.id = $1
    `,
    [member.user_id]
  );
}
      await client.query("COMMIT");

      return res.json({
        success: true,
        message:
          `"${deletedClub.rows[0].name}" kulübü tamamen silindi.`,
      });
    } catch (error) {
      await client
        .query("ROLLBACK")
        .catch(() => {});

      console.error(
        "ADMIN CLUB DELETE ERROR:",
        error
      );

      /*
       * PostgreSQL foreign key hatası
       */

      if (
        error.code === "23503"
      ) {
        return res.status(409).json({
          message:
            "Bu kulüp başka bir kayıt tarafından kullanıldığı için silinemiyor. Önce kulübe bağlı kayıtların kaldırılması gerekiyor.",
        });
      }

      next(error);
    } finally {
      client.release();
    }
  }
);

/* =========================================================================
   KULÜP BAŞKANINI DEĞİŞTİR
========================================================================= */

router.put(
  "/clubs/:clubId/president",
  async (req, res, next) => {
    const {
      userId,
    } = req.body || {};

    const clubId =
      req.params.clubId;

    if (!userId) {
      return res.status(400).json({
        message:
          "Başkan atanacak kullanıcı seçilmelidir.",
      });
    }

    const client =
      await pool.connect();

    try {
      await client.query("BEGIN");

      const club =
        await client.query(
          `
          SELECT
            id,
            is_admin_hub

          FROM clubs

          WHERE id = $1
          `,
          [clubId]
        );

      if (!club.rows[0]) {
        await client.query(
          "ROLLBACK"
        );

        return res.status(404).json({
          message:
            "Kulüp bulunamadı.",
        });
      }

      const user =
        await client.query(
          `
          SELECT
            id,
            role,
            is_platform_admin

          FROM users

          WHERE
            id = $1
            AND is_active = true
          `,
          [userId]
        );

      if (!user.rows[0]) {
        await client.query(
          "ROLLBACK"
        );
if (user.rows[0].is_platform_admin) {
  await client.query("ROLLBACK");

  return res.status(403).json({
    message:
      "Sistem yöneticisi hiçbir kulübe başkan olarak atanamaz.",
  });
}
        return res.status(404).json({
          message:
            "Kullanıcı bulunamadı.",
        });
      }

      /*
       * Eski başkanı normal üye yap.
       */

      await client.query(
        `
        UPDATE club_memberships

        SET
          membership_role = 'member',
          updated_at = now()

        WHERE
          club_id = $1
          AND membership_role = 'president'
        `,
        [clubId]
      );

      /*
       * Yeni başkanı ekle.
       */

      await client.query(
        `
        INSERT INTO club_memberships
        (
          club_id,
          user_id,
          membership_role,
          status
        )

        VALUES
        (
          $1,
          $2,
          'president',
          'approved'
        )

        ON CONFLICT (club_id, user_id)

        DO UPDATE SET
          membership_role = 'president',
          status = 'approved',
          updated_at = now()
        `,
        [
          clubId,
          userId,
        ]
      );

      /*
       * Platform admin değilse kulüp başkanı yap.
       */

      await client.query(
        `
        UPDATE users

        SET
          role = 'club_president',
          updated_at = now()

        WHERE
          id = $1
          AND is_platform_admin = false
        `,
        [userId]
      );

      await client.query("COMMIT");

      return res.json({
        success: true,
        message:
          "Kulüp başkanı başarıyla güncellendi.",
      });
    } catch (error) {
      await client
        .query("ROLLBACK")
        .catch(() => {});

      console.error(
        "ADMIN PRESIDENT UPDATE ERROR:",
        error
      );

      next(error);
    } finally {
      client.release();
    }
  }
);

/* =========================================================================
   ROUTER
========================================================================= */

module.exports = router;