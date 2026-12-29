
const express = require("express");
const usersRouter = require("./routes/users");

const app = express();
const path = require("path");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Register user routes
app.use("/user", usersRouter);

module.exports = app;