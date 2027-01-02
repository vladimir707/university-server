const express = require("express");

const router = express.Router();

// Import controller functions
const {
    createRequest,
    getAllRequests,
    getRequestById,
    patchRequest,
    deleteRequest
} = require("../controllers/requestsController");

// CREATE
router.post("/", createRequest);

// READ
router.get("/", getAllRequests);

// READ by ID
router.get("/:id", getRequestById);

// PATCH
router.patch("/:id", patchRequest);

// DELETE
router.delete("/:id", deleteRequest);


module.exports = router;