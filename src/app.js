const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userroutes");
const tradeRoutes = require("./routes/tradeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/users", userRoutes);
app.use("/trades", tradeRoutes);

module.exports = app;
