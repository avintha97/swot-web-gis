import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config(); // load early

import { pool } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, message: "World Map API running" });
});

// Return full GeoJSON (might be large)
app.get("/all", async (req, res) => {
  try {
    const sql = `
      SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_agg(feature)
      ) AS geojson
      FROM (
        SELECT json_build_object(
          'type', 'Feature',
          'id', id,
          'geometry', ST_AsGeoJSON(geom)::json,
          'properties', json_build_object('id', id)
        ) AS feature
        FROM "world-countries"
      ) AS f;`;
    const { rows } = await pool.query(sql);
    res.setHeader("Content-Type", "application/json");
    res.status(200).send(rows[0].geojson);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to build GeoJSON" });
  }
});

// Lightweight list
app.get("/countries", async (req, res) => {
  try {
    const sql = `SELECT id, ST_AsText(ST_Envelope(geom)) AS bbox_wkt FROM "world-countries"`;
    const { rows } = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// Optional: DB health
app.get("/health/db", async (req, res) => {
  try {
    const r = await pool.query("SELECT NOW() as now");
    res.json({ ok: true, now: r.rows[0].now });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
