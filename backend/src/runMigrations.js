import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, "../migrations");

async function run() {
  await pool.query(`
    create table if not exists migrations (
      id serial primary key,
      name text not null unique,
      run_at timestamptz not null default now()
    )
  `);

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const already = await pool.query("select 1 from migrations where name = $1", [
      file,
    ]);
    if (already.rows[0]) {
      console.log(`skip ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    await pool.query("begin");
    try {
      await pool.query(sql);
      await pool.query("insert into migrations (name) values ($1)", [file]);
      await pool.query("commit");
      console.log(`run ${file}`);
    } catch (error) {
      await pool.query("rollback");
      throw error;
    }
  }

  await pool.end();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
