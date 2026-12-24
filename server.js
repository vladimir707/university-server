require("dotenv").config();

const express = require("express");
const pool = require("./db");
const usersRouter = require("./routes/users");

const app = express();

app.use(express.json());

// Register user routes
app.use("/user", usersRouter);


async function startServer() {

    try {

        const result = await pool.query("SELECT NOW()");

        console.log("Database connected successfully!");
        console.log("Database time:", result.rows[0].now);

        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });

    } catch (error) {

        console.error("Database connection failed:", error.message);
        process.exit(1);

    }

}

startServer();