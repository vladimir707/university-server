
const express = require("express");
const usersRouter = require("./routes/users");
const requestsRouter = require("./routes/requests");

const app = express();
const path = require("path");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Register user routes
app.use("/user", usersRouter);
app.use("/requests", requestsRouter);

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal server error" });
});

module.exports = app;