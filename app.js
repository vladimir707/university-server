const express = require("express");
const usersRouter = require("./routes/users");

const app = express();

app.use(express.json());

// Register user routes
app.use("/user", usersRouter);

module.exports = app;