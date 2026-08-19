require("dotenv").config({
  path: require("path").resolve(__dirname, "..", ".env"),
});

const express = require("express");
const cors = require("cors");
const path = require("path");

const pool = require("./db");

/* =========================================================
   GEÇMİŞ ETKİNLİKLERİ OTOMATİK TEMİZLEME
========================================================= */

const cleanupExpiredEvents = async () => {
  try {
    const result = await pool.query(`
      DELETE FROM club_events
      WHERE starts_at < NOW()
    `);

    if (result.rowCount > 0) {
      console.log(
        `🗑️ ${result.rowCount} geçmiş etkinlik otomatik olarak silindi.`
      );
    }
  } catch (error) {
    console.error(
      "GEÇMİŞ ETKİNLİKLERİ TEMİZLEME HATASI:",
      error
    );
  }
};

const authRoutes = require("./routes/auth");
const clubsRoutes = require("./routes/clubs");
const adminRoutes = require("./routes/admin");
const statsRoutes = require("./routes/stats");

if (
  !process.env.DATABASE_URL ||
  !process.env.JWT_SECRET
) {
  throw new Error(
    "DATABASE_URL ve JWT_SECRET değerleri server/.env içinde tanımlanmalıdır."
  );
}

const app = express();

/* =========================================================
   TEMEL AYARLAR
========================================================= */

app.use(cors());

app.use(
  express.json({
    limit: "3mb",
  })
);

app.use(
  "/uploads",
  express.static(
    path.resolve(__dirname, "..", "uploads")
  )
);

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get(
  "/api/health",
  async (_req, res, next) => {
    try {
      await pool.query("SELECT 1");

      return res.json({
        status: "ok",
      });
    } catch (error) {
      return next(error);
    }
  }
);

/* =========================================================
   ROUTES
========================================================= */

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/clubs",
  clubsRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/stats",
  statsRoutes
);

/* =========================================================
   HATA YAKALAYICI
========================================================= */

app.use(
  (
    error,
    _req,
    res,
    _next
  ) => {
    console.error(
      "SERVER ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Sunucu hatası oluştu.",
    });
  }
);

/* =========================================================
   SERVER
========================================================= */

const port = Number(
  process.env.PORT || 4000
);

const server = app.listen(
  port,
  "0.0.0.0",
  () => {
    /*
     * Sunucu başladığı anda geçmiş etkinlikleri temizle.
     */
    cleanupExpiredEvents();

    console.log("");
    console.log(
      "======================================"
    );
    console.log(
      "      CLUBIFY API BAŞLATILDI"
    );
    console.log(
      "======================================"
    );
    console.log(
      `Local: http://localhost:${port}`
    );
    console.log(
      `Health: http://localhost:${port}/api/health`
    );
    console.log(
      `Process ID: ${process.pid}`
    );
    console.log(
      "Server çalışıyor ve bağlantıları bekliyor..."
    );
    console.log(
      "======================================"
    );
    console.log("");
  }
);

/* =========================================================
   HER 1 DAKİKADA GEÇMİŞ ETKİNLİKLERİ TEMİZLE
========================================================= */

const expiredEventsCleanupInterval = setInterval(
  cleanupExpiredEvents,
  60 * 1000
);

/* =========================================================
   SERVER HATALARI
========================================================= */

server.on(
  "error",
  (error) => {
    console.error(
      "SERVER LISTEN ERROR:",
      error
    );
  }
);

/* =========================================================
   SERVER KAPANMA LOGU
========================================================= */

server.on(
  "close",
  () => {
    console.log(
      "⚠️ CLUBIFY API SERVER KAPANDI."
    );
  }
);

/* =========================================================
   NODE PROCESS LOGU
========================================================= */

process.on(
  "exit",
  (code) => {
    console.log(
      `⚠️ NODE PROCESS ÇIKIŞ YAPTI. CODE: ${code}`
    );
  }
);

/* =========================================================
   SIGINT
========================================================= */

process.on(
  "SIGINT",
  () => {
    console.log(
      "SIGINT alındı. Server kapatılıyor..."
    );

    clearInterval(
      expiredEventsCleanupInterval
    );

    server.close(
      () => {
        process.exit(0);
      }
    );
  }
);

/* =========================================================
   SIGTERM
========================================================= */

process.on(
  "SIGTERM",
  () => {
    console.log(
      "SIGTERM alındı. Server kapatılıyor..."
    );

    clearInterval(
      expiredEventsCleanupInterval
    );

    server.close(
      () => {
        process.exit(0);
      }
    );
  }
);