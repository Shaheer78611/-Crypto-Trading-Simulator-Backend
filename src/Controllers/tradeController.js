
const User = require("../models/user");
const Trade = require("../models/Trade");

exports.trade = async (req, res) => {
  const { clerk_id, coin_id, name, symbol, price, quantity, type } = req.body;
  const total = price * quantity;
  const now = new Date();

  try {
    const userRes = await User.findByClerkId(clerk_id);
    const balance = userRes.rows[0]?.balance || 0;

    if (type === "buy" && balance < total) {
      return res.status(400).json({ error: "Insufficient funds" });
    }

    if (type === "buy") {
      await User.updateBalance(clerk_id, -total);
      await Trade.create({ clerk_id, coin_id, name, symbol, price, quantity, type, timestamp: now });
      return res.json({ message: "Trade opened successfully" });
    }

    if (type === "sell") {
      const tradeRes = await Trade.findOpenTrade(clerk_id, coin_id);
      if (tradeRes.rows.length === 0) return res.status(400).json({ error: "No open trades to sell" });

      const openTrade = tradeRes.rows[0];
      if (quantity > openTrade.quantity) {
        return res.status(400).json({ error: "Not enough quantity in trade to sell" });
      }

      const profit = (price - openTrade.price) * quantity;
      await User.updateBalance(clerk_id, total);
      await Trade.close(openTrade.id, profit, now);

      return res.json({ message: "Trade closed", profit });
    }
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
};
