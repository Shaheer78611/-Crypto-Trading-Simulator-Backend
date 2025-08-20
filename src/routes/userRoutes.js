const express = require("express");
const { saveUser, addFunds, getPortfolio } = require("../Controllers/userController");

const router = express.Router();

router.post("/save-user", saveUser);
router.post("/funds", addFunds);
router.get("/portfolio/:clerk_id", getPortfolio);

module.exports = router;
