require("dotenv").config();
import bodyParser from "body-parser";
import express from "express";
const { Pool, Client } = require('pg')

// Connect to the database using the DATABASE_URL environment
//   variable injected by Railway
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
})


const app = express();
const port = process.env.PGPORT || 3333;

app.use(bodyParser.json());
app.use(bodyParser.raw({ type: "application/vnd.custom-type" }));
app.use(bodyParser.text({ type: "text/html" }));

app.get("/", async (req, res) => {
  const { rows } = await pool.query("SELECT NOW()");
  // const { rows } = await pool.query("SELECT * from test");
  res.send(rows);
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
