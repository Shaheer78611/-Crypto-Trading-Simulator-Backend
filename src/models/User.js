const pool = require("../config/db");

const User = {
  save: async ({ clerk_id, first_name, last_name, email }) => {
    return pool.query(
      `INSERT INTO users (clerk_id, first_name, last_name, email, balance)
       VALUES ($1, $2, $3, $4, 0)
       ON CONFLICT (clerk_id) DO NOTHING
       RETURNING *`,
      [clerk_id, first_name, last_name, email]
    );
  },

  findByClerkId: async (clerk_id) => {
    return pool.query("SELECT * FROM users WHERE clerk_id=$1", [clerk_id]);
  },

  updateBalance: async (clerk_id, amount) => {
    return pool.query(
      `UPDATE users SET balance = balance + $1 WHERE clerk_id=$2 RETURNING balance`,
      [amount, clerk_id]
    );
  },
};

module.exports = User;
