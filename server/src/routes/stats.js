const express = require("express");
const pool = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const { rows } = await pool.query(`
      select
        (select count(*)::int from clubs) as club_count,
        (select count(*)::int from club_memberships where membership_role = 'member' and status = 'approved') as member_count,
        (select count(*)::int from club_events where status = 'published' and starts_at >= now()) as upcoming_event_count,
        (select count(*)::int from club_announcements where status = 'published' and published_at <= now() and (expires_at is null or expires_at > now())) as active_announcement_count
    `);
    res.json({ stats: rows[0] });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
