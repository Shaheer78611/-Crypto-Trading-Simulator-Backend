const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();
const fetch = require("node-fetch");

const app = express();

app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  user: process.env.PG_USER || "postgres",
  host: process.env.PG_HOST || "localhost",
  database: process.env.PG_DB || "postgres",
  password: process.env.PG_PASSWORD || "1234",
  port: process.env.PG_PORT || 5432,
});

// Add funds
app.post("/funds", async (req, res) => {
  const { clerk_id, amount } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users SET balance = balance + $1 WHERE clerk_id = $2
       RETURNING balance`,
      [amount, clerk_id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "Funds added", balance: result.rows[0].balance });
  } catch (err) {
    console.error("Error adding funds:", err);
    res.status(500).json({ error: "Database error" });
  }
});



// get profolio
app.get("/portfolio/:clerk_id", async (req, res) => {
  try {
    const { clerk_id } = req.params;
    const userRes = await pool.query("SELECT balance FROM users WHERE clerk_id=$1", [clerk_id]);
    const tradesRes = await pool.query("SELECT * FROM trades WHERE clerk_id=$1", [clerk_id]);

    res.json({ balance: userRes.rows[0]?.balance || 0, trades: tradesRes.rows });
  } catch (err) {
    console.error("Error fetching portfolio:", err);
    res.status(500).json({ error: "Database error" });
  }
});

//trade
app.post("/trade", async (req, res) => {
  const { clerk_id, coin_id, name, symbol, price, quantity, type } = req.body;
  const total = price * quantity;
  const now = new Date();

  try {
    // check balance
    const userRes = await pool.query("SELECT balance FROM users WHERE clerk_id=$1", [clerk_id]);
    const balance = userRes.rows[0]?.balance || 0;

    if (type === "buy" && balance < total) {
      return res.status(400).json({ error: "Insufficient funds" });
    }

    if (type === "buy") {
      // Deduct funds
      await pool.query("UPDATE users SET balance = balance - $1 WHERE clerk_id=$2", [total, clerk_id]);

      // Open a new trade
      await pool.query(
        `INSERT INTO trades (clerk_id, coin_id, name, symbol, price, quantity, type, status, timestamp)
         VALUES ($1, $2, $3, $4, $5::numeric, $6, 'buy', 'open', $7)`,
        [clerk_id, coin_id, name, symbol, price, quantity, now]
      );

      return res.json({ message: "Trade opened successfully" });
    }

    if (type === "sell") {
      // Find the latest open trade for this coin
      const tradeRes = await pool.query(
        `SELECT * FROM trades
         WHERE clerk_id=$1 AND coin_id=$2 AND status='open'
         ORDER BY timestamp ASC
         LIMIT 1`,
        [clerk_id, coin_id]
      );

      if (tradeRes.rows.length === 0) {
        return res.status(400).json({ error: "No open trades to sell" });
      }

      const openTrade = tradeRes.rows[0];
      if (quantity > openTrade.quantity) {
        return res.status(400).json({ error: "Not enough quantity in trade to sell" });
      }

      // Profit = (sell price - buy price) * quantity
      const profit = (price - openTrade.price) * quantity;

      // Add funds
      await pool.query("UPDATE users SET balance = balance + $1 WHERE clerk_id=$2", [total, clerk_id]);

      // Close the trade (mark as closed, store profit)
      await pool.query(
        `UPDATE trades
         SET status='closed', profit=$1, timestamp=$2
         WHERE id=$3`,
        [profit, now, openTrade.id]
      );

      return res.json({ message: "Trade closed", profit });
    }
  } catch (err) {
    console.error("Error executing trade:", err);
    res.status(500).json({ error: "Database error" });
  }
});








// Save user data route
// Save user data route
app.post("/save-user", async (req, res) => {
  try {
    const { clerk_id, first_name, last_name, email } = req.body;

    if (!clerk_id) {
      return res.status(400).json({ error: "clerk_id is required" });
    }

    const result = await pool.query(
      `INSERT INTO users (clerk_id, first_name, last_name, email, balance)
       VALUES ($1, $2, $3, $4, 0)
       ON CONFLICT (clerk_id) DO NOTHING
       RETURNING *`,
      [clerk_id, first_name, last_name, email]
    );

    res.json(result.rows[0] || { message: "User already exists" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});


//trade 


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
