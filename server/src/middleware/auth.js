const jwt = require("jsonwebtoken");
const pool = require("../db");

async function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Oturum gerekli." });
  }

  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await pool.query("select id from users where id = $1 and is_active = true", [req.auth.sub]);
    if (!rows[0]) return res.status(401).json({ message: "Oturum geçersiz." });
    return next();
  } catch {
    return res.status(401).json({ message: "Oturum süresi dolmuş veya geçersiz." });
  }
}

async function requireClubPresident(req, res, next) {
  try {
    if (req.auth?.role !== "club_president") {
      return res.status(403).json({
        message: "Bu sayfaya erişim yetkiniz bulunmamaktadır.",
      });
    }

    const { rows } = await pool.query(
      `SELECT m.club_id
       FROM club_memberships m
       JOIN clubs c ON c.id = m.club_id
       WHERE m.user_id = $1
         AND m.membership_role = 'president'
         AND m.status = 'approved'
         AND c.is_active = true
       LIMIT 1`,
      [req.auth.sub]
    );

    if (!rows[0]) {
      return res.status(403).json({
        message: "Bu sayfaya erişim yetkiniz bulunmamaktadır.",
      });
    }

    // JWT'deki eski clubId yerine veritabanındaki güncel kulüp ID'sini kullan.
    req.auth.clubId = rows[0].club_id;

    return next();
  } catch (error) {
    return next(error);
  }
}
async function requireAdmin(req, res, next) {
  try {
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
      [req.auth?.sub]
    );

    if (!rows[0]) {
      return res.status(403).json({
        message:
          "Bu işlem için sistem yöneticisi yetkisi gereklidir.",
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
}
module.exports = { requireAuth, requireClubPresident, requireAdmin };
