const express = require("express");
const { trade } = require("../Controllers/tradeController");

const router = express.Router();

router.post("/trade", trade);

module.exports = router;
