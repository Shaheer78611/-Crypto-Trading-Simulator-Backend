const User = require("../models/user");
const Trade = require("../models/Trade");

exports.saveUser = async (req, res) => {
  try {
    const { clerk_id, first_name, last_name, email } = req.body;
    if (!clerk_id) return res.status(400).json({ error: "clerk_id is required" });

    const result = await User.save({ clerk_id, first_name, last_name, email });
    res.json(result.rows[0] || { message: "User already exists" });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
};

exports.addFunds = async (req, res) => {
  try {
    const { clerk_id, amount } = req.body;
    const result = await User.updateBalance(clerk_id, amount);
    if (result.rowCount === 0) return res.status(404).json({ error: "User not found" });

    res.json({ message: "Funds added", balance: result.rows[0].balance });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
};

exports.getPortfolio = async (req, res) => {
  try {
    const { clerk_id } = req.params;
    const userRes = await User.findByClerkId(clerk_id);
    const tradesRes = await Trade.getUserTrades(clerk_id);

    res.json({ balance: userRes.rows[0]?.balance || 0, trades: tradesRes.rows });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
};
