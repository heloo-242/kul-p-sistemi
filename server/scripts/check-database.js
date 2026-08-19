const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const { Pool } = require("pg");

async function checkDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL server/.env içinde tanımlanmalıdır.");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const { rows } = await pool.query("select tablename from pg_tables where schemaname = 'public' order by tablename");
  const { rows: databaseRows } = await pool.query("select current_database() as name");
  console.log(JSON.stringify({ checked_database: databaseRows[0].name, tables: rows }));
  await pool.end();
}

checkDatabase().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
