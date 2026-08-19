const fs = require("fs/promises");
const path = require("path");
const { Pool } = require("pg");

require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const migrationFiles = [
  "20260811_auth_hardening.sql",
  "20260811_membership_requests.sql",
  "20260811_announcement_expiry.sql",
  "20260811_event_attendance_requests.sql",
  "20260811_admin_club_management.sql",
  "20260811_profile_avatar.sql",
  "20260811_platform_admin.sql",
];

async function migrate() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL server/.env içinde tanımlanmalıdır.");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    for (const fileName of migrationFiles) {
      const filePath = path.resolve(__dirname, "..", "..", "database", fileName);
      const sql = await fs.readFile(filePath, "utf8");
      await pool.query(sql);
      console.log(`Uygulandı: ${fileName}`);
    }
  } finally {
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
});
