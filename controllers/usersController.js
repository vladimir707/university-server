const pool = require("../db");

// CREATE: Add a new user
const createUser = async (req, res) => {

    const newUser = req.body;

    if (!newUser || typeof newUser !== "object" || Array.isArray(newUser)) {
        return res.status(400).json({
            error: "Request body must be a valid JSON object"
        });
    }

    if (typeof newUser.name !== "string" || newUser.name.trim() === "") {
        return res.status(400).json({
            error: "Name must be a non-empty string"
        });
    }

    if (!Number.isInteger(newUser.age) || newUser.age <= 0) {
        return res.status(400).json({
            error: "Age must be a positive integer"
        });
    }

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

};


// READ: Get all users
const getAllUsers = async (req, res) => {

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

};

// PATCH: Partially update user
const patchUser = async (req, res) => {

    // Get and validate user ID
    const userId = req.params.id;
    const userIdNumber = Number(userId);

    if (!Number.isInteger(userIdNumber) || userIdNumber <= 0) {
        return res.status(400).json({
            error: "Invalid user ID"
        });
    }

    // Validate request body
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            error: "Request body must be a valid JSON object"
        });
    }

    // Extract request data
    const { age, role, name } = req.body;

    const allowedFields = ["name", "age", "role"];
    const requestFields = Object.keys(req.body);
    const nkeys = requestFields.length;

    if (nkeys === 0) {
        return res.status(400).json({
            error: "Request body cannot be empty"
        });
    }
    if (!requestFields.every(field => allowedFields.includes(field))) {
        return res.status(400).json({
            error: "Only allowed fields can be updated"
        });
    }

   
    if (age !== undefined) {

    
    if (typeof age !== "number" && typeof age !== "string") {
    return res.status(400).json({
        error: "Age must be a positive integer"
    });
}
    const ageNumber = Number(age);
    
    if (!Number.isInteger(ageNumber) || ageNumber <= 0) {
        return res.status(400).json({
            error: "Age must be a positive integer"
        });
    }

    req.body.age = ageNumber;
    }
    if (role !== undefined) {
        
        if (role !== "student" && role !== "staff") {
            return res.status(400).json({
                error: "Role must be student or staff"
            });
        }
    }
  
    
   

    if (name !== undefined) {
        if (typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({
                error: "Name must be a non-empty string"
            });
        }
        req.body.name = name.trim();
    }

    const updateValues = requestFields.map(field => req.body[field]);
    const setClause = requestFields.map((field, index) => `${field} = $${index + 1}`).join(", ");

    try {

        const result = await pool.query(
            `UPDATE users SET ${setClause} WHERE id = $${requestFields.length + 1} RETURNING *`,
            [...updateValues, userIdNumber]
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

};


// DELETE: Delete a user
const deleteUser = async (req, res) => {

    const userId = req.params.id;
    const userIdNumber = Number(userId);

    if (!Number.isInteger(userIdNumber) || userIdNumber <= 0) {
        return res.status(400).json({
            error: "Invalid user ID"
        });
    }

    try {

        const result = await pool.query(
            "DELETE FROM users WHERE id = $1 RETURNING *",
            [userIdNumber]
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

};


// Export controller functions
module.exports = {
    createUser,
    getAllUsers,
    patchUser,
    deleteUser
};