const pool = require("../db");

// CREATE: Add a new request
exports.createRequest = async (req, res) => {
    const { title, description, user_id } = req.body;

   if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
        error: "Title must be a non-empty string"
    });
}
if (description !== undefined && typeof description !== "string") {
    return res.status(400).json({
        error: "Description must be a string"
    });
}
if (
    user_id !== undefined &&
    (!Number.isInteger(user_id) || user_id <= 0)
) {
    return res.status(400).json({
        error: "User ID must be a positive integer"
    });
}


    try {
        const result = await pool.query(
            "INSERT INTO requests (user_id, title, description) VALUES ($1, $2, $3) RETURNING *",
            [
    user_id ?? null,
    title.trim(),
    description?.trim() || null
]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Error creating request:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

// READ: Get all requests
exports.getAllRequests = async (req, res) => {
    try {
        const result = await pool.query("SELECT requests.id,  requests.title,  requests.description, requests.user_id,     users.name AS user_name FROM requests LEFT JOIN users ON requests.user_id = users.id ORDER BY requests.id;");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching requests:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};  

// READ: Get a specific request by ID
exports.getRequestById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query("SELECT * FROM requests WHERE id = $1", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Request not found" });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Error fetching request:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

// PATCH: Update a request by ID
exports.patchRequest = async (req, res) => {
    const requestId = req.params.id;
    const requestIdNumber = Number(requestId);
if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
) {
    return res.status(400).json({
        error: "Request body must be a valid JSON object"
    });
}


    const requestFields = Object.keys(req.body);
    const { title, description, user_id } = req.body;
    const allowedFields = ["title", "description", "user_id"];

    if (!Number.isInteger(requestIdNumber) || requestIdNumber <= 0) {
    return res.status(400).json({
        error: "Invalid request ID"
    });
}

   if (requestFields.length === 0) {
    return res.status(400).json({
        error: "Request body cannot be empty"
    });
}
    if (!requestFields.every(field => allowedFields.includes(field))) {
    return res.status(400).json({
        error: "Invalid request fields"
    });
}
    if (
    title !== undefined &&
    (typeof title !== "string" || title.trim() === "")
) {
    return res.status(400).json({
        error: "Title must be a non-empty string"
    });
}
if (
    description !== undefined &&
    typeof description !== "string"
) {
    return res.status(400).json({
        error: "Description must be a string"
    });
}
    if (
    user_id !== undefined &&
    user_id !== null &&
    (!Number.isInteger(user_id) || user_id <= 0)
) {
    return res.status(400).json({
        error: "User ID must be a positive integer or null"
    });
}

const updateValues = requestFields.map(field => {
    if (field === "description") {
        return req.body[field]?.trim() || null;
    }

    if (field === "title") {
        return req.body[field].trim();
    }

    return req.body[field];
});
        const setClause = requestFields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

    try {
        const result = await pool.query(
            `UPDATE requests SET ${setClause} WHERE id = $${requestFields.length + 1} RETURNING *`,
            [...updateValues, requestIdNumber]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Request not found" });
        }

  
        res.status(200).json({
    message: "Request updated successfully",
    request: result.rows[0]
});


    } catch (error) {
        console.error("Error updating request:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

// DELETE: Delete a request by ID
exports.deleteRequest = async (req, res) => {
    const { id } = req.params;
    const requestIdNumber = Number(id);

if (!Number.isInteger(requestIdNumber) || requestIdNumber <= 0) {
    return res.status(400).json({
        error: "Invalid request ID"
    });
}

    try {
        const result = await pool.query("DELETE FROM requests WHERE id = $1 RETURNING *", [requestIdNumber]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Request not found" });
        }

        res.status(200).json({ message: "Request deleted successfully" });
    } catch (error) {
        console.error("Error deleting request:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};