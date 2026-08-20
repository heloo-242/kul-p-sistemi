const express = require("express");
const pool = require("../db");
const { requireAuth, requireClubPresident } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `select c.id, c.name, c.description, c.logo_url, c.cover_url, c.email, c.phone, c.social_links, c.meeting_schedule, c.location,
              m.status as membership_status,
              (select count(*)::int from club_memberships cm where cm.club_id = c.id and cm.membership_role = 'member' and cm.status = 'approved') as member_count,
              (select concat_ws(' ', u.first_name, u.last_name) from club_memberships pm join users u on u.id = pm.user_id where pm.club_id = c.id and pm.membership_role = 'president' and pm.status = 'approved' limit 1) as president_name
       from clubs c
       left join club_memberships m on m.club_id = c.id and m.user_id = $1
       order by c.name asc`,
      [req.auth.sub]
    );

    res.json({ clubs: rows });
  } catch (error) {
    next(error);
  }
});

router.get("/upcoming", requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `select e.id, e.club_id, e.title, e.description, e.starts_at, e.ends_at, e.location, e.capacity, c.name as club_name,
              a.status as attendance_status
       from club_events e
       join clubs c on c.id = e.club_id
       left join event_attendances a on a.event_id = e.id and a.user_id = $1
       where e.status = 'published' and e.starts_at >= now()
       order by e.starts_at asc`,
      [req.auth.sub]
    );

    res.json({ events: rows });
  } catch (error) {
    next(error);
  }
});

router.get("/announcements/active", requireAuth, async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `select a.id, a.club_id, a.title, a.body, a.published_at, a.expires_at, c.name as club_name
       from club_announcements a
       join clubs c on c.id = a.club_id
       where a.status = 'published'
         and a.published_at <= now()
         and (a.expires_at is null or a.expires_at > now())
       order by a.published_at desc`
    );

    res.json({ announcements: rows });
  } catch (error) {
    next(error);
  }
});

router.post("/:clubId/membership-requests", requireAuth, async (req, res, next) => {
  if (req.auth.role !== "student") {
    return res.status(403).json({
      message: "Üyelik isteği yalnızca öğrenci hesapları tarafından gönderilebilir.",
    });
  }

  try {
    const club = await pool.query(
      "select id from clubs where id = $1",
      [req.params.clubId]
    );

    if (!club.rows[0]) {
      return res.status(404).json({
        message: "Kulüp bulunamadı.",
      });
    }

    const existing = await pool.query(
      "select id, status from club_memberships where club_id = $1 and user_id = $2",
      [req.params.clubId, req.auth.sub]
    );

    if (existing.rows[0]?.status === "pending") {
      return res.status(409).json({
        message: "Bu kulüp için zaten bekleyen bir isteğiniz var.",
      });
    }

    if (existing.rows[0]?.status === "approved") {
      return res.status(409).json({
        message: "Bu kulübün zaten üyesisiniz.",
      });
    }

    const { rows } = existing.rows[0]
      ? await pool.query(
          `update club_memberships
           set status = 'pending',
               membership_role = 'member',
               updated_at = now()
           where id = $1
           returning id, club_id, user_id, membership_role, status, created_at, updated_at`,
          [existing.rows[0].id]
        )
      : await pool.query(
          `insert into club_memberships
            (club_id, user_id, membership_role, status)
           values
            ($1, $2, 'member', 'pending')
           returning id, club_id, user_id, membership_role, status, created_at, updated_at`,
          [req.params.clubId, req.auth.sub]
        );

    res.status(201).json({
      membership: rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Bu kulüp için zaten bekleyen bir isteğiniz var.",
      });
    }

    next(error);
  }
});

router.post(
  "/:clubId/events/:eventId/attendance-requests",
  requireAuth,
  async (req, res, next) => {
    if (req.auth.role !== "student") {
      return res.status(403).json({
        message: "Katılım isteği yalnızca öğrenci hesapları tarafından gönderilebilir.",
      });
    }

    try {
      const event = await pool.query(
        `select id
         from club_events
         where id = $1
           and club_id = $2
           and status = 'published'
           and starts_at >= now()`,
        [
          req.params.eventId,
          req.params.clubId,
        ]
      );

      if (!event.rows[0]) {
        return res.status(404).json({
          message: "Etkinlik bulunamadı veya artık katılıma açık değil.",
        });
      }

      const existing = await pool.query(
        `select id, status
         from event_attendances
         where event_id = $1
           and user_id = $2`,
        [
          req.params.eventId,
          req.auth.sub,
        ]
      );

      if (existing.rows[0]?.status === "pending") {
        return res.status(409).json({
          message: "Bu etkinlik için başvurunuz zaten beklemede.",
        });
      }

      if (existing.rows[0]?.status === "approved") {
        return res.status(409).json({
          message: "Bu etkinliğe katılımınız zaten onaylandı.",
        });
      }

      const result = existing.rows[0]
        ? await pool.query(
            `update event_attendances
             set status = 'pending',
                 updated_at = now()
             where id = $1
             returning id, event_id, user_id, status`,
            [existing.rows[0].id]
          )
        : await pool.query(
            `insert into event_attendances
              (event_id, user_id, status)
             values
              ($1, $2, 'pending')
             returning id, event_id, user_id, status`,
            [
              req.params.eventId,
              req.auth.sub,
            ]
          );

      res.status(201).json({
        attendance: result.rows[0],
        message: "Katılım isteğiniz kulüp başkanına gönderildi.",
      });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "Bu etkinlik için başvurunuz zaten beklemede.",
        });
      }

      next(error);
    }
  }
);

// ============================================================
// ÜYELİK İSTEKLERİ
// ============================================================

router.get(
  "/:clubId/membership-requests",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    try {
      const { rows } = await pool.query(
        `select
           m.id,
           m.club_id,
           m.user_id,
           m.status,
           m.created_at,
           u.first_name,
           u.last_name,
           u.email,
           u.phone,
           u.school,
           u.department,
           u.avatar_url
         from club_memberships m
         join users u on u.id = m.user_id
         where m.club_id = $1
           and m.membership_role = 'member'
           and m.status = 'pending'
         order by m.created_at asc`,
        [req.params.clubId]
      );

      res.json({
        requests: rows,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:clubId/membership-requests/:membershipId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    try {
      const { rows } = await pool.query(
        `select
           m.id,
           m.club_id,
           m.user_id,
           m.status,
           m.created_at,
           u.first_name,
           u.last_name,
           u.email,
           u.phone,
           u.school,
           u.department,
           u.avatar_url,
           coalesce(
             json_agg(
               json_build_object(
                 'name', other_club.name,
                 'status', other_membership.status
               )
             ) filter (where other_club.id is not null),
             '[]'
           ) as other_clubs
         from club_memberships m
         join users u
           on u.id = m.user_id
         left join club_memberships other_membership
           on other_membership.user_id = u.id
          and other_membership.membership_role = 'member'
          and other_membership.status = 'approved'
         left join clubs other_club
           on other_club.id = other_membership.club_id
         where m.id = $1
           and m.club_id = $2
           and m.membership_role = 'member'
           and m.status = 'pending'
         group by m.id, u.id`,
        [
          req.params.membershipId,
          req.params.clubId,
        ]
      );

      if (!rows[0]) {
        return res.status(404).json({
          message: "Bekleyen üyelik isteği bulunamadı.",
        });
      }

      res.json({
        request: rows[0],
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/:clubId/membership-requests/approve-batch",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    const { membershipIds } = req.body || {};

    if (
      !Array.isArray(membershipIds) ||
      membershipIds.length === 0 ||
      membershipIds.some(
        (id) => typeof id !== "string"
      )
    ) {
      return res.status(400).json({
        message: "Onaylanacak üyelik isteklerini seçin.",
      });
    }

    try {
      const { rows } = await pool.query(
        `update club_memberships
         set status = 'approved',
             updated_at = now()
         where club_id = $1
           and id = any($2::uuid[])
           and membership_role = 'member'
           and status = 'pending'
         returning id, user_id, status`,
        [
          req.params.clubId,
          membershipIds,
        ]
      );

      res.json({
        approved: rows,
        count: rows.length,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// ETKİNLİK KATILIM İSTEKLERİ
// ============================================================

router.get(
  "/:clubId/event-requests",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    try {
      const { rows } = await pool.query(
        `select
           a.id,
           a.status,
           a.created_at,
           e.id as event_id,
           e.title as event_title,
           u.first_name,
           u.last_name,
           u.email,
           u.phone,
           u.school,
           u.department,
           u.avatar_url
         from event_attendances a
         join club_events e
           on e.id = a.event_id
         join users u
           on u.id = a.user_id
         where e.club_id = $1
           and a.status = 'pending'
         order by a.created_at asc`,
        [req.params.clubId]
      );

      res.json({
        requests: rows,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// TOPLU KATILIM İSTEĞİ ONAYLAMA / REDDETME
// ============================================================

// ============================================================
// ONAYLANAN ETKİNLİK KATILIMCILARI
// ============================================================

router.get(
  "/:clubId/event-attendees",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message:
          "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    try {
      const { rows } = await pool.query(
        `select
           a.id as attendance_id,
           a.event_id,
           a.user_id,
           a.status,
           a.checked_in_at,
           a.created_at as attendance_created_at,

           e.title as event_title,
           e.starts_at,
           e.ends_at,
           e.location,

           u.first_name,
           u.last_name,
           u.email,
           u.phone,
           u.school,
           u.department,
           u.avatar_url

         from event_attendances a

         join club_events e
           on e.id = a.event_id

         join users u
           on u.id = a.user_id

         where e.club_id = $1
           and a.status = 'approved'

         order by
           e.starts_at desc,
           u.first_name asc,
           u.last_name asc`,
        [req.params.clubId]
      );

      res.json({
        attendees: rows,
      });
    } catch (error) {
      console.error(
        "ONAYLANAN ETKİNLİK KATILIMCILARI HATASI:",
        error
      );

      next(error);
    }
  }
);

router.patch(
  "/:clubId/event-requests/batch",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    const {
      attendanceIds,
      status,
    } = req.body || {};

    if (
      !Array.isArray(attendanceIds) ||
      attendanceIds.length === 0
    ) {
      return res.status(400).json({
        message: "En az bir katılım isteği seçilmelidir.",
      });
    }

    if (
      !["approved", "rejected"].includes(status)
    ) {
      return res.status(400).json({
        message: "Geçersiz işlem durumu.",
      });
    }

    try {
      const { rows } = await pool.query(
        `update event_attendances a
         set status = $3,
             updated_at = now()
         from club_events e
         where a.id = any($1::uuid[])
           and e.id = a.event_id
           and e.club_id = $2
           and a.status = 'pending'
         returning
           a.id,
           a.event_id,
           a.user_id,
           a.status`,
        [
          attendanceIds,
          req.params.clubId,
          status,
        ]
      );

      res.json({
        success: true,
        updated: rows.length,
        attendances: rows,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// TEKLİ KATILIM İSTEĞİ ONAYLAMA / REDDETME
// ============================================================

router.patch(
  "/:clubId/event-requests/:attendanceId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    const { status } = req.body || {};

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message:
          "İstek yalnızca onaylanabilir veya reddedilebilir.",
      });
    }

    try {
      const { rows } = await pool.query(
        `update event_attendances a
         set status = $3,
             updated_at = now()
         from club_events e
         where a.id = $1
           and e.id = a.event_id
           and e.club_id = $2
           and a.status = 'pending'
         returning
           a.id,
           a.event_id,
           a.user_id,
           a.status`,
        [
          req.params.attendanceId,
          req.params.clubId,
          status,
        ]
      );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Bekleyen katılım isteği bulunamadı.",
        });
      }

      res.json({
        attendance: rows[0],
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// TEKİL ÜYELİK İSTEĞİ ONAYLAMA / REDDETME
// ============================================================

router.patch(
  "/:clubId/membership-requests/:membershipId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    if (req.auth.clubId !== req.params.clubId) {
      return res.status(403).json({
        message: "Bu kulübe erişim yetkiniz bulunmamaktadır.",
      });
    }

    const { status } = req.body || {};

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message:
          "İstek yalnızca onaylanabilir veya reddedilebilir.",
      });
    }

    try {
      const { rows } = await pool.query(
        `update club_memberships
         set status = $3,
             updated_at = now()
         where id = $1
           and club_id = $2
           and membership_role = 'member'
           and status = 'pending'
         returning
           id,
           club_id,
           user_id,
           status,
           updated_at`,
        [
          req.params.membershipId,
          req.params.clubId,
          status,
        ]
      );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Bekleyen üyelik isteği bulunamadı.",
        });
      }

      res.json({
        membership: rows[0],
      });
    } catch (error) {
      next(error);
    }
  }
);
// ============================================================
// ETKİNLİKLER
// ============================================================

// ETKİNLİKLERİ GETİR
router.get(
  "/:clubId/events",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      const clubId = String(
        req.params.clubId
      );

      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } =
        await pool.query(
          `
          SELECT
            id,
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_at,
            updated_at
              FROM club_events
WHERE club_id = $1
  AND starts_at >= now()
ORDER BY starts_at ASC
          `,
          [clubId]
        );

      return res.status(200).json({
        events: rows,
      });
    } catch (error) {
      console.error(
        "ETKİNLİKLERİ GETİRME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlikler getirilemedi.",
      });
    }
  }
);

// YENİ ETKİNLİK YAYINLA
router.post(
  "/:clubId/events",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log(
      "🔥 ETKİNLİK POST ROUTE ÇALIŞTI"
    );

    try {
      const clubId = String(
        req.params.clubId
      );

      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        description,
        startsAt,
        endsAt,
        location,
        capacity,
        status = "published",
      } = req.body || {};

      const finalTitle =
        title &&
        String(title).trim()
          ? String(title).trim()
          : "";

      const finalDescription =
        description &&
        String(description).trim()
          ? String(description).trim()
          : null;

      const finalStartsAt =
        startsAt &&
        String(startsAt).trim()
          ? String(startsAt).trim()
          : "";

      const finalEndsAt =
        endsAt &&
        String(endsAt).trim()
          ? String(endsAt).trim()
          : null;

      const finalLocation =
        location &&
        String(location).trim()
          ? String(location).trim()
          : null;

      let finalCapacity = null;

      if (
        capacity !== null &&
        capacity !== undefined &&
        capacity !== ""
      ) {
        finalCapacity = Number(
          capacity
        );

        if (
          !Number.isFinite(
            finalCapacity
          ) ||
          finalCapacity < 0
        ) {
          return res.status(400).json({
            message:
              "Kapasite geçerli bir sayı olmalıdır.",
          });
        }
      }

      if (!finalTitle) {
        return res.status(400).json({
          message:
            "Etkinlik başlığı gereklidir.",
        });
      }

      if (!finalStartsAt) {
        return res.status(400).json({
          message:
            "Başlangıç zamanı gereklidir.",
        });
      }

      if (
        !["draft", "published"].includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Geçersiz etkinlik durumu.",
        });
      }
const startDate =
  new Date(
    finalStartsAt
  );

if (
  Number.isNaN(
    startDate.getTime()
  )
) {
  return res.status(400).json({
    message:
      "Başlangıç zamanı geçerli bir tarih değil.",
  });
}

if (
  startDate.getTime() <=
  Date.now()
) {
  return res.status(400).json({
    message:
      "Etkinlik başlangıcı gelecekte bir tarih ve saat olmalıdır.",
  });
}

if (finalEndsAt) {
  const endDate =
    new Date(
      finalEndsAt
    );

  if (
    Number.isNaN(
      endDate.getTime()
    )
  ) {
    return res.status(400).json({
      message:
        "Bitiş zamanı geçerli bir tarih değil.",
    });
  }

  if (
    endDate.getTime() <=
    startDate.getTime()
  ) {
    return res.status(400).json({
      message:
        "Bitiş zamanı başlangıç zamanından sonra olmalıdır.",
    });
  }
}
      console.log(
        "ETKİNLİK OLUŞTURULUYOR:",
        {
          clubId,
          title: finalTitle,
          description:
            finalDescription,
          startsAt:
            finalStartsAt,
          endsAt:
            finalEndsAt,
          location:
            finalLocation,
          capacity:
            finalCapacity,
          status,
        }
      );

      const { rows } =
        await pool.query(
          `
          INSERT INTO club_events
          (
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by
          )
          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            false,
            $9
          )
          RETURNING
            id,
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by,
            created_at,
            updated_at
          `,
          [
            clubId,
            finalTitle,
            finalDescription,
            finalStartsAt,
            finalEndsAt,
            finalLocation,
            finalCapacity,
            status,
            req.auth.sub,
          ]
        );

      if (!rows[0]) {
        return res.status(500).json({
          message:
            "Etkinlik oluşturulamadı.",
        });
      }

      console.log(
        "✅ ETKİNLİK OLUŞTURULDU:",
        rows[0].id
      );

      return res.status(201).json({
        success: true,
        event: rows[0],
      });
    } catch (error) {
      console.error(
        "❌ ETKİNLİK OLUŞTURMA HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlik oluşturulamadı.",
      });
    }
  }
);
// ============================================================
// ÜYE YÖNETİMİ
// ============================================================

// KULÜP ÜYELERİNİ GETİR
router.get(
  "/:clubId/members",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      const clubId = String(
        req.params.clubId
      );

      // Başkan sadece kendi kulübünün
      // üyelerini görebilir.
      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } =
        await pool.query(
          `
          SELECT
            m.id AS membership_id,
            m.club_id,
            m.user_id,
            m.membership_role,
            m.status AS membership_status,
            m.created_at AS membership_created_at,

            u.first_name,
            u.last_name,
            u.email,
            u.phone,
            u.school,
            u.department,
            u.avatar_url,

            COALESCE(
              stats.event_count,
              0
            )::int AS event_count,

            stats.last_event_at,

            CASE
              WHEN COALESCE(
                stats.event_count,
                0
              ) > 0
              THEN true
              ELSE false
            END AS is_active_member

          FROM club_memberships m

          INNER JOIN users u
            ON u.id = m.user_id

          LEFT JOIN (
            SELECT
              a.user_id,
              COUNT(*)::int AS event_count,
              MAX(e.starts_at) AS last_event_at

            FROM event_attendances a

            INNER JOIN club_events e
              ON e.id = a.event_id

            WHERE a.status = 'approved'
              AND e.club_id = $1

            GROUP BY a.user_id
          ) stats
            ON stats.user_id = u.id

          WHERE m.club_id = $1
            AND m.membership_role = 'member'
            AND m.status = 'approved'

          ORDER BY
            u.first_name ASC,
            u.last_name ASC
          `,
          [clubId]
        );

      console.log(
        "✅ KULÜP ÜYELERİ GETİRİLDİ:",
        rows.length
      );

      return res.status(200).json({
        members: rows,
      });
    } catch (error) {
      console.error(
        "❌ KULÜP ÜYELERİ GETİRME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Kulüp üyeleri getirilemedi.",
      });
    }
  }
);

// TEK BİR ÜYENİN PROFİLİ
router.get(
  "/:clubId/members/:userId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      const clubId = String(
        req.params.clubId
      );

      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } =
        await pool.query(
          `
          SELECT
            m.id AS membership_id,
            m.club_id,
            m.user_id,
            m.membership_role,
            m.status AS membership_status,
            m.created_at AS membership_created_at,

            u.first_name,
            u.last_name,
            u.email,
            u.phone,
            u.school,
            u.department,
            u.avatar_url,

            COALESCE(
              stats.event_count,
              0
            )::int AS event_count,

            stats.last_event_at

          FROM club_memberships m

          INNER JOIN users u
            ON u.id = m.user_id

          LEFT JOIN (
            SELECT
              a.user_id,
              COUNT(*)::int AS event_count,
              MAX(e.starts_at) AS last_event_at

            FROM event_attendances a

            INNER JOIN club_events e
              ON e.id = a.event_id

            WHERE a.status = 'approved'
              AND e.club_id = $1

            GROUP BY a.user_id
          ) stats
            ON stats.user_id = u.id

          WHERE m.club_id = $1
            AND m.user_id = $2
            AND m.membership_role = 'member'
            AND m.status = 'approved'

          LIMIT 1
          `,
          [
            clubId,
            req.params.userId,
          ]
        );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Kulüp üyesi bulunamadı.",
        });
      }

      return res.status(200).json({
        member: rows[0],
      });
    } catch (error) {
      console.error(
        "❌ ÜYE PROFİLİ GETİRME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Üye profili getirilemedi.",
      });
    }
  }
);
// ============================================================
// ÜYE SİL
// ============================================================

console.log("🔥🔥🔥 ÜYE SİLME ROUTE YÜKLENDİ");

router.delete(
  "/:clubId/members/:membershipId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log("🔥 ÜYE DELETE ROUTE ÇALIŞTI");
    console.log(
      "CLUB ID:",
      req.params.clubId
    );
    console.log(
      "MEMBERSHIP ID:",
      req.params.membershipId
    );

    try {
      const clubId =
        String(req.params.clubId);

      const membershipId =
        String(
          req.params.membershipId
        );

      if (
        String(req.auth.clubId) !==
        clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const existingMembership =
        await pool.query(
          `
          SELECT
            id,
            club_id,
            user_id,
            membership_role,
            status
          FROM club_memberships
          WHERE id = $1
            AND club_id = $2
            AND membership_role = 'member'
            AND status = 'approved'
          LIMIT 1
          `,
          [
            membershipId,
            clubId,
          ]
        );

      if (
        !existingMembership
          .rows[0]
      ) {
        return res.status(404).json({
          message:
            "Silinecek kulüp üyesi bulunamadı.",
        });
      }

      await pool.query(
        `
        DELETE FROM event_attendances
        WHERE user_id = $1
          AND event_id IN (
            SELECT id
            FROM club_events
            WHERE club_id = $2
          )
        `,
        [
          existingMembership
            .rows[0]
            .user_id,
          clubId,
        ]
      );

      const { rows } =
        await pool.query(
          `
          DELETE FROM club_memberships
          WHERE id = $1
            AND club_id = $2
            AND membership_role = 'member'
          RETURNING
            id,
            club_id,
            user_id
          `,
          [
            membershipId,
            clubId,
          ]
        );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Üye silinemedi.",
        });
      }

      console.log(
        "✅ ÜYE BAŞARIYLA SİLİNDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        message:
          "Üye kulüpten başarıyla silindi.",
        id: rows[0].id,
      });
    } catch (error) {
      console.error(
        "❌ ÜYE SİLME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Üye silinemedi.",
      });
    }
  }
);
// ============================================================
// ÜYE SİL
// ============================================================

router.delete(
  "/:clubId/members/:membershipId",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log("🔥 ÜYE DELETE ROUTE ÇALIŞTI");
    console.log("CLUB ID:", req.params.clubId);
    console.log(
      "MEMBERSHIP ID:",
      req.params.membershipId
    );

    try {
      const clubId = String(req.params.clubId);
      const membershipId = String(
        req.params.membershipId
      );

      // Başkan sadece kendi kulübündeki
      // üyeyi silebilir.
      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      // Silinecek üyeliğin gerçekten bu kulübe
      // ait ve onaylanmış bir üye olduğunu kontrol et.
      const existingMembership =
        await pool.query(
          `
          SELECT
            id,
            club_id,
            user_id,
            membership_role,
            status
          FROM club_memberships
          WHERE id = $1
            AND club_id = $2
            AND membership_role = 'member'
            AND status = 'approved'
          LIMIT 1
          `,
          [
            membershipId,
            clubId,
          ]
        );

      if (!existingMembership.rows[0]) {
        return res.status(404).json({
          message:
            "Silinecek kulüp üyesi bulunamadı.",
        });
      }

      // Üyenin etkinlik katılım kayıtlarını
      // önce siliyoruz.
      await pool.query(
        `
        DELETE FROM event_attendances
        WHERE user_id = $1
          AND event_id IN (
            SELECT id
            FROM club_events
            WHERE club_id = $2
          )
        `,
        [
          existingMembership.rows[0].user_id,
          clubId,
        ]
      );

      // Daha sonra kulüp üyeliğini siliyoruz.
      const { rows } =
        await pool.query(
          `
          DELETE FROM club_memberships
          WHERE id = $1
            AND club_id = $2
            AND membership_role = 'member'
          RETURNING
            id,
            club_id,
            user_id
          `,
          [
            membershipId,
            clubId,
          ]
        );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Üye silinemedi.",
        });
      }

      console.log(
        "✅ ÜYE BAŞARIYLA SİLİNDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        message:
          "Üye kulüpten başarıyla silindi.",
        id: rows[0].id,
      });
    } catch (error) {
      console.error(
        "❌ ÜYE SİLME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Üye silinemedi.",
      });
    }
  }
);
// ============================================================
// TEK KULÜP
// ============================================================


// ============================================================
// ETKİNLİKLER
// ============================================================

// ETKİNLİKLERİ LİSTELE
router.get(
  "/:clubId/events",
  requireAuth,
  async (req, res, next) => {
    try {
      if (
        req.auth.role === "club_president" &&
        req.auth.clubId &&
        String(req.auth.clubId) !== String(req.params.clubId)
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } = await pool.query(
        `
        SELECT
          id,
          club_id,
                title,
          description,
          starts_at,
          ends_at,
          location,
          capacity,
          status,
          qr_checkin_enabled,
          created_at,
          updated_at
        FROM club_events
        WHERE club_id = $1
        ORDER BY starts_at ASC
        `,
        [req.params.clubId]
      );

      return res.json({
        events: rows,
      });
    } catch (error) {
      console.error(
        "ETKİNLİK LİSTELEME HATASI:",
        error
      );

      next(error);
    }
  }
);

// ETKİNLİK YAYINLA
router.post(
  "/:clubId/events",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log(
      "🔥 ETKİNLİK POST ROUTE ÇALIŞTI"
    );

    try {
      const clubId = String(
        req.params.clubId
      );

      if (
        String(req.auth.clubId) !==
        clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        description,
        startsAt,
        endsAt,
        location,
        capacity,
        status = "published",
      } = req.body || {};

      const finalTitle =
        title &&
        String(title).trim()
          ? String(title).trim()
          : "";

      const finalDescription =
        description &&
        String(description).trim()
          ? String(description).trim()
          : null;

      const finalStartsAt =
        startsAt &&
        String(startsAt).trim()
          ? String(startsAt).trim()
          : "";

      const finalEndsAt =
        endsAt &&
        String(endsAt).trim()
          ? String(endsAt).trim()
          : null;

      const finalLocation =
        location &&
        String(location).trim()
          ? String(location).trim()
          : null;

      let finalCapacity = null;

      if (
        capacity !== null &&
        capacity !== undefined &&
        capacity !== ""
      ) {
        finalCapacity = Number(
          capacity
        );

        if (
          !Number.isFinite(
            finalCapacity
          ) ||
          finalCapacity < 0
        ) {
          return res.status(400).json({
            message:
              "Kapasite geçerli bir sayı olmalıdır.",
          });
        }
      }

      if (!finalTitle) {
        return res.status(400).json({
          message:
            "Etkinlik başlığı gereklidir.",
        });
      }

      if (!finalStartsAt) {
        return res.status(400).json({
          message:
            "Başlangıç zamanı gereklidir.",
        });
      }

      if (
        !["draft", "published"].includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Geçersiz etkinlik durumu.",
        });
      }

      console.log(
        "ETKİNLİK INSERT:",
        {
          clubId,
          title: finalTitle,
          startsAt: finalStartsAt,
          endsAt: finalEndsAt,
          location: finalLocation,
          capacity: finalCapacity,
          status,
        }
      );

      const { rows } =
        await pool.query(
          `
          INSERT INTO club_events
          (
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by
          )
          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            false,
            $9
          )
          RETURNING
            id,
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by,
            created_at,
            updated_at
          `,
          [
            clubId,
            finalTitle,
            finalDescription,
            finalStartsAt,
            finalEndsAt,
            finalLocation,
            finalCapacity,
            status,
            req.auth.sub,
          ]
        );

      if (!rows[0]) {
        return res.status(500).json({
          message:
            "Etkinlik oluşturulamadı.",
        });
      }

      console.log(
        "✅ ETKİNLİK OLUŞTURULDU:",
        rows[0].id
      );

      return res.status(201).json({
        success: true,
        event: rows[0],
      });
    } catch (error) {
      console.error(
        "❌ ETKİNLİK OLUŞTURMA HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlik oluşturulamadı.",
      });
    }
  }
);

router.get("/:clubId", requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `select
         c.id,
         c.name,
         c.description,
         c.logo_url,
         c.cover_url,
         c.email,
         c.phone,
         c.social_links,
         c.meeting_schedule,
         c.location,
         c.created_at,
         c.updated_at,

         m.status as membership_status,

         (
           select count(*)::int
           from club_memberships cm
           where cm.club_id = c.id
             and cm.membership_role = 'member'
             and cm.status = 'approved'
         ) as member_count,

         (
           select u.first_name
           from club_memberships pm
           join users u
             on u.id = pm.user_id
           where pm.club_id = c.id
             and pm.membership_role = 'president'
             and pm.status = 'approved'
           limit 1
         ) as president_first_name,

         (
           select u.last_name
           from club_memberships pm
           join users u
             on u.id = pm.user_id
           where pm.club_id = c.id
             and pm.membership_role = 'president'
             and pm.status = 'approved'
           limit 1
         ) as president_last_name,

         (
           select u.email
           from club_memberships pm
           join users u
             on u.id = pm.user_id
           where pm.club_id = c.id
             and pm.membership_role = 'president'
             and pm.status = 'approved'
           limit 1
         ) as president_email,

         (
           select u.phone
           from club_memberships pm
           join users u
             on u.id = pm.user_id
           where pm.club_id = c.id
             and pm.membership_role = 'president'
             and pm.status = 'approved'
           limit 1
         ) as president_phone,

         (
           select u.school
           from club_memberships pm
           join users u
             on u.id = pm.user_id
           where pm.club_id = c.id
             and pm.membership_role = 'president'
             and pm.status = 'approved'
           limit 1
         ) as president_school

       from clubs c

       left join club_memberships m
         on m.club_id = c.id
        and m.user_id = $2

       where c.id = $1`,
      [
        req.params.clubId,
        req.auth.sub,
      ]
    );

    if (!rows[0]) {
      return res.status(404).json({
        message: "Kulüp bulunamadı.",
      });
    }

    res.json({
      club: rows[0],
    });
  } catch (error) {
    next(error);
  }
});

// ============================================================
// DUYURULAR
// ============================================================

router.get(
  "/:clubId/announcements",
  requireAuth,
  async (req, res, next) => {
    try {
      if (
        req.auth.role === "club_president" &&
        req.auth.clubId &&
        req.auth.clubId !== req.params.clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } = await pool.query(
        `select
           id,
           title,
           body,
           status,
           published_at,
           created_at,
           updated_at
         from club_announcements
         where club_id = $1
         order by created_at desc`,
        [req.params.clubId]
      );

      res.json({
        announcements: rows,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/:clubId/announcements",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      if (req.auth.clubId !== req.params.clubId) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        body,
        status = "draft",
        publishedAt,
        expiresAt,
      } = req.body || {};

      if (!title || !body) {
        return res.status(400).json({
          message: "Başlık ve içerik gereklidir.",
        });
      }

      if (!["draft", "published"].includes(status)) {
        return res.status(400).json({
          message: "Geçersiz duyuru durumu.",
        });
      }

      const { rows } = await pool.query(
        `insert into club_announcements
          (club_id, title, body, status, published_at, expires_at, created_by)
         values
          ($1, $2, $3, $4, $5, $6, $7)
         returning
          id,
          title,
          body,
          status,
          published_at,
          expires_at,
          created_at,
          updated_at`,
        [
          req.params.clubId,
          title.trim(),
          body.trim(),
          status,
          status === "published"
            ? (publishedAt || new Date())
            : null,
          expiresAt || null,
          req.auth.sub,
        ]
      );

      res.status(201).json({
        announcement: rows[0],
      });
    } catch (error) {
      next(error);
    }
  }
);
// ============================================================
// ETKİNLİKLER
// ============================================================

// ETKİNLİKLERİ GETİR
router.get(
  "/:clubId/events",
  requireAuth,
  async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `
        SELECT
          id,
          club_id,
          title,
          description,
          starts_at,
          ends_at,
          location,
          capacity,
          status,
          qr_checkin_enabled,
          created_at,
          updated_at
        FROM club_events
        WHERE club_id = $1
        ORDER BY starts_at ASC
        `,
        [req.params.clubId]
      );

      res.json({
        events: rows,
      });
    } catch (error) {
      console.error(
        "ETKİNLİKLERİ GETİRME HATASI:",
        error
      );

      next(error);
    }
  }
);

// ============================================================
// YENİ ETKİNLİK OLUŞTUR
// ============================================================

router.post(
  "/:clubId/events",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log(
      "🔥 ETKİNLİK POST ROUTE ÇALIŞTI"
    );

    try {
      const clubId = String(
        req.params.clubId
      );

      // Kulüp başkanı gerçekten bu kulübün
      // başkanı mı?
      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        description,
        startsAt,
        endsAt,
        location,
        capacity,
        status = "published",
      } = req.body || {};

      const finalTitle =
        title &&
        String(title).trim()
          ? String(title).trim()
          : "";

      const finalDescription =
        description &&
        String(description).trim()
          ? String(description).trim()
          : null;

      const finalStartsAt =
        startsAt &&
        String(startsAt).trim()
          ? String(startsAt).trim()
          : "";

      const finalEndsAt =
        endsAt &&
        String(endsAt).trim()
          ? String(endsAt).trim()
          : null;

      const finalLocation =
        location &&
        String(location).trim()
          ? String(location).trim()
          : null;

      let finalCapacity = null;

      if (
        capacity !== null &&
        capacity !== undefined &&
        capacity !== ""
      ) {
        finalCapacity = Number(
          capacity
        );

        if (
          !Number.isFinite(
            finalCapacity
          ) ||
          finalCapacity < 0
        ) {
          return res.status(400).json({
            message:
              "Kapasite geçerli bir sayı olmalıdır.",
          });
        }
      }

      // Zorunlu alanlar

      if (!finalTitle) {
        return res.status(400).json({
          message:
            "Etkinlik başlığı gereklidir.",
        });
      }

      if (!finalStartsAt) {
        return res.status(400).json({
          message:
            "Başlangıç zamanı gereklidir.",
        });
      }

      if (
        !["draft", "published"].includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Geçersiz etkinlik durumu.",
        });
      }

      console.log(
        "ETKİNLİK OLUŞTURULUYOR:",
        {
          clubId,
          title: finalTitle,
          description:
            finalDescription,
          startsAt:
            finalStartsAt,
          endsAt:
            finalEndsAt,
          location:
            finalLocation,
          capacity:
            finalCapacity,
          status,
        }
      );

      const { rows } =
        await pool.query(
          `
          INSERT INTO club_events
          (
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by
          )
          VALUES
          (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            false,
            $9
          )
          RETURNING
            id,
            club_id,
            title,
            description,
            starts_at,
            ends_at,
            location,
            capacity,
            status,
            qr_checkin_enabled,
            created_by,
            created_at,
            updated_at
          `,
          [
            clubId,
            finalTitle,
            finalDescription,
            finalStartsAt,
            finalEndsAt,
            finalLocation,
            finalCapacity,
            status,
            req.auth.sub,
          ]
        );

      if (!rows[0]) {
        return res.status(500).json({
          message:
            "Etkinlik oluşturulamadı.",
        });
      }

      console.log(
        "✅ ETKİNLİK OLUŞTURULDU:",
        rows[0].id
      );

      return res.status(201).json({
        success: true,
        event: rows[0],
      });
    } catch (error) {
      console.error(
        "❌ ETKİNLİK OLUŞTURMA HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlik oluşturulamadı.",
      });
    }
  }
);
// ============================================================
// DUYURU GÜNCELLEME
// ============================================================

// ============================================================
// DUYURU GÜNCELLEME
// ============================================================

router.put(
  "/:clubId/announcements/:id",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      const clubId = String(req.params.clubId);
      const announcementId = String(req.params.id);

      // Başkan gerçekten bu kulübün başkanı mı?
      if (
        String(req.auth.clubId) !== clubId
      ) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        body,
        status = "published",
      } = req.body || {};

      const finalTitle =
        title && String(title).trim()
          ? String(title).trim()
          : "Kulüp Duyurusu";

      const finalBody =
        body && String(body).trim()
          ? String(body).trim()
          : "";

      if (!finalBody) {
        return res.status(400).json({
          message:
            "Duyuru metni boş bırakılamaz.",
        });
      }

      if (
        !["draft", "published"].includes(status)
      ) {
        return res.status(400).json({
          message:
            "Geçersiz duyuru durumu.",
        });
      }

      /*
       * ÖNEMLİ:
       * $5 artık iki farklı yerde kullanılmıyor.
       * CASE içinde doğrudan sabit değer kullanıyoruz.
       */

     const { rows } =
  await pool.query(
    `
    UPDATE club_announcements
    SET
      title = $3,
      body = $4,
      status = 'published',
      updated_at = NOW(),
      published_at =
        COALESCE(
          published_at,
          NOW()
        )

    WHERE id = $1
      AND club_id = $2

    RETURNING
      id,
      club_id,
      title,
      body,
      status,
      published_at,
      expires_at,
      created_at,
      updated_at
    `,
    [
      announcementId,
      clubId,
      finalTitle,
      finalBody,
    ]
  );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Güncellenecek duyuru bulunamadı.",
        });
      }

      console.log(
        "DUYURU GÜNCELLENDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        announcement: rows[0],
      });
    } catch (error) {
      console.error(
        "DUYURU GÜNCELLEME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Duyuru güncellenemedi.",
      });
    }
  }
);
// ============================================================
// ETKİNLİK GÜNCELLEME
// ============================================================

router.put(
  "/:clubId/events/:id",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    try {
      const clubId = String(req.params.clubId);
      const eventId = String(req.params.id);

      // Başkan sadece kendi kulübündeki etkinliği güncelleyebilir.
      if (String(req.auth.clubId) !== clubId) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const {
        title,
        description,
        startsAt,
        endsAt,
        location,
        capacity,
        status,
      } = req.body || {};

      const finalTitle =
        title !== undefined &&
        title !== null &&
        String(title).trim()
          ? String(title).trim()
          : "";

      if (!finalTitle) {
        return res.status(400).json({
          message:
            "Etkinlik adı boş bırakılamaz.",
        });
      }

      const finalStartsAt =
        startsAt !== undefined &&
        startsAt !== null &&
        String(startsAt).trim()
          ? String(startsAt).trim()
          : "";

      if (!finalStartsAt) {
        return res.status(400).json({
          message:
            "Başlangıç zamanı boş bırakılamaz.",
        });
      }

      const finalDescription =
        description !== undefined &&
        description !== null &&
        String(description).trim()
          ? String(description).trim()
          : null;

      const finalEndsAt =
        endsAt !== undefined &&
        endsAt !== null &&
        String(endsAt).trim()
          ? String(endsAt).trim()
          : null;

      const finalLocation =
        location !== undefined &&
        location !== null &&
        String(location).trim()
          ? String(location).trim()
          : null;

      let finalCapacity = null;

      if (
        capacity !== null &&
        capacity !== undefined &&
        capacity !== ""
      ) {
        finalCapacity = Number(capacity);

        if (
          !Number.isFinite(finalCapacity) ||
          finalCapacity < 0
        ) {
          return res.status(400).json({
            message:
              "Kapasite geçerli bir sayı olmalıdır.",
          });
        }
      }

      const finalStatus =
        status &&
        ["draft", "published"].includes(
          String(status)
        )
          ? String(status)
          : "published";

      // Etkinliğin gerçekten bu kulübe ait olduğunu kontrol et.
      const existingEvent = await pool.query(
        `
        SELECT id
        FROM club_events
        WHERE id = $1
          AND club_id = $2
        LIMIT 1
        `,
        [eventId, clubId]
      );

      if (!existingEvent.rows[0]) {
        return res.status(404).json({
          message:
            "Güncellenecek etkinlik bulunamadı.",
        });
      }

      const { rows } = await pool.query(
        `
        UPDATE club_events
        SET
          title = $3,
          description = $4,
          starts_at = $5,
          ends_at = $6,
          location = $7,
          capacity = $8,
          status = $9,
          updated_at = NOW()
        WHERE id = $1
          AND club_id = $2
        RETURNING
          id,
          club_id,
          title,
          description,
          starts_at,
          ends_at,
          location,
          capacity,
          status,
          qr_checkin_enabled,
          created_at,
          updated_at
        `,
        [
          eventId,
          clubId,
          finalTitle,
          finalDescription,
          finalStartsAt,
          finalEndsAt,
          finalLocation,
          finalCapacity,
          finalStatus,
        ]
      );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Etkinlik güncellenemedi.",
        });
      }

      console.log(
        "✅ ETKİNLİK GÜNCELLENDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        event: rows[0],
      });
    } catch (error) {
      console.error(
        "❌ ETKİNLİK GÜNCELLEME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlik güncellenemedi.",
      });
    }
  }
);
// ============================================================
// DUYURU SİL
// ============================================================

router.delete(
  "/:clubId/announcements/:id",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log("🔥🔥🔥 DUYURU DELETE ROUTE ÇALIŞTI");
    console.log("CLUB ID:", req.params.clubId);
    console.log("ANNOUNCEMENT ID:", req.params.id);

  
    try {
      const clubId = String(req.params.clubId);
      const announcementId = String(req.params.id);

      // Başkan sadece kendi kulübünün duyurusunu silebilir.
      if (String(req.auth.clubId) !== clubId) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      const { rows } = await pool.query(
        `
        DELETE FROM club_announcements
        WHERE id = $1
          AND club_id = $2
        RETURNING id
        `,
        [
          announcementId,
          clubId,
        ]
      );

      if (!rows[0]) {
        return res.status(404).json({
          message:
            "Silinecek duyuru bulunamadı.",
        });
      }

      console.log(
        "✅ DUYURU SİLİNDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        message: "Duyuru başarıyla silindi.",
        id: rows[0].id,
      });
    } catch (error) {
      console.error(
        "❌ DUYURU SİLME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Duyuru silinemedi.",
      });
    }
  }
);


// ============================================================
// ETKİNLİK SİL
// ============================================================
router.delete(
  "/:clubId/events/:id",
  requireAuth,
  requireClubPresident,
  async (req, res, next) => {
    console.log("🔥🔥🔥 ETKİNLİK DELETE ROUTE ÇALIŞTI");
    console.log("CLUB ID:", req.params.clubId);
    console.log("EVENT ID:", req.params.id);

    const client = await pool.connect();

    try {
      const clubId = String(req.params.clubId);
      const eventId = String(req.params.id);

      // Başkan sadece kendi kulübünün etkinliğini silebilir.
      if (String(req.auth.clubId) !== clubId) {
        return res.status(403).json({
          message:
            "Bu kulübe erişim yetkiniz bulunmamaktadır.",
        });
      }

      await client.query("BEGIN");

      // Önce etkinliğin gerçekten bu kulübe ait
      // olduğunu kontrol et.
      const existingEvent = await client.query(
        `
        SELECT id
        FROM club_events
        WHERE id = $1
          AND club_id = $2
        LIMIT 1
        `,
        [
          eventId,
          clubId,
        ]
      );

      if (!existingEvent.rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message:
            "Silinecek etkinlik bulunamadı.",
        });
      }

      // Etkinliğe bağlı katılım kayıtlarını
      // önce siliyoruz.
      await client.query(
        `
        DELETE FROM event_attendances
        WHERE event_id = $1
        `,
        [eventId]
      );

      // Daha sonra etkinliği siliyoruz.
      const { rows } = await client.query(
        `
        DELETE FROM club_events
        WHERE id = $1
          AND club_id = $2
        RETURNING id
        `,
        [
          eventId,
          clubId,
        ]
      );

      if (!rows[0]) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message:
            "Etkinlik silinemedi.",
        });
      }

      await client.query("COMMIT");

      console.log(
        "✅ ETKİNLİK SİLİNDİ:",
        rows[0].id
      );

      return res.status(200).json({
        success: true,
        message:
          "Etkinlik başarıyla silindi.",
        id: rows[0].id,
      });
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});

      console.error(
        "❌ ETKİNLİK SİLME HATASI:",
        error
      );

      return res.status(500).json({
        message:
          error?.message ||
          "Etkinlik silinemedi.",
      });
    } finally {
      client.release();
    }
  }
);


module.exports = router;