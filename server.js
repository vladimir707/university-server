require("dotenv").config();

const pool = require("./db");
const express = require("express");

const app = express();
app.use(express.json());
// Middleware: parse JSON
app.get("/", (req, res) => {
    res.send("University Server is running!");
});

app.get("/user", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT * FROM users ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        console.error("Database error:", error.message);

        res.status(500).json({
            error: "Internal server error"
        });

    }

});

app.put("/user/:id", async (req, res) => {

    const userId = req.params.id;
    const { age } = req.body;

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        return res.status(400).json({
            error: "Invalid user ID"
        });
    }

    if (!Number.isInteger(age) || age <= 0) {
        return res.status(400).json({
            error: "Age must be a positive integer"
        });
    }

    try {

        const result = await pool.query(
            "UPDATE users SET age = $1 WHERE id = $2 RETURNING *",
            [age, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.json({
            message: "User updated successfully",
            user: result.rows[0]
        });

    } catch (error) {

        console.error("Database error:", error.message);

        res.status(500).json({
            error: "Internal server error"
        });

    }

});

app.delete("/user/:id", async (req, res) => {

    const userId = req.params.id;

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        return res.status(400).json({
            error: "Invalid user ID"
        });
    }

    try {

        const result = await pool.query(
            "DELETE FROM users WHERE id = $1 RETURNING *",
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.json({
            message: "User deleted successfully",
            user: result.rows[0]
        });

    } catch (error) {

        console.error("Database error:", error.message);

        res.status(500).json({
            error: "Internal server error"
        });

    }

});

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

app.post("/user", async (req, res) => {

    const newUser = req.body;

    // Check request body
    if (!newUser || typeof newUser !== "object" || Array.isArray(newUser)) {
        return res.status(400).json({
            error: "Request body must be a valid JSON object"
        });
    }

    // Check name
    if (typeof newUser.name !== "string" || newUser.name.trim() === "") {
        return res.status(400).json({
            error: "Name must be a non-empty string"
        });
    }

    // Check age
    if (!Number.isInteger(newUser.age) || newUser.age <= 0) {
        return res.status(400).json({
            error: "Age must be a positive integer"
        });
    }

    // Check role
    if (newUser.role !== "student" && newUser.role !== "staff") {
        return res.status(400).json({
            error: "Role must be student or staff"
        });
    }

    try {

        const result = await pool.query(
            "INSERT INTO users (name, age, role) VALUES ($1, $2, $3) RETURNING *",
            [newUser.name.trim(), newUser.age, newUser.role]
        );

        res.status(201).json({
            message: "User created successfully",
            user: result.rows[0]
        });

    } catch (error) {

        console.error("Database error:", error.message);

        res.status(500).json({
            error: "Internal server error"
        });

    }

});