const pool = require("../config/db");

const Trade = {
  create: async ({ clerk_id, coin_id, name, symbol, price, quantity, type, timestamp }) => {
    return pool.query(
      `INSERT INTO trades (clerk_id, coin_id, name, symbol, price, quantity, type, status, timestamp)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'open',$8)`,
      [clerk_id, coin_id, name, symbol, price, quantity, type, timestamp]
    );
  },

  findOpenTrade: async (clerk_id, coin_id) => {
    return pool.query(
      `SELECT * FROM trades
       WHERE clerk_id=$1 AND coin_id=$2 AND status='open'
       ORDER BY timestamp ASC LIMIT 1`,
      [clerk_id, coin_id]
    );
  },

  close: async (id, profit, timestamp) => {
    return pool.query(
      `UPDATE trades SET status='closed', profit=$1, timestamp=$2 WHERE id=$3`,
      [profit, timestamp, id]
    );
  },

  getUserTrades: async (clerk_id) => {
    return pool.query("SELECT * FROM trades WHERE clerk_id=$1", [clerk_id]);
  },
};

module.exports = Trade;
